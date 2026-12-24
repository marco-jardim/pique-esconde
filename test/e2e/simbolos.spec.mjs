import { test, expect } from './preparo.mjs';
import { tamanhos } from '../../src/bordas.js';

test.use({ hasTouch: true });

const TELAS = [[1280, 720], [844, 390], [390, 844]];
const state = (page) => page.evaluate(() => window.PE.G.state);

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // sem gravações e com uma voz falsa, que só registra o que foi pedido
  await page.route('**/assets/voz/**', (r) => r.fulfill({ status: 404 }));
  await page.addInitScript(() => {
    window.DITO = [];
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speaking: false, pending: false, speak: (u) => window.DITO.push(u.text), cancel() {}, getVoices: () => [] },
    });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  });
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

const dito = (page) => page.evaluate(() => window.DITO);

// todo botão visível: rótulo, desenho (ou uma única letra/número) e o tamanho mínimo do aparelho.
// As casas do labirinto são o corredor, não botões: basta terem 40 px.
async function conferir(page, onde) {
  for (const [width, height] of TELAS) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.getElementById('stage').getBoundingClientRect().width <= innerWidth + 1)).toBe(true);
    const ruins = await page.evaluate((alvo) => [...document.querySelectorAll('button')].filter((b) => b.checkVisibility()).map((b) => {
      const r = b.getBoundingClientRect(), casa = b.classList.contains('casa');
      // o rótulo escondido para leitor de tela não conta como texto visível
      const texto = [...b.childNodes].filter((n) => !(n.tagName === 'SPAN')).map((n) => n.textContent).join('').trim();
      const desenho = casa || b.classList.contains('pt') || b.querySelector('img,svg') || /^(\p{L}|\d{1,2})$/u.test(texto);
      const falhas = [];
      if (!b.getAttribute('aria-label')) falhas.push('sem rótulo');
      if (!desenho) falhas.push('sem desenho');
      if (texto.length > 2) falhas.push('texto: ' + texto);
      if (Math.min(r.width, r.height) < (casa ? 39.5 : alvo)) falhas.push(`pequeno ${r.width}x${r.height}`);
      return falhas.length ? `${b.id || b.getAttribute('aria-label')}: ${falhas}` : null;
    }).filter(Boolean), tamanhos(width, height, true).alvo - 0.5);
    expect(ruins, `${onde} em ${width}x${height}`).toEqual([]);
  }
  await page.setViewportSize({ width: 1280, height: 720 });
}

async function procurar(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
  await page.evaluate(() => { window.PE.G.turn = 1; window.PE.newRound(); });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
}

test('menu, opções, escolha e álbum não dependem de texto', async ({ page }) => {
  const modos = await page.locator('#modos button').count();
  expect(modos).toBeGreaterThanOrEqual(5);
  expect(modos).toBeLessThanOrEqual(7);
  await conferir(page, 'menu');
  await page.locator('#bCfg').click();
  await conferir(page, 'opções');
  await page.locator('#cfgOk').click();
  await page.locator('#bAlbum').click();
  await conferir(page, 'álbum');
  await page.locator('#bBack').click();
  await page.locator('#b2p').click();
  await conferir(page, 'escolha');
  await expect(page.locator('#pickT img')).toHaveCount(1);
  await page.locator('#pickRow button').first().click();
  await expect(page.locator('#pickT img')).toHaveCount(2);
  expect(await dito(page)).toContain('gato');
  await page.locator('#pickRow button').nth(1).click();
  await expect.poll(() => state(page)).toBe('cover');
  await conferir(page, 'feche os olhos');
});

test('procura, oferta, painéis e resultado não dependem de texto', async ({ page }) => {
  test.setTimeout(90000);
  await procurar(page);
  await conferir(page, 'procura');
  await page.evaluate(() => window.PE.missao('formigas', true));
  await conferir(page, 'oferta');
  for (const id of ['labirinto', 'letra', 'quantos', 'pedras', 'traco', 'robozinho', 'rodas', 'sombra']) {
    await page.evaluate((id) => { window.PE.S.maze = 3; window.PE.missao(id); }, id);
    await expect(page.locator('#mPainel')).toBeVisible();
    await conferir(page, id);
  }
  await page.locator('#mFecha').click();
  await page.evaluate(() => {
    const { G } = window.PE;
    const s = G.spots[G.hid];
    Object.assign(G.seeker, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
  });
  await page.keyboard.press('Space');
  await expect(page.locator('#result')).toBeVisible({ timeout: 15000 });
  await conferir(page, 'resultado');
});

test('cada opção fala o novo estado e muda de aparência', async ({ page }) => {
  await page.locator('#bCfg').click();
  for (const [id, desligado, ligado] of [['#oHint', 'Dicas desligadas!', 'Dicas ligadas!'], ['#oFruit', 'Frutas desligadas!', 'Frutas ligadas!'], ['#oMiss', 'Missões desligadas!', 'Missões ligadas!']]) {
    await page.locator(id).click();
    await expect(page.locator(id)).toHaveClass(/desl/);
    await expect.poll(async () => (await dito(page)).at(-1)).toBe(desligado);
    await page.locator(id).click();
    await expect(page.locator(id)).not.toHaveClass(/desl/);
    await expect.poll(async () => (await dito(page)).at(-1)).toBe(ligado);
  }
  await expect(page.locator('#oTime')).toHaveClass(/desl/);
  await page.locator('#oTime').click();
  await expect(page.locator('#oTime')).not.toHaveClass(/desl/);
  await expect.poll(async () => (await dito(page)).at(-1)).toBe('Tempo grande!');
  await page.locator('#oSnd').click();
  await expect(page.locator('#oSnd')).toHaveClass(/desl/);
  await expect.poll(async () => (await dito(page)).at(-1)).toBe('Som desligado!');
});

test('sem a missão das letras do nome, o campo do nome não aparece', async ({ page }) => {
  await page.locator('#bCfg').click();
  await expect(page.locator('#config')).toBeVisible();
  await expect(page.locator('#oNome')).toBeHidden();
});

test('a orelha repete a instrução, e parado por 8 s o botão principal balança', async ({ page }) => {
  await page.locator('#bOuvir').click();
  await expect.poll(async () => (await dito(page)).at(-1)).toBe('Escolha como brincar!');
  await expect(page.locator('#bCpu')).toHaveClass(/balanca/, { timeout: 15000 });
  expect((await dito(page)).filter((t) => t === 'Escolha como brincar!')).toHaveLength(2);
  await page.locator('#bCfg').click();
  await page.locator('#bOuvir').click();
  await expect.poll(async () => (await dito(page)).at(-1)).toBe('Escolha como quer o jogo!');
});
