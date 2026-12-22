import { test, expect } from '@playwright/test';

const TELAS = [[1280, 720], [844, 390], [390, 844]];
const LONGO = { timeout: 60000 };        // em máquina lenta o relógio do jogo desacelera
const state = (page) => page.evaluate(() => window.PE.G.state);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);
const lista = (page) => page.evaluate(() => window.PE.G.turma.lista.map((e) => ({
  char: e.char, spot: e.spot, area: window.PE.G.spots[e.spot].area, achado: e.achado, vis: e.a.vis,
})));

let errors;
test.beforeEach(async ({ page }) => {
  test.setTimeout(150000);
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.evaluate(() => { window.PE.S.missions = false; });
});
test.afterEach(() => expect(errors).toEqual([]));

async function abrir(page) {
  await page.locator('#bTurma').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page), LONGO).toBe('turma');
}
async function pular(page) {
  await page.waitForFunction(() => window.PE.G.state !== 'turma' || window.PE.G.turma.t >= 0.4);
  if (await state(page) === 'turma') await page.locator('#c').click();
  await expect.poll(() => state(page), LONGO).toBe('count');
}
async function procurar(page) {
  await abrir(page);
  await pular(page);
  await page.locator('#count').click();
  await expect.poll(() => state(page), LONGO).toBe('seeking');
  await page.evaluate(() => { window.PE.G.sur.itens.length = 0; });
  await turbo(page, 4);
}
const livre = (page) => expect.poll(() => page.evaluate(() => !window.PE.G.busy && !window.PE.G.trans), LONGO).toBe(true);
// leva quem procura até o esconderijo do k-ésimo e procura com o espaço
async function achar(page, k) {
  await livre(page);
  const area = await page.evaluate((k) => {
    const { G } = window.PE, s = G.spots[G.turma.lista[k].spot];
    Object.assign(G.seeker, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
    return s.area;
  }, k);
  await expect.poll(() => page.evaluate(() => window.PE.G.view), LONGO).toBe(area);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await lista(page))[k].achado, LONGO).toBe(true);
}
// a silhueta acesa tem fundo amarelo no alto da tela
const acesa = (page, i) => page.evaluate((i) => {
  const { G, VIEW } = window.PE, w = G.turma.lista.length * 19 + 3;
  const x = Math.round((VIEW.W - w) / 2) + 2 + i * 19;
  const [r, g, b] = document.getElementById('c').getContext('2d').getImageData(x, G.hudH - 22, 1, 1).data;
  return r === 255 && g === 210 && b === 63;
}, i);
async function tocar(page, x, y) {
  const p = await page.evaluate(([x, y]) => {
    const { G, VIEW } = window.PE, r = document.getElementById('c').getBoundingClientRect();
    return { x: r.left + ((x - Math.round(G.cam.x)) / VIEW.W) * r.width, y: r.top + ((y - Math.round(G.cam.y)) / VIEW.H) * r.height };
  }, [x, y]);
  await page.mouse.click(p.x, p.y);
}
// entra na primeira casa tocando nela
async function entrarNaCasa(page) {
  await livre(page);
  const h = await page.evaluate(() => {
    const { G } = window.PE, h = G.world.areas[0].houses[0];
    Object.assign(G.seeker, { area: 0, x: h.x, y: h.y + 24, tx: null, goal: null });
    return { x: h.x, y: h.y, h: h.h, room: h.door.to };
  });
  await expect.poll(() => page.evaluate(() => window.PE.G.view), LONGO).toBe(0);
  let antes = null;
  await expect.poll(async () => {
    const agora = await page.evaluate(() => ({ ...window.PE.G.cam }));
    const parada = antes && Math.abs(agora.x - antes.x) < 0.5 && Math.abs(agora.y - antes.y) < 0.5;
    antes = agora;
    return !!parada;
  }, LONGO).toBe(true);
  await tocar(page, h.x, h.y - h.h / 2);
  await expect.poll(() => page.evaluate(() => window.PE.G.view), LONGO).toBe(h.room);
  await livre(page);
  return h.room;
}
async function semSobreposicao(page, onde) {
  const cobertos = await page.evaluate(() => {
    const l = [...document.querySelectorAll('button')].filter((b) => b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map((b) => [b.id || b.className, b.getBoundingClientRect()]);
    return l.flatMap(([a, r], i) => l.slice(i + 1).filter(([, q]) => r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1).map(([b]) => a + '+' + b));
  });
  expect(cobertos, onde).toEqual([]);
}
async function redimensionar(page, width, height) {
  await page.setViewportSize({ width, height });
  await expect.poll(() => page.evaluate(() => document.getElementById('stage').getBoundingClientRect().width <= innerWidth + 1)).toBe(true);
}

test('a abertura inteira: todos correm, somem e vem a contagem', async ({ page }) => {
  await abrir(page);
  const l = await lista(page);
  expect(l).toHaveLength(3);
  expect(new Set(l.map((e) => e.char)).size).toBe(3);
  expect(new Set(l.map((e) => e.spot)).size).toBe(3);
  expect(l.map((e) => e.char)).not.toContain(await page.evaluate(() => window.PE.G.seeker.char));
  expect(l.some((e) => e.area !== 0)).toBe(true);
  expect(await page.evaluate(() => [window.PE.G.seeker.cover, window.PE.G.focus])).toEqual([true, null]);
  await expect.poll(() => state(page), LONGO).toBe('count');
  expect((await lista(page)).every((e) => !e.vis)).toBe(true);
  await expect.poll(() => state(page), LONGO).toBe('seeking');
});

test('um toque ou uma tecla pulam a abertura', async ({ page }) => {
  await abrir(page);
  await pular(page);
  await page.locator('#bOuvir').click();
  await page.keyboard.press('Escape');
  await expect.poll(() => state(page)).toBe('menu');
  await abrir(page);
  await page.waitForFunction(() => window.PE.G.turma.t >= 0.4);
  await page.keyboard.press('Space');
  await expect.poll(() => state(page), LONGO).toBe('count');
});

test('acha todos, fora e dentro de casa: silhuetas acendem, a fila segue e entra, e tem festa', async ({ page }) => {
  await page.evaluate(() => { window.PE.S.hints = false; });     // sem dicas, a turma cresce com certeza
  await procurar(page);
  const l = await lista(page);
  // primeiro um de fora; o último pode ser de qualquer lugar
  const ordem = l.map((_, i) => i).sort((a, b) => (l[a].area ? 1 : 0) - (l[b].area ? 1 : 0));
  await expect.poll(() => acesa(page, ordem[0]), LONGO).toBe(false);
  await achar(page, ordem[0]);
  await expect.poll(() => acesa(page, ordem[0]), LONGO).toBe(true);
  expect(await acesa(page, ordem[1])).toBe(false);

  await livre(page);
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => page.evaluate((k) => {
    const { G } = window.PE, a = G.turma.lista[k].a;
    return a.area === G.seeker.area && Math.hypot(a.x - G.seeker.x, a.y - G.seeker.y) < 60;
  }, ordem[0]), LONGO).toBe(true);
  await page.keyboard.up('ArrowRight');

  const quarto = await entrarNaCasa(page);
  await expect.poll(() => page.evaluate((k) => window.PE.G.turma.lista[k].a.area, ordem[0]), LONGO).toBe(quarto);

  for (const k of ordem.slice(1)) await achar(page, k);
  await expect.poll(() => state(page), LONGO).toBe('found');
  await expect(page.locator('#result')).toBeVisible(LONGO);
  await expect(page.locator('#duo img')).toHaveCount(4);
  await expect(page.locator('#stars img')).toHaveCount(3);
  expect(await page.evaluate(() => window.PE.S.turma)).toBe(4);

  await turbo(page, 1);
  await page.locator('#bNext').click();
  await expect.poll(() => state(page), LONGO).toBe('turma');
  expect(await lista(page)).toHaveLength(4);
});

test('palpite errado não pune e a fila aponta para o lado certo', async ({ page }) => {
  await procurar(page);
  await achar(page, 0);
  await livre(page);
  await page.evaluate(() => {
    const { G } = window.PE, vazio = G.spots.find((s) => s.area === 0 && !s.checked && !window.PE.turma.quemEsta(s));
    Object.assign(G.seeker, { area: 0, x: vazio.x, y: vazio.y + 5, tx: null, goal: null });
  });
  await expect.poll(() => page.evaluate(() => window.PE.G.view), LONGO).toBe(0);
  const antes = await page.evaluate(() => window.PE.G.tries);
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => window.PE.G.tries), LONGO).toBe(antes + 1);
  expect(await state(page)).toBe('seeking');
  await expect.poll(() => page.evaluate(() => window.PE.turma.apontar()), LONGO).toBe(true);
  const [dx, dy] = await page.evaluate(() => [window.PE.G.turma.aponta.dx, window.PE.G.turma.aponta.dy]);
  expect(Math.hypot(dx, dy)).toBeCloseTo(1, 5);
});

test('quando o tempo acaba, os que faltam aparecem em festa', async ({ page }) => {
  await page.evaluate(() => { window.PE.S.timer = 90; });
  await procurar(page);
  await turbo(page, 20);
  await expect.poll(() => state(page), LONGO).toBe('found');
  await expect(page.locator('#result')).toBeVisible(LONGO);
  expect((await lista(page)).every((e) => e.vis)).toBe(true);
  await expect(page.locator('#resT')).toHaveText('QUE FESTA!');
  await expect(page.locator('#duo img')).toHaveCount(4);
  expect(await page.evaluate(() => window.PE.S.turma)).toBe(3);
});

test('a ajuda da missão nunca marca quem está escondido', async ({ page }) => {
  await procurar(page);
  await page.evaluate(() => { window.PE.S.missions = true; window.PE.missao('cristais'); });
  await expect.poll(() => page.evaluate(() => {
    const { G } = window.PE;
    if (G.mis.varre.length) return true;                         // a festa é curta; a lista fica
    const t = window.PE.alvo();
    if (t && G.mis.fase === 'ativa') Object.assign(G.seeker, { area: 0, x: t.x, y: t.y, tx: null, goal: null });
    return false;
  }), LONGO).toBe(true);
  const [marcados, ocupados] = await page.evaluate(() => {
    const { G } = window.PE;
    return [G.mis.varre.length, G.turma.lista.filter((e) => G.spots[e.spot].checked).length];
  });
  expect(marcados).toBeGreaterThan(0);
  expect(ocupados).toBe(0);
});

test('sair para o menu no meio e os outros modos continuam iguais', async ({ page }) => {
  await procurar(page);
  await achar(page, 0);
  await page.locator('#bHome').click();
  await expect.poll(() => state(page)).toBe('menu');
  await turbo(page, 1);
  expect(await page.evaluate(() => [window.PE.G.turma, window.PE.G.actors.length, window.PE.G.actors.some((a) => a.amigo)])).toEqual([null, 7, false]);

  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page), LONGO).toBe('hiding');
  expect(await page.evaluate(() => [window.PE.G.turma, window.PE.G.actors.length, window.PE.G.world.areas[0].w])).toEqual([null, 2, 480]);

  await page.locator('#bHome').click();
  await page.locator('#b2p').click();
  await page.locator('#pickRow button').first().click();
  await expect(page.locator('#pickT img')).toHaveCount(2, LONGO);
  await page.locator('#pickRow button').nth(1).click();
  await expect.poll(() => state(page), LONGO).toBe('cover');
});

test('em retrato e em paisagem baixa nenhum botão cobre outro', async ({ page }) => {
  for (const [width, height] of TELAS) {
    await redimensionar(page, width, height);
    await expect(page.locator('#bTurma')).toBeInViewport();
    await semSobreposicao(page, `menu ${width}x${height}`);
  }
  await procurar(page);
  for (const [width, height] of TELAS) {
    await redimensionar(page, width, height);
    await semSobreposicao(page, `procura ${width}x${height}`);
  }
  for (const k of [0, 1, 2]) await achar(page, k);
  await expect(page.locator('#result')).toBeVisible(LONGO);
  for (const [width, height] of TELAS) {
    await redimensionar(page, width, height);
    await expect(page.locator('#bNext')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#bMenu')).toBeInViewport({ ratio: 1 });
    await semSobreposicao(page, `resultado ${width}x${height}`);
  }
});
