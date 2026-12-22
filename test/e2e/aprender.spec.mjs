import { test, expect } from '@playwright/test';
import { TRAITS } from '../../src/sprites/traits.js';

const state = (page) => page.evaluate(() => window.PE.G.state);

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

// partida em que o robô se esconde e a criança procura
async function seek(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
  await page.evaluate(() => { window.PE.G.turn = 1; window.PE.newRound(); });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
}

test('o tempo curto se esgota e termina em comemoração', async ({ page }) => {
  await page.locator('#bCfg').click();
  await page.locator('#oTime').click();
  await page.locator('#oTime').click();
  await expect(page.locator('#oTime')).toHaveAttribute('aria-label', 'TEMPO: CURTO');
  await page.locator('#oMiss').click();   // aqui só o timer interessa
  await page.locator('#cfgOk').click();
  await seek(page);
  expect(await page.evaluate(() => window.PE.G.timer.total)).toBe(90);
  await page.evaluate(() => { window.PE.G.turbo = 30; });
  await expect(page.locator('#result')).toBeVisible({ timeout: 30000 });
  await page.evaluate(() => { window.PE.G.turbo = 1; });
  await expect(page.locator('#resT')).toHaveText('QUE FESTA!');
  await expect(page.locator('#stars img')).toHaveCount(1);
  await expect(page.locator('#duo img')).toHaveCount(2);
  await expect(page.locator('#result')).not.toContainText(/PERD/i);
  expect(await page.evaluate(() => window.PE.G.hider.vis)).toBe(true);
});

test('a pista aparece com o ícone de lugar, depois a cor, e o banner repete', async ({ page }) => {
  await seek(page);
  const spot = await page.evaluate(() => {
    const { G } = window.PE;
    const s = G.spots[G.hid];
    G.hintT = 12.99;
    return { type: s.type, fora: G.world.areas[s.area].kind === 'fora' };
  });
  const clue = page.locator('#clue');
  await expect(clue).toBeVisible();
  await expect(clue).toHaveAttribute('data-icon', spot.fora ? 'arvore' : 'casa');
  await expect(page.locator('#clueWho')).toHaveAttribute('src', /^data:/);

  await page.evaluate(() => { window.PE.G.hintT = 12.99; });
  await expect(clue).toHaveAttribute('data-kind', 'cor');
  await expect(clue).toHaveAttribute('data-cor', TRAITS[spot.type].cor);
  await expect(page.locator('#clueIc')).toHaveAttribute('src', /^data:/);

  await page.evaluate(() => { window.PE.G.clueT = 0.01; });
  await expect(clue).toBeHidden();
  await page.locator('#banner').click();
  await expect(clue).toBeVisible();
  await expect(clue).toHaveAttribute('data-kind', 'cor');
});

test('pegar todas as frutas dá estrela extra', async ({ page }) => {
  await seek(page);
  const total = await page.evaluate(() => window.PE.G.fruits.items.length);
  expect(total).toBeGreaterThanOrEqual(2);
  for (let i = 0; i < total; i++) {
    await page.evaluate((i) => {
      const { G } = window.PE;
      const f = G.fruits.items[i];
      Object.assign(G.seeker, { area: 0, x: f.x, y: f.y, tx: null, goal: null });
    }, i);
    await expect.poll(() => page.evaluate(() => window.PE.G.fruits.n)).toBe(i + 1);
  }
  expect(await page.evaluate(() => window.PE.G.run.stars)).toBe(1);

  await page.evaluate(() => {
    const { G } = window.PE;
    const s = G.spots[G.hid];
    Object.assign(G.seeker, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
  });
  await page.keyboard.press('Space');
  await expect(page.locator('#result')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('#stars img.extra')).toHaveCount(1);
});

test('as opções continuam depois de recarregar', async ({ page }) => {
  await page.locator('#bCfg').click();
  await page.locator('#oTime').click();
  await page.locator('#oFruit').click();
  await page.locator('#oHint').click();
  await page.reload();
  await expect(page.locator('#oTime')).toHaveAttribute('aria-label', 'TEMPO: LONGO');
  await expect(page.locator('#oFruit')).toHaveAttribute('aria-label', 'FRUTAS: NÃO');
  await expect(page.locator('#oHint')).toHaveAttribute('aria-label', 'DICAS: NÃO');
  expect(await page.evaluate(() => [window.PE.S.timer, window.PE.S.fruits, window.PE.S.hints])).toEqual([180, false, false]);
  await seek(page);
  expect(await page.evaluate(() => window.PE.G.fruits)).toBeNull();
});
