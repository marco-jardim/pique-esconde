import { test, expect } from './preparo.mjs';

const TELAS = [[1280, 720], [844, 390], [390, 844]];
const FORA = ['nome', 'traco', 'robozinho'];
const ATIVAS = ['formigas', 'besouros', 'tatu', 'rodas', 'sombra', 'pegadas', 'cristais', 'labirinto', 'letra', 'quantos', 'pedras'];
const SURPRESAS = ['cano', 'blocoSurpresa', 'lagartao', 'caminhao', 'ovo', 'heroi'];
const state = (page) => page.evaluate(() => window.PE.G.state);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

async function entrar(page, botao) {
  await page.locator(botao).click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('modo');
}

// nenhum botão visível cobre outro; as casas do labirinto entram na conta
async function semSobreposicao(page, onde) {
  const cobertos = await page.evaluate(() => {
    const l = [...document.querySelectorAll('button')].filter((b) => b.checkVisibility()).map((b) => [b.id || b.getAttribute('aria-label'), b.getBoundingClientRect()]);
    return l.flatMap(([a, r], i) => l.slice(i + 1).filter(([, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1).map(([b]) => a + '+' + b));
  });
  expect(cobertos, onde).toEqual([]);
}

async function saiParaOMenu(page) {
  await page.locator('#bCasa').click();
  await expect(page.locator('#menu')).toBeVisible();
  for (const id of ['#mPainel', '#festa', '#plat', '#bCasa']) await expect(page.locator(id)).toBeHidden();
  expect(await page.evaluate(() => [window.PE.G.state, window.PE.G.modo, window.PE.G.plat || null])).toEqual(['menu', null, null]);
}

test('modo labirinto: cinco seguidos, com todos os objetivos, e a casa volta ao menu', async ({ page }) => {
  test.setTimeout(120000);
  await entrar(page, '#bLab');
  await turbo(page, 4);
  const objetivos = [], temas = [];
  for (let n = 0; n < 5; n++) {
    await expect.poll(() => page.evaluate(() => [window.PE.G.modo.n, window.PE.G.modo.fase])).toEqual([n, 'jogo']);
    await expect(page.locator('#mPainel')).toBeVisible();
    await expect(page.locator('#mFecha')).toBeHidden();
    await expect(page.locator('#hud')).toBeHidden();
    objetivos.push(await page.locator('#mBotoes').getAttribute('data-objetivo'));
    temas.push(await page.locator('#mBotoes').getAttribute('data-tema'));
    for (let i = 0; i < 120; i++) {
      const k = await page.evaluate((n) => (window.PE.G.modo.n === n && window.PE.G.modo.fase === 'jogo' ? window.PE.alvo() : null), n);
      if (k === null) break;
      await page.locator(`#mBotoes [data-k="${k}"]`).click({ force: true });
    }
    await expect(page.locator('#festaEstrelas img')).toHaveCount(n + 1);
  }
  expect(new Set(objetivos)).toEqual(new Set(['fim', 'chave', 'frutas', 'escuro']));
  expect(new Set(temas).size).toBe(5);
  await saiParaOMenu(page);
});

test('o maior labirinto cabe nas três telas, com casas de pelo menos 40 px', async ({ page }) => {
  for (const [width, height] of TELAS) {
    await page.setViewportSize({ width, height });
    await page.reload();
    await page.evaluate(() => { window.PE.S.maze = 5; });
    await entrar(page, '#bLab');
    const casas = page.locator('#mBotoes .casa');
    await expect(casas).toHaveCount(48);
    const onde = `${width}x${height}`;
    for (const i of [0, 47]) await expect(casas.nth(i), onde).toBeInViewport({ ratio: 1 });
    const menor = await casas.evaluateAll((l) => Math.min(...l.map((b) => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))));
    expect(menor, onde).toBeGreaterThanOrEqual(39.5);
    await semSobreposicao(page, onde);
    await saiParaOMenu(page);
  }
});

test('modo plataforma: duas fases seguidas com uma estrela entre elas, e a casa volta ao menu', async ({ page }) => {
  test.setTimeout(90000);
  await entrar(page, '#bPlat');
  await expect.poll(() => page.evaluate(() => !!window.PE.G.plat)).toBe(true);
  await expect(page.locator('#pSair')).toBeHidden();
  await expect(page.locator('#bCasa')).toBeVisible();
  await semSobreposicao(page, 'fase');
  await turbo(page, 4);
  const temas = [];
  for (let n = 0; n < 2; n++) {
    await expect.poll(() => page.evaluate(() => window.PE.G.plat && window.PE.G.modo.n)).toBe(n);
    temas.push(await page.evaluate(() => window.PE.G.plat.bioma));
    await page.evaluate(() => {
      const { st } = window.PE.G.plat;
      st.fase.caracois.length = 0;
      Object.assign(st.h, { x: st.fase.meta.x, y: st.fase.meta.y - 1, vy: 0, chao: null });
    });
    await expect(page.locator('#festaEstrelas img')).toHaveCount(n + 1, { timeout: 15000 });
  }
  expect(temas[0]).not.toBe(temas[1]);
  await expect.poll(() => page.evaluate(() => window.PE.G.plat && window.PE.G.modo.n)).toBe(2);
  await saiParaOMenu(page);
});

test('o menu comporta de cinco a sete botões sem rolagem nem sobreposição', async ({ page }) => {
  const conferir = async () => {
    for (const [width, height] of TELAS) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => document.getElementById('stage').getBoundingClientRect().width <= innerWidth + 1)).toBe(true);
      const botoes = page.locator('#modos button');
      const n = await botoes.count(), onde = `${n} botões em ${width}x${height}`;
      for (let i = 0; i < n; i++) {
        await expect(botoes.nth(i), onde).toBeInViewport({ ratio: 1 });
        const b = await botoes.nth(i).boundingBox();
        expect(Math.min(b.width, b.height), onde).toBeGreaterThanOrEqual(63.5);
      }
      await semSobreposicao(page, onde);
      expect(await page.evaluate(() => { const m = document.getElementById('menu'); return m.scrollHeight - m.clientHeight; }), onde).toBeLessThanOrEqual(1);
    }
  };
  const n = await page.locator('#modos button').count();
  expect(n).toBeGreaterThanOrEqual(5);
  expect(n).toBeLessThanOrEqual(7);
  await conferir();
  // o pior caso: completa até sete
  await page.evaluate(() => {
    const m = document.getElementById('modos');
    while (m.children.length < 7) {
      const b = m.querySelector('#bLab').cloneNode(true);
      b.id = 'extra' + m.children.length;
      m.appendChild(b);
    }
  });
  await conferir();
});

test('as missões fora de circulação nunca são oferecidas, e o álbum fecha sem elas', async ({ page }) => {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
  await page.evaluate(() => { window.PE.G.turn = 1; window.PE.newRound(); });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
  const oferecidas = await page.evaluate(() => Array.from({ length: 300 }, () => {
    window.PE.missao(null, true);
    return window.PE.G.mis.id;
  }));
  for (const id of FORA) expect(oferecidas).not.toContain(id);
  expect(oferecidas).toContain('labirinto');

  // os testes ainda podem começar qualquer uma
  expect(await page.evaluate(() => [window.PE.missao('nome'), window.PE.G.mis.id])).toEqual([true, 'nome']);

  await page.locator('#bHome').click();
  await page.evaluate((l) => { window.PE.S.album = l; }, [...SURPRESAS, ...ATIVAS, 'chefao']);
  await page.locator('#bAlbum').click();
  const grid = page.locator('#albGrid');
  await expect(grid).toHaveClass(/completo/);
  const vistas = [];
  for (let p = 0; p < 3; p++) {
    await expect(grid).toHaveAttribute('data-page', String(p));
    vistas.push(...(await grid.locator('.fig').evaluateAll((l) => l.map((b) => b.dataset.id))));
    await page.locator('#bFwd').click();
  }
  await expect(grid).toHaveAttribute('data-page', '0');
  expect(vistas.sort()).toEqual([...SURPRESAS, ...ATIVAS, 'chefao'].sort());
});

test('no labirinto escuro, só em volta do bichinho fica claro', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => { window.PE.S.missions = true; });
  await page.locator('#bLab').click();
  await page.locator('#pickRow button').first().click();
  await expect(page.locator('#mBotoes .casa').first()).toBeVisible({ timeout: 20000 });
  const cor = await page.evaluate(() => {
    const c = document.querySelector('#mBotoes .casa:not(.rastro):not(.dica)');
    c.classList.add('breu');
    return getComputedStyle(c).backgroundColor.match(/\d+/g).slice(0, 3).map(Number);
  });
  expect(Math.max(...cor)).toBeLessThan(80);
});

// labirinto sem paredes e com um controle falso, para medir quantas casas um aperto anda
async function corredor(page) {
  await page.evaluate(() => {
    window.PE.S.maze = 0;
    window.PAD_FALSO = { index: 0, id: 'falso', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) };
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [window.PAD_FALSO] });
  });
  await page.locator('#bLab').click();
  await page.locator('#pickRow button').first().click();
  await expect(page.locator('#mBotoes .casa').first()).toBeVisible({ timeout: 20000 });
  await page.evaluate(() => {
    const { lab, pos } = window.PE.G.modo.mis;
    window.INICIO = pos;
    lab.abertas.fill(15);                       // sem paredes: se passar de uma casa, aparece
  });
}
const casa = (page) => page.evaluate(() => window.PE.G.modo.mis.pos - window.INICIO);
const botao = (page, k, on) => page.evaluate(([k, on]) => { window.PAD_FALSO.buttons[k] = { pressed: on, value: +on }; }, [k, on]);

test('no labirinto, cada aperto do controle ou da seta anda uma casa só', async ({ page }) => {
  await page.goto('/');
  await corredor(page);
  await botao(page, 15, true);                  // segura para a direita
  await expect.poll(() => casa(page)).toBe(1);
  await page.waitForTimeout(1500);
  expect(await casa(page)).toBe(1);
  const largura = await page.evaluate(() => window.PE.G.modo.mis.lab.w);
  await botao(page, 13, true); await botao(page, 15, false);      // rola para baixo sem soltar
  await expect.poll(() => casa(page)).toBe(1 + largura);
  await botao(page, 13, false);
  await page.waitForTimeout(150);
  await botao(page, 14, true);
  await expect.poll(() => casa(page)).toBe(largura);
  await botao(page, 14, false);
  await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(300);
  expect(await casa(page)).toBe(largura + 1);
  await page.keyboard.up('ArrowRight');
});
