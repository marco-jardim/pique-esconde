import { test, expect } from '@playwright/test';

const IDS = ['cano', 'blocoSurpresa', 'lagartao', 'caminhao', 'ovo', 'heroi'];
const state = (page) => page.evaluate(() => window.PE.G.state);
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pique-esconde') || '{}').album || []);

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

async function startHiding(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
}
// planta a surpresa e leva o bicho até a frente dela
async function plant(page, id, who) {
  return page.evaluate(([id, who]) => {
    const { G, plantSurprise } = window.PE;
    const itens = plantSurprise(id);
    Object.assign(G[who], { area: 0, x: itens[0].x, y: itens[0].y + 6, tx: null, goal: null });
    return itens.map((s) => ({ x: s.x, y: s.y }));
  }, [id, who]);
}
async function play(page, id) {
  await page.keyboard.press('Space');
  await expect.poll(() => saved(page)).toContain(id);
  await expect.poll(() => page.evaluate(() => !window.PE.G.sur.cena && !window.PE.G.busy), { timeout: 20000 }).toBe(true);
}

test('as seis surpresas viram figurinhas, e recarregar recomeça o álbum', async ({ page }) => {
  test.setTimeout(90000);
  await startHiding(page);
  await page.evaluate(() => { window.PE.G.turbo = 4; });
  for (const id of IDS) {
    const itens = await plant(page, id, 'hider');
    await play(page, id);
    if (id === 'cano') {
      const at = await page.evaluate(() => ({ x: window.PE.G.hider.x, y: window.PE.G.hider.y, vis: window.PE.G.hider.vis }));
      expect(at.vis).toBe(true);
      expect(Math.hypot(at.x - itens[1].x, at.y - itens[1].y)).toBeLessThan(12);
    }
    if (id === 'blocoSurpresa') expect(await page.evaluate(() => window.PE.G.sur.itens[0].vazio)).toBe(true);
  }
  expect(await page.evaluate(() => window.PE.G.tries)).toBe(0);
  expect(await state(page)).toBe('hiding');
  expect((await saved(page)).sort()).toEqual([...IDS].sort());
  await page.locator('#bHome').click();
  await page.locator('#bAlbum').click();
  await expect(page.locator('#albGrid .fig:not(.falta)')).toHaveCount(6);
  await expect(page.locator('#albGrid')).not.toHaveClass(/completo/);   // faltam as das missões

  // só as que continuam em circulação: completo não exige nome, traco nem robozinho
  const missoes = ['formigas', 'besouros', 'tatu', 'rodas', 'sombra', 'pegadas', 'cristais', 'labirinto', 'letra', 'quantos', 'pedras'];
  await page.locator('#bBack').click();
  await page.evaluate((l) => { window.PE.S.album = l; }, [...IDS, ...missoes, 'chefao']);
  await page.locator('#bAlbum').click();
  await expect(page.locator('#albGrid')).toHaveClass(/completo/);

  await page.reload();
  await page.locator('#bAlbum').click();
  await expect(page.locator('#albGrid .fig.falta')).toHaveCount(6);
});

test('tocar na surpresa anda até lá e dispara a cena', async ({ page }) => {
  await startHiding(page);
  await page.evaluate(() => {
    const { G, plantSurprise } = window.PE;
    const [s] = plantSurprise('caminhao');
    Object.assign(G.hider, { area: 0, x: s.x, y: s.y + 30, tx: null, goal: null });
  });
  let last = null;
  await expect.poll(async () => {
    const now = await page.evaluate(() => ({ ...window.PE.G.cam }));
    const still = last && Math.abs(now.x - last.x) < 0.5 && Math.abs(now.y - last.y) < 0.5;
    last = now;
    return !!still;
  }).toBe(true);
  const p = await page.evaluate(() => {
    const { G, VIEW } = window.PE;
    const s = G.sur.itens[0];
    const r = document.getElementById('c').getBoundingClientRect();
    return { x: r.left + ((s.x - Math.round(G.cam.x)) / VIEW.W) * r.width, y: r.top + ((s.y - 15 - Math.round(G.cam.y)) / VIEW.H) * r.height };
  });
  await page.mouse.click(p.x, p.y);
  await expect.poll(() => saved(page)).toContain('caminhao');
});

test('o filhote segue quem procura para dentro de uma casa', async ({ page }) => {
  await page.locator('#bCfg').click();
  await page.locator('#oMiss').click();   // a proposta do narrador pararia quem procura
  await page.locator('#cfgOk').click();
  await startHiding(page);
  await page.evaluate(() => {
    const { G } = window.PE;
    G.turn = 1;
    window.PE.newRound();
    G.hid = G.world.areas[0].spots[0].i;
  });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
  await page.evaluate(() => { window.PE.G.turbo = 4; });
  await plant(page, 'ovo', 'seeker');
  await play(page, 'ovo');
  const room = await page.evaluate(() => {
    const { G } = window.PE;
    const h = G.world.areas[0].houses[0];
    Object.assign(G.seeker, { area: 0, x: h.x, y: h.y + 20, tx: null, goal: null });
    return h.door.to;
  });
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => page.evaluate(() => window.PE.G.view)).toBe(room);
  await page.keyboard.up('ArrowUp');
  await expect.poll(() => page.evaluate(() => window.PE.G.sur.filhote.area)).toBe(room);
});

test('o álbum abre, mostra silhuetas e volta', async ({ page }) => {
  await page.locator('#bAlbum').click();
  await expect(page.locator('#album')).toBeVisible();
  await expect(page.locator('#albGrid .fig.falta')).toHaveCount(6);
  await page.locator('#albGrid .fig').first().click();
  await page.locator('#bBack').click();
  await expect(page.locator('#menu')).toBeVisible();
  await expect(page.locator('#album')).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#bAlbum').click();
  await expect(page.locator('#bBack')).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu')).toBeVisible();
});
