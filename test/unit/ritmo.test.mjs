import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../src/ritmo.js';
import { alcancavel, botoes, margens, placar, tamanhos } from '../../src/bordas.js';
import { makeWorld } from '../../src/world.js';
import { placeSurprises, ocupa } from '../../src/surprises.js';
import { makeFruits, fruitBox } from '../../src/fruits.js';
import * as M from '../../src/missions.js';
import { T } from '../../src/sprites/spots.js';
import { BIO } from '../../src/biomes.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { CONTENT } from '../../src/content.js';
import { mulberry } from '../../src/util.js';

const sizes = new Map();
function sizeOf(type) {
  if (!sizes.has(type)) {
    const b = (T[type] || FURN[type] || HOUSES[type])();
    sizes.set(type, { w: b.w, h: b.h });
  }
  return sizes.get(type);
}
const biomes = Object.keys(BIO);
function world(seed, fase = 1, extra = {}) {
  const biome = biomes[seed % biomes.length];
  return makeWorld({ seed, biome, night: false, fase }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome], ...extra });
}

test('aparelho novo começa sem nada e ganha uma novidade por partida, na ordem', () => {
  assert.deepEqual(R.NOVIDADES, ['gracas', 'frutas', 'surpresas', 'disfarce', 'missoes', 'noite', 'grandes']);
  const r = R.carregar(undefined, false);
  for (let n = 0; n <= 9; n++) {
    assert.deepEqual(R.NOVIDADES.filter((id) => R.ligado(r, id)), R.NOVIDADES.slice(0, n), `${n} partidas`);
    R.terminar(r, ['2p', 'cpu', 'turma', 'lab', 'plat'][n % 5]);      // qualquer modo conta
  }
});

test('a estreia espera a tela em que a novidade cabe, e acontece uma vez só', () => {
  const r = R.novo();
  r.partidas = 2;
  assert.equal(R.pendente(r, (id) => id === 'frutas'), 'frutas');
  assert.equal(R.pendente(r, () => true), 'gracas');
  R.viu(r, 'gracas');
  R.viu(r, 'gracas');
  assert.deepEqual(r.vistas, ['gracas']);
  assert.equal(R.pendente(r, (id) => id === 'surpresas'), null, 'ainda não ligada');
});

test('quem já joga começa com tudo apresentado e dificuldade média', () => {
  const r = R.carregar(undefined, true);
  assert.ok(R.NOVIDADES.every((id) => R.ligado(r, id)));
  assert.equal(r.grau, R.MEDIO);
  assert.equal(R.pendente(r, () => true), null);
  assert.deepEqual(R.ajuste(r), { ...R.GRAUS[R.MEDIO], faseMax: 99 });
  assert.equal(R.carregar(R.novo(), true).partidas, 0, 'perfil salvo vale mais que a existência de dados');
});

test('perfil salvo estragado é consertado', () => {
  const r = R.carregar({ partidas: -3, grau: 99, ult: 'x', vistas: ['noite', 'nada'] }, true);
  assert.deepEqual(r, { tudo: false, partidas: 0, grau: 4, ult: [], gosto: {}, vistas: ['noite'] });
});

const amostra = (r) => ({ s: r() * 200 | 0, q: r(), a: r() * 6 | 0, d: r() < .2 ? 1 : 0 });

test('a dificuldade muda no máximo um degrau por partida, em 500 históricos', () => {
  const mudou = new Set();
  for (let seed = 0; seed < 500; seed++) {
    const r = mulberry(seed), p = R.novo(), bom = r();
    for (let i = 0; i < 30; i++) {
      const antes = p.grau;
      R.terminar(p, 'cpu', r() < bom ? { s: 10, q: .1, a: 0, d: 0 } : amostra(r));
      assert.ok(Math.abs(p.grau - antes) <= 1);
      assert.ok(p.grau >= 0 && p.grau < R.GRAUS.length);
      assert.ok(p.ult.length <= R.JANELA);
      mudou.add(p.grau);
    }
  }
  assert.equal(mudou.size, R.GRAUS.length, 'todos os degraus são alcançados');
});

test('ir bem sobe e desistir desce; a partida sem amostra não mexe', () => {
  const p = R.novo();
  R.terminar(p, 'cpu', { s: 10, q: .1, a: 0, d: 0 });
  assert.equal(p.grau, 1, 'uma partida só não basta');
  R.terminar(p, 'cpu', { s: 10, q: .1, a: 0, d: 0 });
  assert.equal(p.grau, 2);
  R.terminar(p, 'lab');
  assert.equal(p.grau, 2);
  for (let i = 0; i < 4; i++) R.desempenho(p, { s: 150, q: .9, a: 5, d: 1 });
  assert.ok(p.grau < 2);
});

test('os pesos do gosto ficam entre 0,4 e 2,5 em 500 históricos, e nada zera', () => {
  const ids = [...M.ATIVAS, 'lab', 'plat'];
  for (let seed = 0; seed < 500; seed++) {
    const r = mulberry(seed), p = R.novo(), vies = r();
    for (let i = 0; i < 80; i++) R.marcar(p, ids[r() * ids.length | 0], r() < vies ? 't' : 'iar'[r() * 3 | 0], r() < .5);
    for (const id of ids) {
      const v = R.peso(p, id);
      assert.ok(v >= .4 && v <= 2.5, `${id}: ${v}`);
    }
  }
});

test('abandonar cedo pesa mais que abandonar tarde, que pesa mais que recusar', () => {
  const com = (ev, cedo) => { const p = R.novo(); R.marcar(p, 'tatu', ev, cedo); return R.peso(p, 'tatu'); };
  assert.ok(com('a', true) < com('a', false));
  assert.ok(com('a', false) < com('r'));
  assert.ok(com('r') < 1);
  assert.ok(com('t') > 1);
});

test('o gosto pesa no sorteio das missões sem tirar nenhuma', () => {
  const r = mulberry(7), conta = {};
  for (let i = 0; i < 4000; i++) {
    const id = M.escolher({ figurinhas: M.ATIVAS, r, gosto: (k) => (k === 'tatu' ? 2.5 : k === 'cristais' ? .4 : 1) });
    conta[id] = (conta[id] || 0) + 1;
  }
  assert.equal(Object.keys(conta).length, M.ATIVAS.length);
  assert.ok(conta.tatu > conta.formigas && conta.formigas > conta.cristais);
});

test('a mesma semente com o mesmo ajuste dá o mesmo mapa; o degrau médio é o mapa de sempre', () => {
  for (let grau = 0; grau < R.GRAUS.length; grau++) {
    const aj = R.ajuste({ ...R.antigo(), grau });
    for (const fase of [1, 3, 7]) assert.deepEqual(world(321, fase, { ajuste: aj }), world(321, fase, { ajuste: aj }));
  }
  for (let fase = 1; fase <= 8; fase++) assert.deepEqual(world(55 + fase, fase, { ajuste: R.ajuste(R.antigo()) }), world(55 + fase, fase));
});

test('aparelho novo tem mapa pequeno e uma casa; os degraus só crescem', () => {
  for (let seed = 0; seed < 40; seed++) {
    const w = world(seed, 6, { ajuste: R.ajuste(R.novo()) }), comum = world(seed, 1);
    assert.equal(w.areas[0].houses.length, 1);
    assert.ok(w.areas[0].w <= comum.areas[0].w && w.areas[0].h <= comum.areas[0].h);
  }
  for (const k of ['tamanho', 'esconderijos', 'casas', 'dica'])
    for (let i = 1; i < R.GRAUS.length; i++) assert.ok(R.GRAUS[i][k] >= R.GRAUS[i - 1][k], k);
});

test('estreia da noite e do mapa grande aparecem com certeza; com tudo liberado, é o sorteio', () => {
  const p = R.novo(), lv = { seed: 1, fase: 1, night: false };
  assert.equal(R.dosar(p, { ...lv, night: true }).night, false);
  p.partidas = 7;
  const d = R.dosar(p, lv);
  assert.equal(d.night, true);
  assert.equal(d.ajuste.faseMin, 2);
  assert.equal(d.fase, 1, 'o número da fase não muda');
  p.tudo = true;
  const t = R.dosar(p, lv);
  assert.equal(t.night, false);
  assert.equal(t.ajuste.faseMin, undefined);
});

test('o adulto libera tudo de uma vez e volta atrás', () => {
  const p = R.novo();
  p.tudo = true;
  assert.ok(R.NOVIDADES.every((id) => R.ligado(p, id)));
  assert.equal(R.pendente(p, () => true), null);
  p.tudo = false;
  assert.ok(!R.NOVIDADES.some((id) => R.ligado(p, id)));
});

test('recomeçar zera só o que o jogo aprendeu; as opções do adulto ficam', () => {
  const S = { sound: false, hints: false, fruits: false, missions: false, timer: 90, nome: 'ANA', album: ['ovo'], disfarce: true,
    ritmo: R.antigo(), maze: 3, mazeProg: { nivel: 3 }, plat: { nivel: 3 }, turma: 5, nivel: { tatu: {} } };
  R.recomecar(S);
  assert.deepEqual(S, { sound: false, hints: false, fruits: false, missions: false, timer: 90, nome: 'ANA', album: ['ovo'], disfarce: true, ritmo: R.novo() });
});

/* ---------------------------------------------------- nada preso atrás de botão */
// a mesma conta de render.fit
function tela(vw, vh) {
  const land = vw >= vh, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const h = land ? 180 : clamp(Math.round(180 * vh / vw), 260, 340), w = land ? clamp(Math.round(180 * vw / vh), 280, 400) : 180;
  let U = Math.min(vw / w, vh / h);
  const ui = Math.floor(U);
  if (ui >= 2 && ui / U > .88) U = ui;
  return { W: w, H: h, U };
}
const TELAS = [[390, 844], [844, 390], [1280, 720]];
const caixaDe = (o) => ({ x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - o.h, y1: o.y });
const porta = (d) => ({ x0: d.x - 14, x1: d.x + 14, y0: d.y - 20, y1: d.y + 8 });

// tudo o que a criança pode precisar tocar ou alcançar num mundo
function alvos(w, seed) {
  const l = [];
  for (const a of w.areas) {
    for (const s of a.spots) l.push([a, caixaDe(s), s.type]);
    for (const d of a.doors) l.push([a, porta(d), 'porta']);
  }
  const fora = w.areas[0], surpresas = placeSurprises(w);
  for (const s of surpresas) l.push([fora, caixaDe(s), s.id]);
  for (const f of makeFruits(w, seed, surpresas.map(ocupa)).items) l.push([fora, fruitBox(f), 'fruta']);
  const ids = M.ATIVAS.filter((id) => !M.PAINEL.has(id)), id = ids[seed % ids.length];
  const m = M.gerar(id, { seed, world: w, from: w.start, ocupados: surpresas.map(ocupa) });
  if (m) for (const it of M.itensDe(m)) l.push([fora, M.caixa(it.tipo, it), it.tipo]);
  return l;
}

test('200 mundos nos três tamanhos: todo alvo tem uma posição em que 60% dele fica livre', () => {
  const mundos = Array.from({ length: 200 }, (_, seed) => {
    const grau = seed % R.GRAUS.length, w = world(seed, 1 + (seed % 8), { ajuste: R.ajuste({ ...R.antigo(), grau }) });
    return { seed, alvos: alvos(w, seed) };
  });
  for (const [vw, vh] of TELAS) {
    const { W, H, U } = tela(vw, vh);
    for (const turma of [false, true]) {
      const op = { W, H, U, turma, margem: margens(W, H, U, turma) };
      const presos = [];
      for (const { seed, alvos: l } of mundos)
        for (const [area, alvo, nome] of l) if (!alcancavel(area, alvo, op)) presos.push(`semente ${seed}: ${nome} na área ${area.id} ${JSON.stringify(alvo)}`);
      assert.deepEqual(presos.slice(0, 5), [], `${vw}x${vh}${turma ? ' turma' : ''}: ${presos.length} presos`);
    }
  }
});

test('sem a margem há alvo preso: o teste acima enxerga os botões', () => {
  const { W, H, U } = tela(844, 390), area = { kind: 'fora', w: 640, h: 360 };
  const canto = { x0: area.w - 20, x1: area.w, y0: area.h - 20, y1: area.h };
  assert.equal(alcancavel(area, canto, { W, H, U, margem: null }), false);
  assert.equal(alcancavel(area, canto, { W, H, U, margem: margens(W, H, U) }), true);
});

test('os botões do modelo não se cobrem nos três tamanhos', () => {
  for (const [vw, vh] of TELAS) {
    const { W, H, U } = tela(vw, vh), l = botoes(W, H, U).filter((b) => b.id.startsWith('b') || b.id === 'mSair');
    for (const a of l) for (const b of l) {
      if (a === b) continue;
      assert.ok(!(a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0), `${a.id} x ${b.id} em ${vw}x${vh}`);
    }
  }
});

test('placar: cada parte cabe na tela, sem cobrir banner, botões do alto nem as outras', () => {
  const telas = [[384, 200, 5], [320, 180, 4], [390, 180, 390 / 180], [280, 180, 3.66], [412, 198, 7], [180, 340, 2.16], [180, 288, 4.4]];
  for (const toque of [false, true]) for (const [W, H, U] of telas)
    for (const missao of [false, true]) for (const timer of [false, true]) for (const turma of [0, 3, 6]) for (const frutas of [0, 31, 73]) {
      const p = placar(W, H, U, { toque, missao, timer, turma, frutas }), { alvo, teto } = tamanhos(W * U, H * U, toque);
      const meio = Math.min(missao ? 50 : 18, W / 2), b = Math.min(teto / U, Math.max(alvo / U, toque ? 18 : 12));
      const fixos = [{ x0: W / 2 - meio, x1: W / 2 + meio, y0: 3, y1: 21 }, { x0: 3, x1: 3 + b, y0: 3, y1: 3 + b }, { x0: W - 3 - b, x1: W - 3, y0: 3, y1: 3 + b }], l = [];
      if (p.timer) l.push({ x0: p.timer.x, x1: p.timer.x + p.timer.w, y0: p.timer.y, y1: p.timer.y + 12 });
      if (p.turma) l.push({ x0: p.turma.x, x1: p.turma.x + turma * p.turma.passo + 1, y0: p.turma.y, y1: p.turma.y + 15 });
      if (p.frutas) l.push({ x0: p.frutas.x, x1: p.frutas.x + frutas, y0: p.frutas.y, y1: p.frutas.y + 15 });
      const msg = JSON.stringify({ W, H, toque, missao, timer, turma, frutas, p });
      l.forEach((a, i) => {
        assert.ok(a.x0 >= 0 && a.x1 <= W && a.y1 <= p.h, msg);
        for (const o of [...fixos, ...l.slice(i + 1)]) assert.ok(a.x1 <= o.x0 || o.x1 <= a.x0 || a.y1 <= o.y0 || o.y1 <= a.y0, msg);
      });
      assert.ok(p.h <= (W > H ? 54 : 72), msg);
    }
});

test('os botões acompanham o aparelho: maiores no tablet que no celular, e pequenos sem toque', () => {
  const alvo = (w, h, t) => tamanhos(w, h, t).alvo;
  assert.ok(alvo(390, 844, true) >= 48);
  assert.ok(alvo(390, 844, true) < alvo(600, 960, true) && alvo(600, 960, true) < alvo(800, 1280, true));
  for (const [w, h] of [[390, 844], [800, 1280], [1920, 1000]]) {
    assert.equal(alvo(w, h, true), alvo(h, w, true));
    assert.ok(alvo(w, h, false) < alvo(w, h, true));
  }
});
