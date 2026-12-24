import { test, expect } from './preparo.mjs';

// Voz falsa e lenta: cada fala leva 1,3 s na velocidade 1. Registra as que terminaram e as cortadas.
async function vozLenta(page) {
  await page.route('**/assets/voz/**', (r) => r.fulfill({ status: 404 }));   // sem gravações: voz do aparelho
  await page.addInitScript(() => {
    const log = { fim: [], cortadas: [] };
    const fila = [];
    let atual = null;
    const proxima = () => {
      atual = fila.shift() || null;
      if (!atual) return;
      const u = atual;
      setTimeout(() => { if (atual === u) { log.fim.push(u.text); proxima(); } }, 1300 / u.rate);
    };
    const voz = {
      get speaking() { return !!atual; },
      get pending() { return fila.length > 0; },
      speak(u) { fila.push(u); if (!atual) proxima(); },
      cancel() { if (atual) log.cortadas.push(atual.text); log.cortadas.push(...fila.map((u) => u.text)); fila.length = 0; atual = null; },
      getVoices: () => [],
    };
    Object.defineProperty(window, 'speechSynthesis', { value: voz });
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; this.rate = 1; } };
    window.VOZ = log;
  });
}
const NUMEROS = ['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const numeros = (l) => l.filter((t) => NUMEROS.includes(t));

test('a contagem do robô na tela cheia fala todos os números inteiros', async ({ page }) => {
  test.setTimeout(60000);
  await vozLenta(page);
  await page.goto('/');
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  // a escolha espera o nome do bicho ser dito; troca de rodada no mesmo quadro em que começa
  await page.waitForFunction(() => { const { G } = window.PE; if (G.state !== 'hiding') return false; G.turn = 1; window.PE.newRound(); return true; });
  await expect.poll(() => page.evaluate(() => window.PE.G.state), { timeout: 30000 }).toBe('seeking');
  const voz = await page.evaluate(() => window.VOZ);
  expect(numeros(voz.fim)).toEqual(NUMEROS);
  expect(numeros(voz.cortadas)).toEqual([]);
});

test('a contagem enquanto a criança se esconde fala todos os números inteiros', async ({ page }) => {
  test.setTimeout(60000);
  await vozLenta(page);
  await page.goto('/');
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(async () => numeros((await page.evaluate(() => window.VOZ)).fim).length, { timeout: 30000 }).toBe(10);
  const voz = await page.evaluate(() => window.VOZ);
  expect(numeros(voz.fim)).toEqual(NUMEROS);
  expect(numeros(voz.cortadas)).toEqual([]);
});

// o WebKit dos testes para Windows não tem áudio nenhum; no Linux da CI e no Safari, tem
const semAudio = (page) => page.evaluate(() => !(window.AudioContext || window.webkitAudioContext));

// anota o que as gravações tocaram e se a voz do aparelho foi chamada
async function anotar(page) {
  await page.addInitScript(() => {
    window.DIARIO = { ini: [], fim: [], corte: [], aparelho: [] };
    addEventListener('voz', (e) => window.DIARIO[e.detail.ev].push(e.detail.t));
    if (!window.SpeechSynthesis) return;          // o WebKit dos testes não tem voz própria
    const falar = SpeechSynthesis.prototype.speak;
    SpeechSynthesis.prototype.speak = function (u) { window.DIARIO.aparelho.push(u.text); return falar.call(this, u); };
  });
}

test('com as gravações, a contagem toca os dez números inteiros, sem a voz do aparelho', async ({ page }) => {
  test.setTimeout(60000);
  await anotar(page);
  await page.goto('/');
  test.skip(await semAudio(page), 'este navegador de teste não tem áudio');
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(async () => numeros((await page.evaluate(() => window.DIARIO)).fim).length, { timeout: 40000 }).toBe(10);
  const d = await page.evaluate(() => window.DIARIO);
  expect(numeros(d.fim)).toEqual(NUMEROS);
  expect(numeros(d.corte)).toEqual([]);
  expect(numeros(d.aparelho)).toEqual([]);
});

test('nas opções, a fala nova corta a velha: vale o último toque', async ({ page }) => {
  await anotar(page);
  await page.goto('/');
  test.skip(await semAudio(page), 'este navegador de teste não tem áudio');
  await page.locator('#bCfg').click();
  await page.locator('#oHint').click();
  await page.locator('#oHint').click();
  await expect.poll(async () => (await page.evaluate(() => window.DIARIO)).fim.at(-1), { timeout: 15000 }).toBe('Dicas ligadas!');
  const d = await page.evaluate(() => window.DIARIO);
  expect(d.corte).toContain('Dicas desligadas!');
  expect(d.fim).not.toContain('Dicas desligadas!');
});

test('a primeira fala depois do primeiro toque já sai gravada', async ({ page }) => {
  await anotar(page);
  await page.goto('/');
  test.skip(await semAudio(page), 'este navegador de teste não tem áudio');
  await page.locator('#bCpu').click();
  await expect.poll(async () => (await page.evaluate(() => window.DIARIO)).fim, { timeout: 15000 }).toContain('Escolha seu bichinho!');
  expect((await page.evaluate(() => window.DIARIO)).aparelho).toEqual([]);
});
