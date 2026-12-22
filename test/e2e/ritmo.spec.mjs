// Aqui não vale o preparo comum: os testes do ritmo começam como aparelho novo.
import { test, expect } from '@playwright/test';
import { botoes } from '../../src/bordas.js';

const TELAS = [[390, 844], [844, 390], [1280, 720]];
const state = (page) => page.evaluate(() => window.PE.G.state);
const ritmo = (page) => page.evaluate(() => window.PE.S.ritmo);
const turbo = (page, n) => page.evaluate((n) => { window.PE.G.turbo = n; }, n);

let errors;
test.beforeEach(({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
});
test.afterEach(() => expect(errors).toEqual([]));

// dados de quem já jogava antes: algo salvo, sem S.ritmo
const antigo = (page) => page.addInitScript(() => {
  if (localStorage.getItem('pique-esconde') === null) localStorage.setItem('pique-esconde', '{"sound":true,"timer":0}');
});

async function contraORobo(page) {
  await page.locator('#bCpu').click();
  await page.locator('#pickRow button').first().click();
  await expect.poll(() => state(page)).toBe('hiding');
}
// uma rodada em que a criança procura
async function procurar(page) {
  await page.evaluate(() => { window.PE.G.turn = 1; (window.PE.G.run.chefe = window.PE.G.run.fase, window.PE.newRound()); });
  await page.locator('#count').click();
  await expect.poll(() => state(page)).toBe('seeking');
}
// termina a rodada achando o primeiro esconderijo ao alcance
async function achar(page) {
  await page.evaluate(() => {
    const { G } = window.PE;
    G.sur.itens.length = 0;
    const s = G.world.areas[0].spots[0];
    Object.assign(G.seeker, { area: 0, x: s.x, y: s.y + 5, tx: null, goal: null });
  });
  await expect.poll(() => page.evaluate(() => window.PE.G.keyHot?.i !== undefined)).toBe(true);
  await page.evaluate(() => { window.PE.G.hid = window.PE.G.keyHot.i; window.PE.G.turbo = 6; });
  await page.keyboard.press('Space');
  await expect(page.locator('#result')).toBeVisible({ timeout: 20000 });
  await turbo(page, 1);
}
const rodada = (page) => page.evaluate(() => {
  const { G } = window.PE;
  return {
    casas: G.world.areas[0].houses.length, largura: G.world.areas[0].w, surpresas: G.sur.itens.length,
    frutas: !!G.fruits, noite: G.lvl.night, grande: G.lvl.ajuste.faseMin === 2,
  };
});

test('aparelho novo começa simples e cada novidade entra na partida certa', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('/');
  expect(await ritmo(page)).toMatchObject({ partidas: 0, tudo: false, vistas: [] });
  await contraORobo(page);
  const vistas = async () => (await ritmo(page)).vistas;
  const estreou = (id) => expect.poll(vistas).toContain(id);

  // partida 1: mapa pequeno, uma casa, sem surpresas, frutas, missões, disfarce ou noite
  await expect(page.locator('#bDisf')).toBeHidden();
  await procurar(page);
  expect(await rodada(page)).toMatchObject({ casas: 1, surpresas: 0, frutas: false, noite: false, grande: false });
  expect((await rodada(page)).largura).toBeLessThanOrEqual(480);
  await page.evaluate(() => { window.PE.G.mis.g.t = 100; });
  await turbo(page, 4);
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => [window.PE.G.mis.fase, window.PE.G.brilho])).toEqual(['livre', null]);
  await turbo(page, 1);
  await achar(page);
  expect((await ritmo(page)).partidas).toBe(1);

  await procurar(page);                                                   // 2: graças
  await estreou('gracas');
  expect(await rodada(page)).toMatchObject({ frutas: false, surpresas: 0 });
  await achar(page);

  await procurar(page);                                                   // 3: frutas
  await estreou('frutas');
  expect(await rodada(page)).toMatchObject({ frutas: true, surpresas: 0 });
  await achar(page);

  await procurar(page);                                                   // 4: surpresas
  await estreou('surpresas');
  expect((await rodada(page)).surpresas).toBeGreaterThan(0);
  expect(await vistas()).not.toContain('disfarce');
  await achar(page);

  await page.evaluate(() => { window.PE.G.turn = 0; (window.PE.G.run.chefe = window.PE.G.run.fase, window.PE.newRound()); });   // 5: disfarce, quando é ela que se esconde
  await expect(page.locator('#bDisf')).toBeVisible();
  await expect(page.locator('#bDisf')).toHaveClass(/estreia/);
  await estreou('disfarce');
  await procurar(page);
  expect(await rodada(page)).toMatchObject({ noite: false, grande: false });
  await achar(page);

  await procurar(page);                                                   // 6: missões
  await turbo(page, 6);
  await expect(page.locator('#mOferta')).toBeVisible({ timeout: 20000 });
  await turbo(page, 1);
  await estreou('missoes');
  await page.locator('#mNao').click();
  await achar(page);

  await procurar(page);                                                   // 7: noite
  await estreou('noite');
  expect(await rodada(page)).toMatchObject({ noite: true, grande: false });
  await achar(page);

  await procurar(page);                                                   // 8: fases maiores
  await estreou('grandes');
  expect((await rodada(page)).grande).toBe(true);
  expect((await rodada(page)).largura).toBeGreaterThan(500);
});

test('quem já joga começa com tudo, sem estreia', async ({ page }) => {
  await antigo(page);
  await page.goto('/');
  expect(await ritmo(page)).toMatchObject({ partidas: 7, grau: 2, tudo: false });
  await contraORobo(page);
  await expect(page.locator('#bDisf')).toBeVisible();
  await expect(page.locator('#bDisf')).not.toHaveClass(/estreia/);
  await procurar(page);
  expect(await rodada(page)).toMatchObject({ frutas: true, grande: false });
  expect((await rodada(page)).surpresas).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.PE.G.brilho)).toBeNull();
});

test('o adulto libera tudo, volta atrás, e as opções desligadas continuam desligadas', async ({ page }) => {
  await page.goto('/');
  await page.locator('#bCfg').click();
  const botao = page.locator('#oRitmo');
  await expect(botao).toHaveAttribute('aria-label', 'Novidades aos poucos');
  await botao.click();
  await expect(botao).toHaveAttribute('aria-label', 'Tudo liberado');
  await page.locator('#oFruit').click();
  await page.locator('#cfgOk').click();
  await contraORobo(page);
  await procurar(page);
  expect((await rodada(page)).surpresas).toBeGreaterThan(0);
  expect((await rodada(page)).frutas).toBe(false);

  await page.locator('#bHome').click();
  await page.locator('#bCfg').click();
  await botao.click();
  await expect(botao).toHaveAttribute('aria-label', 'Novidades aos poucos');
  expect((await ritmo(page)).tudo).toBe(false);
});

test('recomeçar do zero só com toque longo de 2 segundos', async ({ page }) => {
  await antigo(page);
  await page.goto('/');
  await page.evaluate(() => Object.assign(window.PE.S, { maze: 4, turma: 5, nome: 'ANA' }));
  await page.locator('#bCfg').click();
  const zero = page.locator('#oZero'), caixa = await zero.boundingBox();
  const segurar = async (ms) => {
    await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(ms);
    await page.mouse.up();
  };
  await segurar(800);
  expect((await ritmo(page)).partidas).toBe(7);
  await segurar(2500);
  await expect.poll(async () => (await ritmo(page)).partidas).toBe(0);
  expect(await page.evaluate(() => { const { S } = window.PE; return [S.maze, S.turma, S.nome]; })).toEqual([undefined, undefined, 'ANA']);
  await page.reload();
  expect((await ritmo(page)).partidas, 'não volta a ser dado antigo').toBe(0);
});

test('recomeçar também pelo teclado, segurando a ação', async ({ page }) => {
  await antigo(page);
  await page.goto('/');
  await page.locator('#bCfg').click();
  const zero = page.locator('#oZero');
  for (let i = 0; i < 12 && !(await zero.evaluate((b) => b.classList.contains('sel'))); i++) await page.keyboard.press('ArrowRight');
  await expect(zero).toHaveClass(/sel/);
  await page.keyboard.down('Space');
  await page.waitForTimeout(2500);
  await page.keyboard.up('Space');
  await expect.poll(async () => (await ritmo(page)).partidas).toBe(0);
});

test('as opções cabem nas três telas sem um botão cobrir outro', async ({ page }) => {
  await page.goto('/');
  await page.locator('#bCfg').click();
  for (const [width, height] of TELAS) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.getElementById('stage').getBoundingClientRect().width <= innerWidth + 1)).toBe(true);
    const l = await page.locator('#config button').evaluateAll((l) => l.map((b) => { const r = b.getBoundingClientRect(); return { id: b.id, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom }; }));
    for (const a of l) {
      expect(a.x0 >= 0 && a.y0 >= 0 && a.x1 <= width && a.y1 <= height, `${a.id} fora em ${width}x${height}`).toBe(true);
      for (const b of l) if (a !== b) expect(a.x0 < b.x1 - 1 && a.x1 > b.x0 + 1 && a.y0 < b.y1 - 1 && a.y1 > b.y0 + 1, `${a.id} x ${b.id} em ${width}x${height}`).toBe(false);
    }
  }
});

test.describe('tela de toque', () => {
  test.use({ hasTouch: true });

  const tamanho = async (page, width, height) => {
    await page.setViewportSize({ width, height });
    const retrato = height > width;
    await expect.poll(() => page.evaluate(() => window.PE.VIEW.W === 180)).toBe(retrato);
    // espera a ampliação nova: entre duas telas deitadas a largura do jogo não basta para saber
    await expect.poll(() => page.evaluate(([w, h]) => { const { W, H, U } = window.PE.VIEW, u = Math.min(w / W, h / H); return innerWidth === w && innerHeight === h && U <= u + 0.01 && U > u * 0.85; }, [width, height])).toBe(true);
  };
  // retângulo real de um botão, em pixels do jogo
  const real = (page, id) => page.evaluate((id) => {
    const r = document.getElementById(id).getBoundingClientRect(), c = document.getElementById('c').getBoundingClientRect(), U = window.PE.VIEW.U;
    return { x0: (r.left - c.left) / U, y0: (r.top - c.top) / U, x1: (r.right - c.left) / U, y1: (r.bottom - c.top) / U };
  }, id);

  async function conferir(page, ids, onde) {
    const { W, H, U } = await page.evaluate(() => ({ ...window.PE.VIEW }));
    const modelo = botoes(W, H, U), folga = 3 / U;
    for (const id of ids) {
      await expect(page.locator(`#${id}`), `${id} ${onde}`).toBeVisible();
      const m = modelo.find((b) => b.id === id), r = await real(page, id);
      if (id === 'banner') {      // o modelo reserva o maior banner: o de verdade cabe dentro dele
        expect(r.x0, onde).toBeGreaterThanOrEqual(m.x0 - folga);
        expect(r.x1, onde).toBeLessThanOrEqual(m.x1 + folga);
        expect(r.y1, onde).toBeLessThanOrEqual(m.y1 + folga);
      } else for (const k of ['x0', 'y0', 'x1', 'y1']) expect(Math.abs(r[k] - m[k]) * U, `${id}.${k} ${onde}`).toBeLessThanOrEqual(3);
    }
  }

  test('os botões de verdade batem com o modelo de bordas.js nas três telas', async ({ page }) => {
    await antigo(page);
    await page.goto('/');
    await contraORobo(page);
    for (const [w, h] of TELAS) {
      await tamanho(page, w, h);
      await conferir(page, ['bHome', 'bSnd', 'banner', 'bOuvir', 'bPulo', 'bDisf'], `escondendo ${w}x${h}`);
    }
    await procurar(page);
    expect(await page.evaluate(() => window.PE.missao('formigas'))).toBe(true);
    for (const [w, h] of TELAS) {
      await tamanho(page, w, h);
      await conferir(page, ['bHome', 'bSnd', 'banner', 'bOuvir', 'bPulo', 'mSair'], `procurando ${w}x${h}`);
    }
  });

  test('os esconderijos das bordas do mapa não ficam presos atrás de botão', async ({ page }) => {
    test.setTimeout(120000);
    await antigo(page);
    await page.goto('/');
    await contraORobo(page);
    await page.evaluate(() => { window.PE.S.missions = false; });      // sem o Besouro no meio da medida
    await procurar(page);
    for (const [w, h] of TELAS) {
      await tamanho(page, w, h);
      const bordas = await page.evaluate(() => {
        const l = window.PE.G.world.areas[0].spots, por = (f) => [...l].sort((a, b) => f(a) - f(b))[0];
        return [(s) => s.x, (s) => -s.x, (s) => s.y, (s) => -s.y, (s) => -s.x - s.y, (s) => s.x - s.y]
          .map(por).map((s) => ({ i: s.i, x: s.x, y: s.y, w: s.w, h: s.h }));
      });
      for (const s of bordas) {
        await page.evaluate(([x, y]) => { Object.assign(window.PE.G.seeker, { area: 0, x, y, tx: null, goal: null }); }, [s.x, s.y]);
        // fração do esconderijo na tela e fora de todo botão visível
        const livre = () => page.evaluate((s) => {
          const { G } = window.PE, c = document.getElementById('c').getBoundingClientRect(), U = window.PE.VIEW.U;
          const cobre = [...document.querySelectorAll('#ui button, #banner')].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect());
          let n = 0, soltos = 0;
          for (let y = s.y - s.h + 1; y < s.y; y += 2) for (let x = s.x - s.w / 2 + 1; x < s.x + s.w / 2; x += 2) {
            const px = c.left + (x - Math.round(G.cam.x)) * U, py = c.top + (y - Math.round(G.cam.y)) * U;
            n++;
            if (px >= c.left && px <= c.right && py >= c.top && py <= c.bottom && !cobre.some((r) => px >= r.left && px <= r.right && py >= r.top && py <= r.bottom)) soltos++;
          }
          return soltos / n;
        }, s);
        await expect.poll(livre, `esconderijo ${s.i} em ${w}x${h}`).toBeGreaterThanOrEqual(.6);
      }
    }
  });
});
