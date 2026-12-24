import { test, expect } from './preparo.mjs';
import { tamanhos } from '../../src/bordas.js';

test.use({ hasTouch: true });

const state = (page) => page.evaluate(() => window.PE.G.state);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);
const robo = (page) => page.evaluate(() => {
  const R = window.PE.G.robo;
  return R && { final: R.final, fimT: R.fimT, erros: R.erros, passadas: R.passadas, risos: R.risos, desviando: R.desviando, desvioId: R.desvioId, feitas: R.feitas };
});

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

// começa contra o robô e esconde o bichinho num esconderijo de fora ou de dentro de casa
async function esconder(page, { acha, dentro }) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
  const spot = await page.evaluate(([acha, dentro]) => {
    const { G } = window.PE;
    G.roboForca = acha;
    G.roboSeed = 12345;
    const s = G.spots.find((s) => (s.area !== 0) === dentro);
    G.sur.itens.length = 0;
    Object.assign(G.hider, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
    return { i: s.i, area: s.area };
  }, [acha, dentro]);
  await expect.poll(() => page.evaluate(() => window.PE.G.view)).toBe(spot.area);
  await page.keyboard.press('Space');
  await expect.poll(() => state(page), { timeout: 20000 }).toBe('seeking');
  expect(await page.evaluate(() => window.PE.G.hid)).toBe(spot.i);
  await expect.poll(() => page.evaluate(() => !!window.PE.G.robo)).toBe(true);
  return spot;
}

for (const acha of [false, true]) {
  for (const dentro of [false, true]) {
    test(`partida completa: o robô ${acha ? 'acha' : 'desiste'}, ${dentro ? 'dentro de casa' : 'do lado de fora'}`, async ({ page }) => {
      test.setTimeout(90000);
      await esconder(page, { acha, dentro });
      await turbo(page, 8);
      await expect(page.locator('#result')).toBeVisible({ timeout: 60000 });
      await expect(page.locator('#resT')).toHaveText(acha ? 'O ROBÔ ACHOU!' : 'VOCÊ GANHOU!');
      await expect(page.locator('#stars img:not(.off)')).toHaveCount(3);
      const R = await robo(page);
      expect(R.final).toBe(acha ? 'achar' : 'desistir');
      expect(R.erros).toBeGreaterThanOrEqual(4);
      expect(R.passadas).toBeGreaterThanOrEqual(2);
      expect(new Set(R.feitas).size).toBe(R.feitas.length);
      expect(R.fimT).toBeGreaterThan(35);      // segundos de jogo, não de relógio
      expect(R.fimT).toBeLessThan(90);
      await expect(page.locator('#bRiso')).toBeHidden();
    });
  }
}

test('a risadinha funciona 3 vezes, manda o robô para o lugar errado e não causa derrota', async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 390, height: 844 });
  const spot = await esconder(page, { acha: false, dentro: false });
  await turbo(page, 3);
  const botao = page.locator('#bRiso');
  await expect(botao).toBeVisible();
  const caixa = await botao.boundingBox();
  expect(caixa.width).toBeGreaterThanOrEqual(tamanhos(390, 844, true).alvo - 0.5);
  expect(caixa.height).toBeGreaterThanOrEqual(tamanhos(390, 844, true).alvo - 0.5);

  const tela = await page.locator('#c').boundingBox();
  const jeitos = [
    () => botao.click(),
    () => page.mouse.click(tela.x + tela.width / 2, tela.y + tela.height / 2),
    () => page.keyboard.press('Space'),
  ];
  for (let k = 0; k < 3; k++) {
    // no meio de uma porta ou de outro desvio o toque é ignorado, sem gastar risada
    await expect(async () => {
      if ((await robo(page)).risos === k) await jeitos[k]();
      expect((await robo(page)).risos).toBe(k + 1);
    }).toPass({ timeout: 30000 });
    expect((await robo(page)).desvioId).not.toBe(spot.i);
    await expect(botao.locator('svg.usado')).toHaveCount(k + 1);
    await expect.poll(async () => (await robo(page)).desviando, { timeout: 30000 }).toBe(false);
  }
  await expect(botao).toBeDisabled();
  await page.keyboard.press('Space');
  expect((await robo(page)).risos).toBe(3);

  await turbo(page, 8);
  await expect(page.locator('#result')).toBeVisible({ timeout: 60000 });
  await expect(page.locator('#resT')).toHaveText('VOCÊ GANHOU!');
});

test('sair para o menu no meio da busca não deixa nada preso', async ({ page }) => {
  await esconder(page, { acha: true, dentro: true });
  await turbo(page, 4);
  await expect.poll(async () => (await robo(page)).erros, { timeout: 30000 }).toBeGreaterThan(0);
  await page.locator('#bHome').click();
  await expect.poll(() => state(page)).toBe('menu');
  await expect.poll(() => page.evaluate(() => window.PE.G.robo)).toBeNull();
  await expect(page.locator('#bRiso')).toBeHidden();
  await turbo(page, 1);
  const menu = await esconder(page, { acha: false, dentro: false });
  expect(menu.area).toBe(0);
  expect((await robo(page)).erros).toBe(0);
});
