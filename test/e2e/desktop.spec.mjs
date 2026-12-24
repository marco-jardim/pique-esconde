import { test, expect } from './preparo.mjs';

const TELAS = [[1920, 1000], [1280, 720], [1366, 640]];
const visiveis = (page) => page.evaluate(() => [...document.querySelectorAll('#stage button')].filter((b) => b.checkVisibility()).map((b) => {
  const r = b.getBoundingClientRect(), U = window.PE.VIEW.U;
  return { id: b.id, w: r.width / U, h: r.height / U };
}));

async function procurar(page, modo) {
  await page.locator(modo).click();
  await page.locator('#pickRow button').first().click();
}

test('no computador não há botão de dedo, e os outros ficam pequenos', async ({ page }) => {
  await page.goto('/');
  await procurar(page, '#bCpu');
  await expect(page.locator('#hud')).toBeVisible();
  for (const [width, height] of TELAS) {
    await page.setViewportSize({ width, height });
    const l = await visiveis(page), ids = l.map((b) => b.id);
    expect(ids).toContain('bHome');
    expect(ids).not.toContain('bPulo');
    for (const b of l) expect(Math.max(b.w, b.h), b.id).toBeLessThanOrEqual(16);
  }
  await page.evaluate(() => window.PE.toMenu());
  await procurar(page, '#bPlat');
  await expect.poll(() => page.evaluate(() => !!window.PE.G.plat)).toBe(true);
  const ids = (await visiveis(page)).map((b) => b.id);
  for (const id of ['pEsq', 'pDir', 'pPulo']) expect(ids).not.toContain(id);
  await expect(page.locator('#pDemo')).toBeHidden();
});

test('um toque traz os botões de dedo; o teclado os esconde de novo', async ({ page }) => {
  await page.goto('/');
  await procurar(page, '#bCpu');
  await expect(page.locator('#bPulo')).toBeHidden();
  await page.evaluate(() => document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true, clientX: 5, clientY: 5 })));
  await expect(page.locator('#bPulo')).toBeVisible();
  await page.keyboard.press('Shift');
  await expect(page.locator('#bPulo')).toBeHidden();
});

test('tela deitada: o jogo preenche o monitor e o placar fica no alto', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto('/');
  const r = await page.locator('#stage').boundingBox();
  expect(r.height).toBeGreaterThan(980);
  expect(r.width).toBeGreaterThan(1900);
  await page.evaluate(() => { window.PE.S.turma = 6; });
  await procurar(page, '#bTurma');
  await expect.poll(() => page.evaluate(() => !!window.PE.G.turma)).toBe(true);
  await page.keyboard.press('Space');
  await expect(page.locator('#count')).toBeVisible({ timeout: 20000 });
  await page.locator('#count').click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('seeking');
  await expect.poll(() => page.evaluate(() => window.PE.G.hudH)).toBeLessThanOrEqual(21);
});
