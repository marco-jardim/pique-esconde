import { test, expect } from './preparo.mjs';
import { tamanhos } from '../../src/bordas.js';

test.use({ hasTouch: true });

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

const plat = (page, fn) => page.evaluate(fn);
const aberta = (page) => page.evaluate(() => !!window.PE.G.plat);
const heroi = (page) => page.evaluate(() => {
  const { st } = window.PE.G.plat;
  return { x: st.h.x, y: st.h.y, chao: st.h.chao && st.h.chao.k, quedas: st.quedas, bolha: !!st.bolha };
});

// rodada com o robô escondido: a criança procura
async function procurar(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('hiding');
  await page.evaluate(() => {
    const { G } = window.PE;
    G.turn = 1;
    window.PE.newRound();
    G.hid = G.world.areas[0].spots[0].i;
  });
  await page.locator('#count').click();
  await expect.poll(() => page.evaluate(() => window.PE.G.state)).toBe('seeking');
}
async function entrarNoCano(page) {
  await page.evaluate(() => {
    const { G, plantSurprise } = window.PE;
    const [cano] = plantSurprise('cano');
    Object.assign(G.seeker, { area: 0, x: cano.x, y: cano.y + 6, tx: null, goal: null });
    G.turbo = 4;
  });
  await page.keyboard.press('Space');
  // volta ao relógio normal no quadro em que a fase abre, antes de a demonstração acabar
  await page.waitForFunction(() => { const { G } = window.PE; if (!G.plat) return false; G.turbo = 1; return true; }, null, { timeout: 20000 });
}
const rodada = (page) => page.evaluate(() => {
  const { G } = window.PE;
  return { state: G.state, hid: G.hid, tries: G.tries, hider: G.hider.char, seeker: G.seeker.char, seed: G.lvl.seed, t: G.timer && G.timer.t };
});
// sai no cano par, com a rodada como estava
async function voltou(page) {
  await page.evaluate(() => { window.PE.G.turbo = 4; });
  await expect.poll(() => page.evaluate(() => !window.PE.G.plat && !window.PE.G.busy && !window.PE.G.sur.cena), { timeout: 20000 }).toBe(true);
  const d = await page.evaluate(() => {
    const { G } = window.PE;
    const par = G.sur.itens[1];
    return { dist: Math.hypot(G.seeker.x - par.x, G.seeker.y - par.y), vis: G.seeker.vis };
  });
  expect(d.vis).toBe(true);
  expect(d.dist).toBeLessThan(12);
}

// nenhum botão visível cobre outro
async function semSobreposicao(page) {
  const cobertos = await page.evaluate(() => {
    const l = [...document.querySelectorAll('button')].filter((b) => b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map((b) => [b.id, b.getBoundingClientRect()]);
    return l.flatMap(([a, r], i) => l.slice(i + 1).filter(([, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1).map(([b]) => a + '+' + b));
  });
  expect(cobertos).toEqual([]);
}

async function centro(page, id) {
  const b = await page.locator(id).boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

// dois dedos ao mesmo tempo: toque de verdade no Chromium, eventos equivalentes nos outros
async function doisDedos(page, navegador) {
  if (navegador === 'chromium') {
    const cdp = await page.context().newCDPSession(page), envia = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    return { apertar: async (a, b) => { await envia('touchStart', [a]); await envia('touchStart', [a, b]); }, soltar: () => envia('touchEnd', []) };
  }
  const dispara = (tipo, l) => page.evaluate(([tipo, l]) => {
    for (const d of l) (document.elementFromPoint(d.x, d.y) || window).dispatchEvent(new PointerEvent(tipo, { pointerId: d.id, pointerType: 'touch', bubbles: true, cancelable: true, clientX: d.x, clientY: d.y }));
  }, [tipo, l]);
  let l = [];
  return { apertar: (...d) => { l = d; return dispara('pointerdown', l); }, soltar: () => dispara('pointerup', l) };
}
test('entra pelo cano, anda e pula com dois dedos, cai, volta na bolha, termina e sai no cano par', async ({ page, browserName }) => {
  test.setTimeout(90000);
  await procurar(page);
  await page.evaluate(() => { window.PE.S.timer = 180; window.PE.G.timer = { total: 180, t: 0, done: false }; });
  await entrarNoCano(page);
  const antes = await rodada(page);
  const estrelas = await page.evaluate(() => window.PE.G.run.stars);
  await expect(page.locator('#pMao')).toBeVisible();
  await expect(page.locator('#hud')).toBeHidden();

  await semSobreposicao(page);

  // anda e pula ao mesmo tempo
  const dir = { ...(await centro(page, '#pDir')), id: 1 };
  const pulo = { ...(await centro(page, '#pPulo')), id: 2 };
  const x0 = (await heroi(page)).x;
  const dedos = await doisDedos(page, browserName);
  await dedos.apertar(dir, pulo);
  await expect.poll(async () => { const h = await heroi(page); return h.x > x0 + 8 && h.y < 140; }, { intervals: [40] }).toBe(true);
  await dedos.soltar();
  await expect(page.locator('#pMao')).toBeHidden();
  await expect.poll(async () => !!(await heroi(page)).chao).toBe(true);

  // cai num buraco e a bolha traz de volta
  await plat(page, () => {
    const { st } = window.PE.G.plat;
    const b = st.fase.buracos[0];
    Object.assign(st.h, { x: b.x + b.w / 2, y: b.y - 1, vy: 0, chao: null });
  });
  await expect.poll(async () => (await heroi(page)).quedas).toBe(1);
  await expect.poll(async () => { const h = await heroi(page); return !h.bolha && !!h.chao; }).toBe(true);

  // chega ao segundo cano
  await plat(page, () => {
    const { st } = window.PE.G.plat;
    Object.assign(st.h, { x: st.fase.meta.x - 24, y: st.fase.meta.y - 1, vy: 0, chao: null });
    st.fase.caracois.length = 0;
  });
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => aberta(page), { timeout: 15000 }).toBe(false);
  await page.keyboard.up('ArrowRight');
  await voltou(page);

  const depois = await rodada(page);
  expect({ ...depois, t: null }).toEqual({ ...antes, t: null });
  expect(depois.t - antes.t).toBeLessThan(10);
  expect(await page.evaluate(() => window.PE.G.run.stars)).toBe(estrelas + 1);
  await expect(page.locator('#hud')).toBeVisible();
});

test('o tempo fica parado dentro da fase e a porta sai sem punição', async ({ page }) => {
  await procurar(page);
  await page.evaluate(() => { window.PE.G.timer = { total: 180, t: 0, done: false }; });
  await entrarNoCano(page);
  const antes = await rodada(page);
  const estrelas = await page.evaluate(() => window.PE.G.run.stars);
  const t0 = await page.evaluate(() => window.PE.G.plat.st.t);
  await expect.poll(() => page.evaluate(() => window.PE.G.plat.st.t)).toBeGreaterThan(t0 + 1);
  expect((await rodada(page)).t).toBe(antes.t);
  await page.locator('#pSair').click();
  await expect.poll(() => aberta(page)).toBe(false);
  await voltou(page);
  expect({ ...(await rodada(page)), t: null }).toEqual({ ...antes, t: null });
  expect(await page.evaluate(() => window.PE.G.run.stars)).toBe(estrelas);
});

test('em retrato os botões são grandes e não cobrem o bichinho', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => window.PE.VIEW.W)).toBe(180);
  await procurar(page);
  await page.evaluate(() => window.PE.abrirPlataforma({ seed: 7, nivel: 3 }));
  await expect(page.locator('#pPulo')).toBeVisible();
  await semSobreposicao(page);
  for (const id of ['#pEsq', '#pDir', '#pPulo', '#pSair']) {
    await expect(page.locator(id)).toBeInViewport({ ratio: 1 });
    const b = await page.locator(id).boundingBox();
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(tamanhos(390, 844, true).alvo - 0.5);
  }
  const bicho = await page.evaluate(() => {
    const { G, VIEW } = window.PE;
    const r = document.getElementById('c').getBoundingClientRect();
    const oy = Math.round((VIEW.H - 180) * 0.3);
    return r.top + ((G.plat.st.h.y + oy) / VIEW.H) * r.height;
  });
  expect((await page.locator('#pDir').boundingBox()).y).toBeGreaterThan(bicho);
  await page.keyboard.press('Escape');
  await expect.poll(() => aberta(page)).toBe(false);
  expect(await page.evaluate(() => window.PE.G.state)).toBe('seeking');
});

test('pula no mapa pelo botão e pela tecla J', async ({ page }) => {
  await procurar(page);
  await expect(page.locator('#bPulo')).toBeVisible();
  const noAr = () => expect.poll(() => page.evaluate(() => window.PE.G.seeker.z), { intervals: [30] }).toBeGreaterThan(8);
  const noChao = () => expect.poll(() => page.evaluate(() => window.PE.G.seeker.hop == null)).toBe(true);
  await page.locator('#bPulo').click();
  await noAr();
  await noChao();
  await page.keyboard.press('j');
  await noAr();
  expect(await page.evaluate(() => window.PE.G.tries)).toBe(0);
});

test('a fase abre e desenha em todos os biomas', async ({ page }) => {
  await procurar(page);
  const biomas = await page.evaluate(() => Object.keys(window.PE.BIO));
  for (const b of biomas) {
    await page.evaluate((biome) => { window.PE.G.lvl.biome = biome; window.PE.abrirPlataforma({ seed: 3, nivel: 1 }); }, b);
    const t = await page.evaluate(() => window.PE.G.plat.st.t);
    await expect.poll(() => page.evaluate(() => window.PE.G.plat.st.t), { message: b }).toBeGreaterThan(t + 0.1);
    await page.keyboard.press('Escape');
    await expect.poll(() => aberta(page)).toBe(false);
  }
});
