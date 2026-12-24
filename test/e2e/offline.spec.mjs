import { test, expect } from './preparo.mjs';
import { spawn } from 'node:child_process';
import { cp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

test.use({ serviceWorkers: 'allow' });

test('depois da primeira visita, o jogo abre e fala sem internet', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await context.setOffline(true);
  await page.addInitScript(() => { window.FIM = []; window.APARELHO = 0; addEventListener('voz', (e) => { if (e.detail.ev === 'fim') window.FIM.push(e.detail.t); }); if (window.SpeechSynthesis) SpeechSynthesis.prototype.speak = () => { window.APARELHO++; }; });
  await page.reload();
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('hiding');
  await expect.poll(() => page.evaluate(() => window.FIM.includes('um')), { timeout: 20000 }).toBe(true);
  expect(await page.evaluate(() => window.APARELHO)).toBe(0);
  expect(errors).toEqual([]);
});

// publica de verdade uma segunda versão, num servidor só deste teste
test('versão nova entra ao reabrir, com o menu na tela', async ({ page }, info) => {
  const site = info.outputPath('site'), sw = join(site, 'sw.js'), url = 'http://127.0.0.1:4187/';
  await cp('_site', site, { recursive: true });
  const srv = spawn(process.execPath, ['tools/serve.mjs', site, '4187'], { windowsHide: true });
  try {
    await new Promise((r) => { srv.stdout.once('data', r); });
    await page.goto(url);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
    await page.reload();
    await writeFile(sw, (await readFile(sw, 'utf8')).replace(/pique-esconde-[0-9a-f]{12}/, 'pique-esconde-nova'));

    // no meio da partida a versão nova só espera
    await page.locator('#bCpu').click();
    await page.evaluate(async () => { await (await navigator.serviceWorker.getRegistration()).update(); });
    await expect.poll(() => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting), { timeout: 20000 }).toBe(true);
    await expect(page.locator('#pick')).toBeVisible();

    await page.reload();
    await expect.poll(() => page.evaluate(() => caches.keys()).catch(() => []), { timeout: 20000 }).toEqual(['pique-esconde-nova']);
    await expect(page.locator('#bCpu')).toBeVisible();
  } finally { srv.kill(); }
});
