import { test, expect } from '@playwright/test';

test('abre o menu e começa uma partida com o robô sem erros', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await expect(page.locator('#menu')).toBeVisible();
  await page.locator('#bCpu').click();
  await expect(page.locator('#pick')).toBeVisible();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('hiding');

  expect(errors).toEqual([]);
});
