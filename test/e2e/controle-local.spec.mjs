import { test, expect } from './preparo.mjs';

const PONTE = 'ws://127.0.0.1:47811/';
const DIREITA = 1 << 15, A = 1;
const estado = (b) => JSON.stringify([{ i: 0, b, a: [0, 0, 0, 0] }]);
const x = (page) => page.evaluate(() => window.PE.G.hider.x);

async function esconder(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('hiding');
}

test('com a ponte, o controle continua andando depois que a janela perde o foco', async ({ page }) => {
  let ws, botoes = 0;
  await page.routeWebSocket(PONTE, (s) => { ws = s; });
  await page.goto('/?controle=local');
  await expect.poll(() => !!ws).toBe(true);
  const t = setInterval(() => ws.send(estado(botoes)), 50);
  try {
    await esconder(page);
    await page.evaluate(() => { window.PE.G.world.areas[0].doors = []; window.dispatchEvent(new Event('blur')); });
    const x0 = await x(page);
    botoes = DIREITA;
    await expect.poll(() => x(page)).toBeGreaterThan(x0 + 20);
    botoes = 0;
    await page.waitForTimeout(400);
    const parado = await x(page);
    await page.waitForTimeout(400);
    expect(await x(page)).toBe(parado);
    botoes = A;
    await expect.poll(() => page.evaluate(() => window.PE.G.hider.hop != null || window.PE.G.busy || !!window.PE.G.hider.goal), { intervals: [30] }).toBe(true);
  } finally { clearInterval(t); }
});

test('se a ponte emudece com um botão apertado, o bichinho para', async ({ page }) => {
  let ws;
  await page.routeWebSocket(PONTE, (s) => { ws = s; });
  await page.goto('/?controle=local');
  await expect.poll(() => !!ws).toBe(true);
  await esconder(page);
  ws.send(estado(DIREITA));
  await expect.poll(() => page.evaluate(() => window.PE.PAD.x)).toBe(1);
  await expect.poll(() => page.evaluate(() => window.PE.PAD.x), { timeout: 8000 }).toBe(0);
});

test('sem o parâmetro, o jogo não procura a ponte', async ({ page }) => {
  const abertos = [];
  page.on('websocket', (s) => abertos.push(s.url()));
  await page.goto('/');
  await page.waitForTimeout(800);
  expect(abertos).toEqual([]);
});
