import { test, expect } from '@playwright/test';

const state = (page) => page.evaluate(() => window.PE.G.state);
const tries = (page) => page.evaluate(() => window.PE.G.tries);
const gracas = (page) => page.evaluate(() => window.PE.gracas());

let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
});
test.afterEach(() => expect(errors).toEqual([]));

// a criança procura o robô, que está escondido no último esconderijo do lado de fora
async function procurar(page) {
  const spots = await page.evaluate(() => {
    const { G } = window.PE;
    G.turn = 1;
    window.PE.newRound();
    G.sur.itens.length = 0;
    const fora = G.spots.filter((s) => s.area === 0);
    G.hid = fora[fora.length - 1].i;
    return { errado: fora[0].i, certo: G.hid };
  });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
  return spots;
}
const junto = (page, i) => page.evaluate((i) => {
  const { G } = window.PE, s = G.spots[i];
  Object.assign(G.seeker, { area: s.area, x: s.x, y: s.y + 5, tx: null, goal: null });
}, i);
// palpite pela tecla de ação, no esconderijo ao lado
async function palpite(page, i) {
  await page.evaluate((i) => {
    const { G } = window.PE, s = G.spots[i];
    // só este ao alcance
    G.world.areas[s.area].spots = [s];
    G.world.areas[s.area].houses.length = 0;
  }, i);
  await junto(page, i);
  await page.keyboard.press('Space');
}

test('a graça de todos os tipos toca sem erro, de dia, de noite e na versão curta', async ({ page }) => {
  test.setTimeout(150000);
  const { errado } = await procurar(page);
  await junto(page, errado);
  const tipos = await page.evaluate(() => Object.keys(window.PE.T).concat(['cama', 'armario', 'sofa', 'cortina', 'banheira', 'mesa', 'geladeira', 'bauBrinquedos', 'estante', 'cesto', 'poltrona', 'planta']));
  const familias = new Set();
  for (const [n, tipo] of tipos.entries()) {
    for (const curta of [false, true]) {
      const g = await page.evaluate(([tipo, i, curta, noite]) => {
        window.PE.G.lvl.night = noite;
        return window.PE.graca(tipo, { i, curta });
      }, [tipo, errado, curta, n % 2 === 0]);
      expect(g, tipo).not.toBeNull();
      if (curta) expect(g.dur).toBeLessThanOrEqual(0.8);
      familias.add(g.id);
      await expect.poll(async () => (await gracas(page))[0]?.p ?? 1, { intervals: [30] }).toBeGreaterThan(0.25);
    }
  }
  expect(familias.size).toBeGreaterThanOrEqual(24);
  await expect.poll(async () => (await gracas(page)).length).toBe(0);      // termina sozinha
  expect(await tries(page)).toBe(0);
});

test('palpite errado faz a graça, solta o jogador em até 0,9 s e repetir não conta tentativa', async ({ page }) => {
  const { errado } = await procurar(page);
  // mede em tempo de jogo, do começo da checagem até ficar livre
  await page.evaluate(() => {
    const { G } = window.PE;
    let ini = null;
    window.medida = null;
    const olha = () => {
      if (ini === null && G.busy) ini = G.time;
      else if (ini !== null && !G.busy) { window.medida = G.time - ini; return; }
      requestAnimationFrame(olha);
    };
    requestAnimationFrame(olha);
  });
  await palpite(page, errado);
  await expect.poll(() => page.evaluate(() => window.medida), { timeout: 10000 }).not.toBeNull();
  expect(await page.evaluate(() => window.medida)).toBeLessThanOrEqual(0.9);
  expect(await tries(page)).toBe(1);
  const primeira = (await gracas(page))[0];
  expect(primeira.i).toBe(errado);
  expect(await page.evaluate((i) => window.PE.G.spots[i].checked, errado)).toBe(true);
  expect(await page.evaluate(() => window.PE.G.parts.filter((p) => p.kind !== 'po').length)).toBe(0);
  await expect.poll(async () => (await gracas(page)).length).toBe(0);

  const antes = await page.evaluate(() => ({ erros: window.PE.G.mis.g.erros, hint: window.PE.G.hintT }));
  await junto(page, errado);
  await page.keyboard.press('Space');
  await expect.poll(async () => (await gracas(page)).length).toBe(1);
  expect((await gracas(page))[0].v).toBe(1 - primeira.v);
  expect(await page.evaluate(() => window.PE.G.busy)).toBe(false);
  expect(await tries(page)).toBe(1);
  expect(await page.evaluate(() => window.PE.G.mis.g.erros)).toBe(antes.erros);
  expect(await page.evaluate(() => window.PE.G.hintT)).toBeGreaterThanOrEqual(antes.hint);
});

test('o esconderijo certo faz a festa normal, sem graça', async ({ page }) => {
  const { certo } = await procurar(page);
  await palpite(page, certo);
  await expect.poll(() => state(page), { timeout: 10000 }).toBe('found');
  expect(await gracas(page)).toEqual([]);
  await expect(page.locator('#result')).toBeVisible({ timeout: 10000 });
});

test('quem se esconde não dispara graça', async ({ page }) => {
  await page.evaluate(() => {
    const { G } = window.PE, s = G.spots.find((s) => s.area === 0);
    G.sur.itens.length = 0;
    Object.assign(G.hider, { area: 0, x: s.x, y: s.y + 5, tx: null, goal: null });
  });
  await page.keyboard.press('Space');
  await expect.poll(() => state(page), { timeout: 10000 }).not.toBe('hiding');
  expect(await gracas(page)).toEqual([]);
});

test('sair para o menu no meio e a versão sem movimento não deixam nada preso', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const { errado } = await procurar(page);
  await junto(page, errado);
  await page.evaluate((i) => window.PE.graca('banheira', { i }), errado);
  expect((await gracas(page)).length).toBe(1);
  await page.locator('#bHome').click();
  await expect.poll(() => state(page)).toBe('menu');
  expect(await gracas(page)).toEqual([]);
});
