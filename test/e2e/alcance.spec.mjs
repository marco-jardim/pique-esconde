import { test, expect } from '@playwright/test';

async function procurar(page) {
  await page.goto('/');
  await page.evaluate(() => { window.PE.S.missions = false; window.PE.S.hints = false; });
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('hiding');
  await page.evaluate(() => { window.PE.G.turn = 1; window.PE.newRound(); });
  await page.locator('#count').click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('seeking');
}

test('a ação funciona atrás e ao lado do esconderijo, e a seta mostra qual', async ({ page }) => {
  await procurar(page);
  for (const lado of ['atras', 'lado']) {
    const id = await page.evaluate((lado) => {
      const { G } = window.PE, A = G.world.areas[0];
      G.sur.itens = [];
      window.TODOS ??= A.spots;
      const s = window.TODOS.find((s) => s.i !== G.hid && !s.checked && s.y - s.h > 90 && s.x + s.w / 2 + 40 < A.w);
      A.spots = [s]; A.houses = []; A.doors = [];
      Object.assign(G.seeker, { area: 0, tx: null, goal: null }, lado === 'atras' ? { x: s.x + 3, y: s.y - s.h - 6 } : { x: s.x + s.w / 2 + 24, y: s.y - 4 });
      return s.i;
    }, lado);
    await expect.poll(() => page.evaluate(() => window.PE.G.keyHot && window.PE.G.keyHot.i)).toBe(id);
    const antes = await page.evaluate(() => window.PE.G.tries);
    await page.keyboard.press('Space');
    await expect.poll(() => page.evaluate(() => window.PE.G.tries), { timeout: 10000 }).toBe(antes + 1);
    await expect.poll(() => page.evaluate(() => window.PE.G.busy)).toBe(false);
  }
});

test('o bloco que flutua funciona com o bichinho atrás dele', async ({ page }) => {
  await procurar(page);
  await page.evaluate(() => {
    const { G, plantSurprise } = window.PE, [b] = plantSurprise('blocoSurpresa');
    Object.assign(G.seeker, { area: 0, x: b.x + 4, y: b.y - 34, tx: null, goal: null });
  });
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => !!window.PE.G.sur.cena), { timeout: 10000 }).toBe(true);
});
