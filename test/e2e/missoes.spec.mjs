import { test, expect } from './preparo.mjs';

const MISSOES = ['formigas', 'besouros', 'tatu', 'robozinho', 'rodas', 'sombra', 'pegadas', 'cristais', 'labirinto', 'letra', 'nome', 'quantos', 'pedras', 'traco'];
const PAINEL = ['robozinho', 'rodas', 'sombra', 'labirinto', 'letra', 'quantos', 'pedras', 'traco'];
const FORA = ['nome', 'traco', 'robozinho'];                 // jogáveis pelos testes, sem figurinha
const state = (page) => page.evaluate(() => window.PE.G.state);
const fase = (page) => page.evaluate(() => window.PE.G.mis.fase);
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('pique-esconde') || '{}').album || []);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);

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
const comecar = (page, id, oferta = false) => page.evaluate(([id, oferta]) => window.PE.missao(id, oferta), [id, oferta]);

// leva o jogador de passo em passo até a missão acabar
async function jogarNoMapa(page) {
  for (let i = 0; i < 150 && (await fase(page)) === 'ativa'; i++) {
    await page.evaluate(() => {
      const { G, alvo } = window.PE;
      const t = alvo();
      if (t) Object.assign(G.seeker, { area: 0, x: t.x, y: t.y, tx: null, goal: null });
    });
    await page.waitForTimeout(60);
  }
}
async function jogarNoPainel(page) {
  for (let i = 0; i < 60 && (await fase(page)) === 'ativa'; i++) {
    await expect(page.locator('#mBotoes')).not.toHaveClass(/esperando/, { timeout: 15000 });
    const k = await page.evaluate(() => window.PE.alvo());
    // o botão certo pulsa sem parar, então não espera ficar imóvel
    await page.locator(`#mBotoes [data-k="${k}"]`).click({ force: true });
  }
}

test('o narrador aparece quando a busca demora, e o relógio espera a resposta', async ({ page }) => {
  await page.evaluate(() => { window.PE.S.timer = 90; });
  await seek(page);
  await expect(page.locator('#mOferta')).toBeHidden();
  await turbo(page, 8);
  await expect(page.locator('#mOferta')).toBeVisible({ timeout: 20000 });
  const t = await page.evaluate(() => window.PE.G.timer.t);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.PE.G.timer.t)).toBe(t);
  expect(await state(page)).toBe('seeking');
});

test('quatro palpites errados chamam o narrador, e recusar não custa nada', async ({ page }) => {
  await seek(page);
  await page.evaluate(() => { window.PE.G.mis.g.erros = 4; });
  await expect(page.locator('#mOferta')).toBeVisible();
  await expect(page.locator('#mBalao img').first()).toBeVisible();
  await page.locator('#mNao').click();
  await expect(page.locator('#mOferta')).toBeHidden();
  await expect.poll(() => fase(page)).toBe('livre');
  expect(await page.evaluate(() => [window.PE.G.tries, window.PE.G.run.stars, window.PE.G.mis.g.erros])).toEqual([0, 0, 0]);
});

test('cada missão começa com a demonstração, o objetivo em ícones, e a orelha repete', async ({ page }) => {
  test.setTimeout(180000);
  await seek(page);
  for (const id of MISSOES) {
    await comecar(page, id, true);
    await page.locator('#mSim').click();
    await expect(page.locator('#demo'), id).toBeVisible();
    expect(await fase(page)).toBe('demo');
    await expect(page.locator('#dPalco img').first()).toBeVisible();
    await expect(page.locator('#bObj img').first()).toBeVisible();
    await page.locator('#demo').click();
    await expect(page.locator('#demo')).toBeHidden();
    expect(await fase(page)).toBe('ativa');
  }
  // a última é de painel; a orelha mostra de novo, e a demonstração acaba sozinha
  await page.locator('#bOuvir').click();
  await expect(page.locator('#demo')).toBeVisible();
  await expect(page.locator('#demo')).toBeHidden({ timeout: 8000 });
  expect(await fase(page)).toBe('ativa');
  await page.locator('#mFecha').click();
  await expect.poll(() => fase(page)).toBe('livre');
  await expect(page.locator('#bObj')).toBeHidden();
});

test('as catorze missões são concluídas do começo ao fim', async ({ page }) => {
  test.setTimeout(240000);
  await seek(page);
  await turbo(page, 4);
  for (const [n, id] of MISSOES.entries()) {
    expect(await comecar(page, id)).toBe(true);
    expect(await page.evaluate(() => window.PE.G.mis.id)).toBe(id);
    if (PAINEL.includes(id)) await jogarNoPainel(page);
    else await jogarNoMapa(page);
    if (!FORA.includes(id)) await expect.poll(() => saved(page), { message: id }).toContain(id);
    await expect.poll(() => fase(page), { message: id, timeout: 15000 }).toBe('livre');
    if (FORA.includes(id)) expect(await saved(page)).not.toContain(id);
    await expect(page.locator('#mPainel')).toBeHidden();
    expect(await page.evaluate(() => window.PE.G.run.stars)).toBe(n + 1);
  }
  expect(await page.evaluate(() => window.PE.G.seeker.speed)).toBe(62);
});

test('a ajuda marca esconderijos errados, sem contar tentativa', async ({ page }) => {
  await seek(page);
  await comecar(page, 'rodas');
  await jogarNoPainel(page);
  const r = await page.evaluate(() => {
    const { G } = window.PE;
    return { marcados: G.spots.filter((s) => s.checked).length, certo: G.spots[G.hid].checked, abertos: G.spots.filter((s) => !s.checked).length, tries: G.tries };
  });
  expect(r.marcados).toBeGreaterThan(0);
  expect(r.certo).toBe(false);
  expect(r.abertos).toBeGreaterThanOrEqual(2);
  expect(r.tries).toBe(0);
});

test('teclado: X abre continuar ou desistir', async ({ page }) => {
  await seek(page);
  await comecar(page, 'formigas');
  await page.keyboard.press('x');
  await expect(page.locator('#mOferta')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.locator('#mOferta')).toBeHidden();
  expect(await fase(page)).toBe('ativa');
  await page.keyboard.press('x');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await expect.poll(() => fase(page)).toBe('livre');
});

test('controle: segurar a ação por 1 s abre continuar ou desistir', async ({ page }) => {
  await seek(page);
  await comecar(page, 'formigas');
  await page.evaluate(() => {
    // o mapa é sorteado: tira o que estiver por perto, porque aí a ação serviria para procurar
    const A = window.PE.G.world.areas[0];
    A.spots = []; A.houses = []; A.doors = []; window.PE.G.sur.itens = [];
    const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
    window.botao = buttons[0];
    const pad = { index: 0, id: 'teste', connected: true, mapping: 'standard', buttons, axes: [0, 0, 0, 0] };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
  });
  await page.waitForTimeout(100);
  await page.evaluate(() => { window.botao.pressed = true; });
  await expect(page.locator('#mOferta')).toBeVisible({ timeout: 10000 });
  await page.evaluate(() => { window.botao.pressed = false; });
  await page.waitForTimeout(100);
  expect(await fase(page)).toBe('pausa');
});

test('o álbum pagina e mantém as figurinhas antigas', async ({ page }) => {
  await page.evaluate(() => { window.PE.S.album = ['cano', 'heroi']; });
  await seek(page);
  await comecar(page, 'sombra');
  await jogarNoPainel(page);
  await expect.poll(() => saved(page)).toEqual(['cano', 'heroi', 'sombra']);
  await page.locator('#bHome').click();
  await page.locator('#bAlbum').click();
  const grid = page.locator('#albGrid');
  await expect(grid.locator('.fig')).toHaveCount(6);
  await expect(grid.locator('.fig:not(.falta)')).toHaveCount(2);
  await page.locator('#bFwd').click();
  await expect(grid).toHaveAttribute('data-page', '1');
  await expect(grid.locator('.fig:not(.falta)')).toHaveCount(1);
  await page.locator('#bFwd').click();
  await expect(grid.locator('.fig')).toHaveCount(6);
  await page.locator('#bFwd').click();
  await expect(grid).toHaveAttribute('data-page', '0');
  await page.locator('#bPrev').click();
  await expect(grid).toHaveAttribute('data-page', '2');
  await expect(grid).not.toHaveClass(/completo/);
});

test('o menu cabe nas três telas', async ({ page }) => {
  for (const [width, height] of [[1280, 720], [844, 390], [390, 844]]) {
    await page.setViewportSize({ width, height });
    for (const id of ['#title', '#b2p', '#bCpu', '#bAlbum', '#bCfg']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    await page.locator('#bCfg').click();
    for (const id of ['#oHint', '#oMiss', '#cfgOk', '#help']) await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#oNome')).toBeHidden();
    await page.locator('#cfgOk').click();
  }
});

test('nos painéis, a resposta certa não aparece antes da ajuda', async ({ page }) => {
  await seek(page);
  for (const id of ['letra', 'quantos', 'sombra', 'rodas', 'pedras']) {
    await comecar(page, id);
    await expect(page.locator('#mBotoes [data-k]').first()).toBeVisible();
    await expect(page.locator('#mBotoes .dica')).toHaveCount(0);
  }
});
