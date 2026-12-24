import { test, expect } from './preparo.mjs';
import { tamanhos } from '../../src/bordas.js';

test.use({ hasTouch: true });

const TELAS = [[1280, 720], [844, 390], [390, 844]];
const state = (page) => page.evaluate(() => window.PE.G.state);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);
const disf = (page) => page.evaluate(() => {
  const { G } = window.PE, d = G.disf, h = G.hider;
  return d && { tipo: d.tipo, jogando: d.jogando, investigando: d.investigando, fase: d.at.fase, pegadas: d.regras.pegadas, x: h.x, y: h.y, anda: h.moving, speed: h.speed };
});

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

// contra o robô, até a fase de se esconder; a demonstração já foi vista
async function esconder(page, { demo = false } = {}) {
  await page.evaluate((demo) => { window.PE.S.disfarce = !demo; }, demo);
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
  await page.evaluate(() => { window.PE.G.roboSeed = 12345; window.PE.G.sur.itens.length = 0; });
}
const jogando = (page) => expect.poll(async () => !!(await disf(page))?.jogando, { timeout: 30000 }).toBe(true);
async function disfarcado(page) {
  await esconder(page);
  await page.locator('#bDisf').click();
  await jogando(page);
}
// deixa o robô distraído até o teste mandar olhar
const sossego = (page) => page.evaluate(() => {
  const { at } = window.PE.G.disf;
  Object.assign(at, { fase: 'distraido', t: 0, dura: 1e9 });
});
// traz o robô para perto e começa o aviso; volta quando ele está olhando, e olhando fica
async function olhar(page) {
  await page.evaluate(() => {
    const { G } = window.PE, h = G.hider;
    Object.assign(G.seeker, { area: h.area, x: h.x + 60, y: h.y });
    Object.assign(G.disf.at, { fase: 'distraido', t: 0, dura: 0 });
  });
  await page.waitForFunction(() => window.PE.G.disf.at.fase === 'aviso');
  await page.waitForFunction(() => {
    const { at } = window.PE.G.disf;
    if (at.fase !== 'olhando') return false;
    at.dura = 1e9;
    return true;
  });
}

// nenhum botão visível cobre outro
async function semSobreposicao(page, onde) {
  const cobertos = await page.evaluate(() => {
    const l = [...document.querySelectorAll('button')].filter((b) => b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map((b) => [b.id, b.getBoundingClientRect()]);
    return l.flatMap(([a, r], i) => l.slice(i + 1).filter(([, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1).map(([b]) => a + '+' + b));
  });
  expect(cobertos, onde).toEqual([]);
}
async function redimensionar(page, width, height) {
  await page.setViewportSize({ width, height });
  await expect.poll(() => page.evaluate(() => document.getElementById('stage').getBoundingClientRect().width <= innerWidth + 1)).toBe(true);
}

test('disfarça e ganha sem fazer nada', async ({ page }) => {
  test.setTimeout(90000);
  await esconder(page);
  await page.keyboard.press('m');
  await jogando(page);
  const d = await disf(page);
  expect(await page.evaluate((t) => window.PE.obj(t).w, d.tipo)).toBeLessThanOrEqual(40);
  await expect(page.locator('#bDisf')).toBeHidden();
  await turbo(page, 8);
  await expect(page.locator('#result')).toBeVisible({ timeout: 60000 });
  await expect(page.locator('#resT')).toHaveText('VOCÊ GANHOU!');
  await expect(page.locator('#stars img:not(.off)')).toHaveCount(3);
  expect((await disf(page)).pegadas).toBe(0);
  expect(await page.evaluate(() => [window.PE.G.robo.final, !!window.PE.G.hider.disf])).toEqual(['desistir', false]);
  expect(await page.evaluate(() => window.PE.G.robo.fimT)).toBeLessThanOrEqual(71);
});

test('a demonstração aparece só na primeira vez', async ({ page }) => {
  await esconder(page, { demo: true });
  await page.locator('#bDisf').click();
  await expect(page.locator('#demo')).toBeVisible({ timeout: 20000 });
  expect((await disf(page)).jogando).toBe(false);
  await jogando(page);
  await expect(page.locator('#demo')).toBeHidden();
  expect(await page.evaluate(() => window.PE.S.disfarce)).toBe(true);
});

test('anda devagar e congela quando o robô olha', async ({ page }) => {
  await disfarcado(page);
  await sossego(page);
  const antes = await disf(page);
  expect(antes.speed).toBeLessThan(62 * 0.5);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await disf(page)).x).not.toBe(antes.x);
  await page.keyboard.up('ArrowRight');
  // um toque longe, e ele olha no meio do caminho: ela para sozinha
  await page.evaluate(() => { const h = window.PE.G.hider; Object.assign(h, { tx: h.x > 100 ? h.x - 90 : h.x + 90, ty: h.y }); });
  await expect.poll(async () => (await disf(page)).anda).toBe(true);
  await olhar(page);
  await expect.poll(async () => (await disf(page)).anda).toBe(false);
  const parada = await disf(page);
  await page.waitForTimeout(800);
  const depois = await disf(page);
  expect([depois.x, depois.y, depois.pegadas, depois.fase]).toEqual([parada.x, parada.y, 0, 'olhando']);
  expect(await page.evaluate(() => window.PE.G.seeker.moving)).toBe(false);
});

test('é descoberta só na terceira vez que anda com ele olhando', async ({ page }) => {
  test.setTimeout(120000);
  await disfarcado(page);
  await sossego(page);
  for (let k = 1; k <= 3; k++) {
    await turbo(page, 1);
    await olhar(page);
    await page.keyboard.down('ArrowRight');
    await expect.poll(async () => (await disf(page)).pegadas).toBe(k);
    await page.keyboard.up('ArrowRight');
    if (k === 3) break;
    expect(await state(page)).toBe('seeking');
    await turbo(page, 4);
    await expect.poll(async () => (await disf(page)).investigando, { timeout: 30000 }).toBe(false);
    await sossego(page);
  }
  await turbo(page, 4);
  await expect(page.locator('#result')).toBeVisible({ timeout: 30000 });
  await expect(page.locator('#resT')).toHaveText('O ROBÔ ACHOU!');
  await expect(page.locator('#stars img:not(.off):not(.extra)')).toHaveCount(3);   // andando ela pode pegar estrelinhas a mais
});

test('o psiu funciona 3 vezes, e tocar na tela só anda', async ({ page }) => {
  test.setTimeout(90000);
  await disfarcado(page);
  await sossego(page);
  const risos = () => page.evaluate(() => window.PE.G.robo.risos);
  const tela = await page.locator('#c').boundingBox();
  await page.mouse.click(tela.x + tela.width * 0.3, tela.y + tela.height * 0.6);
  expect(await risos()).toBe(0);
  await expect(page.locator('#bRiso')).toHaveAttribute('aria-label', 'Fazer psiu');
  await turbo(page, 3);
  for (let k = 1; k <= 3; k++) {
    await page.keyboard.press('Space');
    await expect.poll(risos).toBe(k);
    await sossego(page);
    await expect.poll(() => page.evaluate(() => window.PE.G.robo.desviando), { timeout: 30000 }).toBe(false);
  }
  await expect(page.locator('#bRiso')).toBeDisabled();
});

test('o esconderijo normal continua igual', async ({ page }) => {
  await esconder(page);
  const id = await page.evaluate(() => {
    const { G } = window.PE, s = G.spots.find((s) => s.area === 0);
    Object.assign(G.hider, { area: 0, x: s.x, y: s.y + 5, tx: null, goal: null });
    return s.i;
  });
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => !!window.PE.G.robo), { timeout: 20000 }).toBe(true);
  expect(await page.evaluate(() => [window.PE.G.hid, window.PE.G.disf, window.PE.G.robo.disf])).toEqual([id, null, null]);
  await expect(page.locator('#bDisf')).toBeHidden();
  await expect(page.locator('#bRiso')).toHaveAttribute('aria-label', 'Dar uma risadinha');
});

test('com 2 jogadores não há máscara', async ({ page }) => {
  await page.locator('#b2p').click();
  await page.locator('#pickRow button').first().click();
  await expect(page.locator('#pickT img')).toHaveCount(2);
  await page.locator('#pickRow button').nth(1).click();
  await expect.poll(() => state(page)).toBe('cover');
  await page.locator('#cvBtn').click();
  await expect.poll(() => state(page)).toBe('hiding');
  await expect(page.locator('#bPulo')).toBeVisible();
  await expect(page.locator('#bDisf')).toBeHidden();
  await page.keyboard.press('m');
  expect(await page.evaluate(() => window.PE.G.disf)).toBeNull();
});

test('sair para o menu no meio não deixa nada preso', async ({ page }) => {
  await disfarcado(page);
  await olhar(page);
  await page.locator('#bHome').click();
  await expect.poll(() => state(page)).toBe('menu');
  await expect.poll(() => page.evaluate(() => [window.PE.G.disf, window.PE.G.robo])).toEqual([null, null]);
  await expect(page.locator('#bDisf')).toBeHidden();
  await expect(page.locator('#bRiso')).toBeHidden();
  await disfarcado(page);
  expect((await disf(page)).pegadas).toBe(0);
});

test('nenhum botão cobre outro nos três tamanhos, e a máscara fica longe do pulo', async ({ page }) => {
  await esconder(page);
  await expect(page.locator('#bDisf')).toBeVisible();
  for (const [width, height] of TELAS) {
    await redimensionar(page, width, height);
    await semSobreposicao(page, `esconder ${width}x${height}`);
    const m = await page.locator('#bDisf').boundingBox(), p = await page.locator('#bPulo').boundingBox();
    expect(Math.min(m.width, m.height)).toBeGreaterThanOrEqual(tamanhos(width, height, true).alvo - 0.5);
    const folga = Math.max(p.x - (m.x + m.width), m.x - (p.x + p.width), p.y - (m.y + m.height), m.y - (p.y + p.height));
    expect(folga, `folga ${width}x${height}`).toBeGreaterThanOrEqual(6);
    await expect(page.locator('#bDisf')).toBeInViewport({ ratio: 1 });
  }
  await page.locator('#bDisf').click();
  await jogando(page);
  await sossego(page);
  for (const [width, height] of TELAS) {
    await redimensionar(page, width, height);
    await expect(page.locator('#bRiso')).toBeVisible();
    await semSobreposicao(page, `busca ${width}x${height}`);
  }
});
