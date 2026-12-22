import { test, expect } from '@playwright/test';

const TELAS = [[1280, 720], [844, 390], [390, 844]];
const LONGO = { timeout: 60000 };
const ver = (page, f) => page.evaluate(f);
const state = (page) => ver(page, () => window.PE.G.state);
const fase = (page) => ver(page, () => window.PE.G.chefao?.fase ?? null);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);
const esperarFase = (page, f) => expect.poll(() => fase(page), LONGO).toBe(f);

let errors;
test.beforeEach(async ({ page }) => {
  test.setTimeout(150000);
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await ver(page, () => { window.PE.S.missions = false; window.PE.S.hints = true; });
});
test.afterEach(() => expect(errors).toEqual([]));

async function abrir(page) {
  await ver(page, () => window.PE.chefao());
  await esperarFase(page, 'chegada');
}
async function pular(page) {
  await page.waitForFunction(() => window.PE.G.chefao.t >= 0.4);
  if (await fase(page) === 'chegada') await page.keyboard.press('Space');
  await esperarFase(page, 'procura');
}
const irAte = (page, certo) => page.evaluate((certo) => {
  const c = window.PE.G.chefao, alvo = c.plano.rodadas[c.rodada].alvo;
  const h = certo ? c.plano.esconderijos[alvo] : c.plano.esconderijos.find((h) => h.i !== alvo);
  Object.assign(c, { x: h.x, tx: null, quer: null });
  return h.i;
}, certo);
// toca no centro de um esconderijo pela tela
async function tocar(page, certo) {
  await irAte(page, certo);
  await turbo(page, 4);
  let antes = null;
  await expect.poll(async () => {
    const agora = await ver(page, () => window.PE.G.chefao.cam);
    const parada = antes !== null && Math.abs(agora - antes) < 0.5;
    antes = agora;
    return parada;
  }, LONGO).toBe(true);
  const p = await page.evaluate((certo) => {
    const { G, VIEW } = window.PE, c = G.chefao, alvo = c.plano.rodadas[c.rodada].alvo;
    const h = certo ? c.plano.esconderijos[alvo] : c.plano.esconderijos.find((h) => h.i !== alvo);
    const r = document.getElementById('c').getBoundingClientRect(), chao = VIEW.H - (VIEW.H > VIEW.W ? 44 : 24);
    return { x: r.left + ((h.x - Math.round(c.cam)) / VIEW.W) * r.width, y: r.top + ((chao + h.base - 20) / VIEW.H) * r.height };
  }, certo);
  await page.mouse.click(p.x, p.y);
}

// uma rodada normal até o resultado, com o número da fase forçado para 5
async function quintaFase(page, modo) {
  await page.locator(modo === '2p' ? '#b2p' : '#bCpu').click();
  await page.locator('#pickRow button').nth(0).click();
  if (modo === '2p') {
    await expect.poll(() => ver(page, () => window.PE.G.pickIdx), LONGO).toBe(1);
    await page.locator('#pickRow button').nth(1).click();
    await expect.poll(() => state(page), LONGO).toBe('cover');
    await page.locator('#cvBtn').click();
    await ver(page, () => { const { G } = window.PE; G.sur.itens.length = 0; const s = G.world.areas[0].spots[0]; Object.assign(G.hider, { x: s.x, y: s.y + 5 }); });
    await page.keyboard.press('Space');
    await expect(page.locator('#cover')).toBeVisible(LONGO);
    await page.locator('#cvBtn').click();
  } else {
    await expect.poll(() => state(page), LONGO).toBe('hiding');
    await ver(page, () => { window.PE.G.turn = 1; window.PE.newRound(); });
  }
  await page.locator('#count').click();
  await expect.poll(() => state(page), LONGO).toBe('seeking');
  await ver(page, () => {
    const { G } = window.PE, s = G.spots[G.hid];
    G.run.fase = 5; G.sur.itens.length = 0;
    Object.assign(G.seeker, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
  });
  await expect.poll(() => ver(page, () => window.PE.G.view === window.PE.G.spots[window.PE.G.hid].area), LONGO).toBe(true);
  await page.keyboard.press('Space');
  await expect(page.locator('#result')).toBeVisible(LONGO);
}
async function ateOFim(page, usar) {
  await turbo(page, 4);
  for (let k = 0; k < 3; k++) {
    await esperarFase(page, 'procura');
    expect(await ver(page, () => window.PE.G.chefao.rodada)).toBe(k);
    if (usar === 'toque') await tocar(page, true);
    else { await irAte(page, true); await page.keyboard.press('Space'); }
    await expect.poll(() => fase(page), LONGO).not.toBe('procura');
  }
  await expect(page.locator('#result')).toBeVisible(LONGO);
}

for (const modo of ['2p', 'cpu']) {
  test(`aparece depois da 5ª fase e não troca os papéis (${modo})`, async ({ page }) => {
    await quintaFase(page, modo);
    const turno = await ver(page, () => window.PE.G.turn);
    await page.locator('#bNext').click();
    await esperarFase(page, 'chegada');
    expect(await ver(page, () => window.PE.G.run.fase)).toBe(5);
    await pular(page);
    await ateOFim(page, 'teclado');
    await expect(page.locator('#stars img')).toHaveCount(3);
    expect(await ver(page, () => window.PE.S.album)).toContain('chefao');
    await page.locator('#bNext').click();
    await expect.poll(() => ver(page, () => window.PE.G.run.fase), LONGO).toBe(6);
    expect(await ver(page, () => window.PE.G.chefao)).toBe(null);
    expect(await ver(page, () => window.PE.G.turn)).toBe(turno + 1);
    const p = await ver(page, () => ({ p: window.PE.G.p, h: window.PE.G.hider.char, s: window.PE.G.seeker.char }));
    expect(p.h).toBe(p.p[(turno + 1) % 2]);
    expect(p.s).toBe(p.p[(turno + 2) % 2]);
  });
}

test('do começo ao fim só com toque, com a chegada inteira', async ({ page }) => {
  await abrir(page);
  await turbo(page, 4);
  await esperarFase(page, 'procura');
  await ateOFim(page, 'toque');
});

test('um toque pula a chegada', async ({ page }) => {
  await abrir(page);
  await page.waitForFunction(() => window.PE.G.chefao.t >= 0.4);
  await expect(page.locator('#banner')).toBeHidden();      // não cobre a cabeça dele
  for (const id of ['#bHome', '#bSnd']) await expect(page.locator(id)).toBeVisible();
  await page.locator('#c').click();
  await esperarFase(page, 'procura');
  await expect(page.locator('#banner')).toBeVisible();
});

test('errar faz a graça, sem perder nada', async ({ page }) => {
  await abrir(page);
  await pular(page);
  const i = await irAte(page, false);
  await page.keyboard.press('Space');
  expect(await page.evaluate((i) => window.PE.G.chefao.gag[i], i)).toBeGreaterThan(0);
  expect(await fase(page)).toBe('procura');
  expect(await ver(page, () => window.PE.G.chefao.rodada)).toBe(0);
});

test('ajuda com risinho aos 8 s e seta aos 16 s', async ({ page }) => {
  await abrir(page);
  await pular(page);
  expect(await ver(page, () => window.PE.G.chefao.dica)).toBe(0);
  await ver(page, () => { window.PE.G.chefao.parado = 7.9; });
  await expect.poll(() => ver(page, () => window.PE.G.chefao.dica), LONGO).toBe(1);
  expect(await ver(page, () => window.PE.G.chefao.risos)).toBe(1);
  await ver(page, () => { window.PE.G.chefao.parado = 15.9; });
  await expect.poll(() => ver(page, () => window.PE.G.chefao.dica), LONGO).toBe(2);
});

test('sair para o menu no meio limpa tudo', async ({ page }) => {
  for (const quando of ['chegada', 'procura']) {
    await abrir(page);
    if (quando === 'procura') await pular(page);
    await page.locator('#bHome').click();
    await expect(page.locator('#menu')).toBeVisible();
    expect(await ver(page, () => window.PE.G.chefao)).toBe(null);
  }
  await abrir(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeVisible();
});

test('nas três telas, nenhum botão cobre outro', async ({ page }) => {
  for (const [width, height] of TELAS) {
    await page.setViewportSize({ width, height });
    await abrir(page);
    await pular(page);
    const caixas = await ver(page, () => [...document.querySelectorAll('button, #banner')]
      .filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect().toJSON()));
    expect(caixas.length).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) {
      const a = caixas[i], b = caixas[j];
      expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true);
    }
    await ateOFim(page, 'teclado');
    for (const id of ['#bNext', '#bMenu']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    await turbo(page, 1);
    await page.locator('#bMenu').click();
  }
});
