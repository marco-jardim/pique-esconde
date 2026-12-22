import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roteiro, desvio, duracao, GAGS, LIMITE, CORTE, ALVO_MIN, ALVO_MAX } from '../../src/robo.js';
import { makeWorld } from '../../src/world.js';
import { T } from '../../src/sprites/spots.js';
import { BIO } from '../../src/biomes.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { CONTENT } from '../../src/content.js';
import { POSES, PROPS, ICONES, icone } from '../../src/sprites/robot.js';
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
function partida(seed) {
  const biome = biomes[seed % biomes.length], fase = 1 + (seed % 8);
  const world = makeWorld({ seed, biome, night: false, fase }, { sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
  const spots = world.areas.flatMap((a) => a.spots).sort((a, b) => a.i - b.i);
  const hid = (mulberry(seed * 7 + 1)() * spots.length) | 0;
  return { world, spots, hid, ...roteiro({ world, hid, seed }) };
}
const partidas = Array.from({ length: 500 }, (_, seed) => partida(seed));

test('500 sementes: antes do final há pelo menos 4 erros e de 2 a 3 passadas de suspense', () => {
  partidas.forEach((p, seed) => {
    const fim = p.batidas.at(-1), antes = p.batidas.slice(0, -1);
    assert.equal(fim.tipo, p.acha ? 'achar' : 'desistir', `semente ${seed}`);
    assert.equal(fim.id, p.hid);
    assert.ok(!antes.some((b) => b.tipo === 'achar' || b.tipo === 'desistir'));
    const erros = new Set(antes.filter((b) => b.tipo === 'checar').map((b) => b.id));
    assert.ok(erros.size >= 4 && !erros.has(p.hid), `semente ${seed}: ${erros.size} erros`);
    const passadas = antes.filter((b) => b.tipo === 'passar');
    assert.ok(passadas.length >= 2 && passadas.length <= 3, `semente ${seed}: ${passadas.length} passadas`);
    assert.ok(passadas.every((b) => b.id === p.hid));
  });
});

test('500 sementes: acha em cerca de 35% das partidas', () => {
  const taxa = partidas.filter((p) => p.acha).length / partidas.length;
  assert.ok(taxa >= 0.28 && taxa <= 0.42, `taxa ${taxa}`);
});

test('500 sementes: a duração estimada fica entre 45 e 75 s, abaixo do corte', () => {
  partidas.forEach((p, seed) => {
    assert.equal(p.duracao, duracao(p.world, p.batidas));
    assert.ok(p.duracao >= ALVO_MIN && p.duracao <= ALVO_MAX, `semente ${seed}: ${p.duracao.toFixed(1)} s`);
  });
  assert.ok(ALVO_MAX < CORTE && CORTE < LIMITE);
});

test('as trapalhadas são pelo menos 10, não repetem na partida e todas aparecem', () => {
  assert.ok(Object.keys(GAGS).length >= 10);
  const vistas = new Set();
  for (const p of partidas) {
    const gags = p.batidas.filter((b) => b.tipo === 'gag');
    assert.ok(gags.length >= 3);
    assert.equal(new Set(gags.map((b) => b.gag)).size, gags.length);
    for (const b of gags) {
      vistas.add(b.gag);
      assert.ok(GAGS[b.gag] > 0);
      if (b.id !== undefined) assert.notEqual(b.id, p.hid);
    }
  }
  assert.equal(vistas.size, Object.keys(GAGS).length);
});

test('a mesma semente dá o mesmo roteiro, e o resultado pode ser forçado', () => {
  const { world, hid } = partidas[11];
  assert.deepEqual(roteiro({ world, hid, seed: 3 }), roteiro({ world, hid, seed: 3 }));
  assert.equal(roteiro({ world, hid, seed: 3, acha: true }).batidas.at(-1).tipo, 'achar');
  assert.equal(roteiro({ world, hid, seed: 3, acha: false }).batidas.at(-1).tipo, 'desistir');
});

test('a risadinha nunca manda o robô para o esconderijo certo', () => {
  partidas.forEach((p, seed) => {
    const r = mulberry(seed);
    const spots = p.spots.map((s) => ({ ...s, checked: s.i !== p.hid && r() < 0.6 }));
    for (let k = 0; k < 6; k++) assert.notEqual(desvio(spots, p.hid, spots[(r() * spots.length) | 0], r), p.hid);
  });
  const todos = partidas[0].spots.map((s) => ({ ...s, checked: s.i !== partidas[0].hid }));
  assert.notEqual(desvio(todos, partidas[0].hid, { area: 0 }, () => 0.99), partidas[0].hid);
});

test('poses, objetos e ícones do robô geram bitmaps válidos', () => {
  const todos = [...Object.entries(POSES), ...Object.entries(PROPS), ...ICONES.map((n) => [n, () => icone(n)])];
  for (const [nome, f] of todos) {
    const b = f();
    assert.ok(b.w > 0 && b.w <= 32 && b.h > 0 && b.h <= 28, `${nome}: ${b.w}x${b.h}`);
    assert.ok(b.d.some(Boolean), `${nome}: vazio`);
    for (const c of b.d) if (c) assert.match(c, /^#[0-9a-f]{6}$/i, nome);
  }
});
