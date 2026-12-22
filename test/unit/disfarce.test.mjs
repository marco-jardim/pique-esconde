import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../src/disfarce.js';
import { makeWorld } from '../../src/world.js';
import { T } from '../../src/sprites/spots.js';
import { BIO } from '../../src/biomes.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { CONTENT } from '../../src/content.js';
import { DESENHOS } from '../../src/sprites/disfarce.js';

const sizes = new Map();
function sizeOf(type) {
  if (!sizes.has(type)) {
    const b = (T[type] || FURN[type] || HOUSES[type])();
    sizes.set(type, { w: b.w, h: b.h });
  }
  return sizes.get(type);
}
const biomes = Object.keys(BIO);
function mundo(seed) {
  const biome = biomes[seed % biomes.length], fase = 1 + (seed % 8);
  const world = makeWorld({ seed, biome, night: false, fase }, { sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
  return { world, spots: world.areas.flatMap((a) => a.spots) };
}

const DT = 0.05;
const entre = (v, [a, b]) => v >= a && v <= b;

test('500 sementes: o aviso sempre vem antes de olhar, com tempos dentro dos limites', () => {
  for (let seed = 0; seed < 500; seed++) {
    const a = D.mkAtencao(seed);
    assert.equal(a.fase, 'distraido');
    assert.equal(a.dura, D.PRIMEIRA);
    const eventos = [];
    for (let k = 0; k < D.LIMITE_DISF / DT; k++) {
      const antes = a.fase, ev = D.passoAtencao(a, DT);
      if (a.fase === 'olhando' && antes !== 'olhando') assert.equal(antes, 'aviso', `semente ${seed}`);
      if (!ev) continue;
      eventos.push(ev);
      if (ev === 'aviso') assert.equal(a.dura, D.AVISO);
      if (ev === 'olhar') assert.ok(entre(a.dura, D.OLHA), `semente ${seed}: olha ${a.dura}`);
      if (ev === 'distraido') assert.ok(entre(a.dura, D.SOLTO), `semente ${seed}: solto ${a.dura}`);
    }
    assert.ok(eventos.length > 9, `semente ${seed}`);
    eventos.forEach((ev, i) => assert.equal(ev, ['aviso', 'olhar', 'distraido'][i % 3], `semente ${seed}`));
  }
});

test('500 sementes: parada, ela nunca é descoberta', () => {
  for (let seed = 0; seed < 500; seed++) {
    const a = D.mkAtencao(seed), g = D.mkRegras();
    for (let k = 0; k < D.LIMITE_DISF / DT; k++) {
      D.passoAtencao(a, DT);
      assert.equal(D.flagrante(g, a, false), null);
    }
    assert.equal(g.pegadas, 0);
  }
});

test('500 sementes: só a terceira pegada em flagrante descobre, uma por olhada', () => {
  for (let seed = 0; seed < 500; seed++) {
    const a = D.mkAtencao(seed), g = D.mkRegras(), pegos = [], olhadas = new Set();
    for (let k = 0; k < D.LIMITE_DISF / DT; k++) {
      D.passoAtencao(a, DT);
      const p = D.flagrante(g, a, true);
      if (!p) continue;
      assert.equal(a.fase, 'olhando');
      assert.ok(a.t >= D.TOLERANCIA);
      assert.ok(!olhadas.has(a.olhadas));
      olhadas.add(a.olhadas);
      pegos.push(p);
    }
    assert.deepEqual(pegos, ['confundiu', 'confundiu', 'descobriu'], `semente ${seed}`);
  }
});

test('o psiu e os sustos devolvem a folga, sem pular o aviso', () => {
  const a = D.mkAtencao(1);
  a.fase = 'olhando';
  D.distrair(a, D.DUR_PSIU);
  assert.deepEqual([a.fase, a.t, a.dura], ['distraido', 0, D.DUR_PSIU]);
  a.t = a.dura;
  assert.equal(D.passoAtencao(a, DT), 'aviso');
});

test('500 sementes: o roteiro nunca acha, dura de 45 a 75 s e o final cabe no limite', () => {
  for (let seed = 0; seed < 500; seed++) {
    const { world } = mundo(seed);
    const p = D.planoDisfarce({ world, pos: world.start, seed, de: world.start });
    assert.equal(p.acha, false);
    assert.equal(p.batidas.at(-1).tipo, 'desistir');
    assert.ok(!p.batidas.some((b) => b.tipo === 'achar'));
    assert.ok(p.duracao >= 45 && p.duracao <= 75, `semente ${seed}: ${p.duracao}`);
  }
  const soma = (l) => l.reduce((a, b) => a + b, 0);
  const pior = D.CORTE_DISF + D.IDA_MAX + Math.max(soma(D.FIM_DESISTE), soma(D.FIM_DESCOBRE));
  assert.ok(pior <= D.LIMITE_DISF, `pior caso ${pior}`);
  assert.ok(D.LIMITE_DISF <= 85);
});

test('o disfarce copia o objeto ao alcance; casas e objetos largos não servem', () => {
  const spots = [
    { area: 0, type: 'casinha', x: 100, y: 100, w: 36, h: 36 },
    { area: 0, type: 'onibus', x: 300, y: 100, w: 60, h: 38 },
    { area: 0, type: 'barril', x: 500, y: 100, w: 22, h: 28 },
    { area: 0, type: 'caixa', x: 700, y: 100, w: 26, h: 24 },
    { area: 0, type: 'caixa', x: 900, y: 100, w: 26, h: 24 },
  ];
  const em = (x) => D.escolherDisfarce(spots, { area: 0, x, y: 104 });
  assert.equal(em(500), 'barril');
  assert.equal(em(100), 'caixa', 'casinha não serve: vira o pequeno mais comum');
  assert.equal(em(300), 'caixa', 'largo demais');
  assert.equal(em(1500), 'caixa', 'longe de tudo');
});

test('200 mundos: longe de tudo sempre há um objeto pequeno para virar', () => {
  for (let seed = 0; seed < 200; seed++) {
    const { spots } = mundo(seed);
    const tipo = D.escolherDisfarce(spots, { area: 0, x: -999, y: -999 });
    assert.ok(sizeOf(tipo).w <= D.LARGURA_MAX, `semente ${seed}: ${tipo}`);
    assert.ok(tipo !== 'casinha' && tipo !== 'cabana');
  }
});

test('os desenhos do disfarce se montam', () => {
  for (const [nome, fazer] of Object.entries(DESENHOS)) {
    const b = fazer();
    assert.ok(b.w > 0 && b.h > 0 && b.d.some(Boolean), nome);
  }
});
