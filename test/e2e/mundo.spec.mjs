import { test, expect } from '@playwright/test';

const state = (page) => page.evaluate(() => window.PE.G.state);
const cam = (page) => page.evaluate(() => ({ ...window.PE.G.cam }));
const view = (page) => page.evaluate(() => window.PE.G.view);

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
});
test.afterEach(() => expect(errors).toEqual([]));

// toca no ponto do mapa, convertendo pela câmera
async function tap(page, x, y) {
  const p = await page.evaluate(([x, y]) => {
    const { G, VIEW } = window.PE;
    const r = document.getElementById('c').getBoundingClientRect();
    return { x: r.left + ((x - Math.round(G.cam.x)) / VIEW.W) * r.width, y: r.top + ((y - Math.round(G.cam.y)) / VIEW.H) * r.height };
  }, [x, y]);
  await page.mouse.click(p.x, p.y);
}
// leva o bicho da vez para perto de um ponto e espera a câmera assentar
async function teleport(page, who, area, x, y) {
  await page.evaluate(([who, area, x, y]) => {
    Object.assign(window.PE.G[who], { area, x, y, tx: null, goal: null });
  }, [who, area, x, y]);
  await expect.poll(() => view(page)).toBe(area);
  let last = null;
  await expect.poll(async () => {
    const now = await cam(page);
    const still = last && Math.abs(now.x - last.x) < 0.5 && Math.abs(now.y - last.y) < 0.5;
    last = now;
    return !!still;
  }).toBe(true);
}
const house = (page) => page.evaluate(() => {
  const h = window.PE.G.world.areas[0].houses[0];
  return { x: h.x, y: h.y, h: h.h, room: h.door.to };
});
async function enterHouse(page, who) {
  const h = await house(page);
  await teleport(page, who, 0, h.x, h.y + 24);
  await tap(page, h.x, h.y - h.h / 2);
  await expect.poll(() => view(page)).toBe(h.room);
  await expect.poll(() => page.evaluate(() => window.PE.G.trans)).toBeNull();
  return h;
}
// o robô se esconde no primeiro móvel da primeira casa
async function seekRound(page) {
  const spot = await page.evaluate(() => {
    const { G } = window.PE;
    G.turn = 1;
    window.PE.newRound();
    const s = G.world.areas[G.world.areas[0].houses[0].door.to].spots[0];
    G.hid = s.i;
    return { i: s.i, x: s.x, y: s.y, h: s.h, area: s.area };
  });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
  return spot;
}

test('a câmera rola nos quatro sentidos ao andar', async ({ page }) => {
  for (const [key, axis, sign] of [['ArrowRight', 'x', 1], ['ArrowDown', 'y', 1], ['ArrowLeft', 'x', -1], ['ArrowUp', 'y', -1]]) {
    const from = (await cam(page))[axis];
    await page.keyboard.down(key);
    await expect.poll(async () => ((await cam(page))[axis] - from) * sign).toBeGreaterThan(15);
    await page.keyboard.up(key);
  }
});

test('segurar o dedo faz o bicho continuar andando', async ({ page }) => {
  const box = await page.locator('#c').boundingBox();
  const x0 = await page.evaluate(() => window.PE.G.hider.x);
  await page.evaluate(() => { for (const a of window.PE.G.world.areas) a.spots.length = 0; window.PE.G.world.areas[0].houses.length = 0; window.PE.G.sur.itens.length = 0; });
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.55);
  await page.mouse.down();
  // um toque só andaria até o ponto inicial; segurando, passa dele junto com a câmera
  const first = await page.evaluate(() => window.PE.G.hider.tx);
  await expect.poll(() => page.evaluate(() => window.PE.G.hider.x)).toBeGreaterThan(Math.min(first + 10, x0 + 150));
  await page.mouse.up();
});

test('entra numa casa e sai pelo tapete', async ({ page }) => {
  await enterHouse(page, 'hider');
  const door = await page.evaluate(() => {
    const { G } = window.PE;
    const d = G.world.areas[G.view].doors.find((d) => d.to === 0);
    return { x: d.x, y: d.y };
  });
  await tap(page, door.x, door.y);
  await expect.poll(() => view(page)).toBe(0);
});

test('acha o bichinho escondido dentro de uma casa', async ({ page }) => {
  const spot = await seekRound(page);
  await enterHouse(page, 'seeker');
  await tap(page, spot.x, spot.y - spot.h / 2);
  await expect(page.locator('#result')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#resT')).toHaveText('ACHOU!');
});

test('redimensionar no meio da rodada não muda mapa nem esconderijo', async ({ page }) => {
  const spot = await seekRound(page);
  const snapshot = () => page.evaluate(() => JSON.stringify({
    hid: window.PE.G.hid,
    areas: window.PE.G.world.areas.map((a) => [a.w, a.h, a.spots.map((s) => [s.i, s.x, s.y]), a.doors]),
  }));
  const before = await snapshot();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => window.PE.VIEW.W)).toBe(180);
  expect(await snapshot()).toBe(before);
  expect(before).toContain(`"hid":${spot.i}`);
});

test('partida completa em celular retrato', async ({ page }) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => window.PE.VIEW.W)).toBe(180);
  // o mapa é sorteado: usa um esconderijo que não esteja embaixo de um botão
  const spot = await page.evaluate(() => {
    const A = window.PE.G.world.areas[0], meio = A.h / 2;
    const s = [...A.spots].sort((a, b) => Math.abs(a.y - meio) + Math.abs(a.x - A.w / 2) - Math.abs(b.y - meio) - Math.abs(b.x - A.w / 2))[0];
    return { x: s.x, y: s.y, h: s.h };
  });
  await teleport(page, 'hider', 0, spot.x, spot.y + 14);
  await tap(page, spot.x, spot.y - spot.h / 2);
  await expect.poll(() => state(page)).toBe('seeking');
  await page.evaluate(() => { window.PE.G.turbo = 6; });
  await expect(page.locator('#result')).toBeVisible({ timeout: 60000 });
  await expect(page.locator('#resT')).toHaveText(/O ROBÔ ACHOU!|VOCÊ GANHOU!/);

  await page.evaluate(() => { window.PE.G.turbo = 1; });
  await page.locator('#bNext').click();
  await expect.poll(() => state(page)).toBe('count');
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
  const hidden = await page.evaluate(() => {
    const s = window.PE.G.spots[window.PE.G.hid];
    return { area: s.area, x: s.x, y: s.y };
  });
  await teleport(page, 'seeker', hidden.area, hidden.x, hidden.y + 5);
  await page.keyboard.press('Space');
  await expect(page.locator('#result')).toBeVisible({ timeout: 15000 });
});
