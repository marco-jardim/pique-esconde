import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRACAS, FAMILIAS, MEXES, JEITOS, PARTES, CURTA, variante } from '../../src/gracas.js';
import { GS } from '../../src/sprites/gracas.js';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';

const TIPOS = [...Object.keys(T), ...Object.keys(FURN)];

test('todo esconderijo e todo móvel tem graça, e nenhum tipo sobra ou se repete', () => {
  for (const tipo of TIPOS) assert.ok(GRACAS[tipo], `sem graça: ${tipo}`);
  const listados = Object.values(FAMILIAS).flatMap((f) => f.tipos);
  assert.equal(listados.length, new Set(listados).size, 'tipo em duas famílias');
  assert.deepEqual([...listados].sort(), [...TIPOS].sort());
});

test('há pelo menos 24 graças diferentes', () => {
  const ids = new Set(Object.values(GRACAS).map((g) => g.id));
  assert.ok(ids.size >= 24, `só ${ids.size}`);
  const cenas = new Set(Object.values(FAMILIAS).map((f) => JSON.stringify([f.mexe, f.bichos, f.parte])));
  assert.equal(cenas.size, ids.size, 'duas famílias com a mesma cena');
});

test('duração entre 0,9 e 1,8 s; a do robô não passa de 0,8 s', () => {
  for (const [tipo, g] of Object.entries(GRACAS)) assert.ok(g.dur >= 0.9 && g.dur <= 1.8, `${tipo}: ${g.dur}`);
  assert.ok(CURTA <= 0.8);
});

test('cada família usa gestos conhecidos, duas variantes e um som curto só dela', () => {
  for (const [id, f] of Object.entries(FAMILIAS)) {
    assert.ok(MEXES.includes(f.mexe), `${id}: mexe ${f.mexe}`);
    assert.ok(f.bichos.length || f.parte, `${id}: nada em cena`);
    for (const [jeito, a, b, n = 1] of f.bichos) {
      assert.ok(JEITOS.includes(jeito), `${id}: jeito ${jeito}`);
      assert.ok(GS[a] && GS[b], `${id}: desenho ${a} ou ${b}`);
      assert.ok(n >= 1 && n <= 6, `${id}: ${n} bichos`);
    }
    if (f.parte) {
      const [tipo, a, b, n] = f.parte;
      assert.ok(PARTES.includes(tipo), `${id}: parte ${tipo}`);
      assert.ok(a.length && b.length, `${id}: sem cores`);
      assert.ok(n > 0 && n <= 30, `${id}: ${n} partículas`);
    }
    const difere = f.bichos.some(([, a, b]) => a !== b) || (f.parte && JSON.stringify(f.parte[1]) !== JSON.stringify(f.parte[2]));
    assert.ok(difere, `${id}: variantes iguais`);
    assert.ok(f.som.length, `${id}: sem som`);
    for (const [freq, quando, dur = 0.1] of f.som) assert.ok(freq >= 40 && quando >= 0 && quando + dur <= 1.8, `${id}: nota ${freq}@${quando}`);
  }
  const sons = Object.values(FAMILIAS).map((f) => JSON.stringify(f.som));
  assert.equal(new Set(sons).size, sons.length, 'sons repetidos');
});

test('os desenhos das graças são válidos, e todos são usados', () => {
  const usados = new Set(Object.values(FAMILIAS).flatMap((f) => f.bichos.flatMap(([, a, b]) => [a, b])));
  assert.deepEqual(Object.keys(GS).filter((n) => !usados.has(n)), []);
  for (const [nome, fazer] of Object.entries(GS)) {
    const b = fazer();
    assert.ok(b.w >= 5 && b.w <= 28 && b.h >= 5 && b.h <= 22, `${nome}: ${b.w}x${b.h}`);
    assert.ok(b.d.some(Boolean), `${nome}: vazio`);
    for (const c of b.d) if (c !== null) assert.match(c, /^#[0-9a-f]{6}$/i, `${nome}: cor ${c}`);
  }
});

test('a variante vem da semente, é determinística e troca a cada repetição', () => {
  const primeiras = new Set();
  for (let i = 0; i < 40; i++) {
    const v = variante(12345, i);
    assert.equal(variante(12345, i), v);
    assert.equal(variante(12345, i, 1), 1 - v);
    assert.equal(variante(12345, i, 2), v);
    primeiras.add(v);
  }
  assert.deepEqual([...primeiras].sort(), [0, 1]);
});
