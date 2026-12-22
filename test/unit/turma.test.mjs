import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, bounds } from '../../src/world.js';
import * as T from '../../src/turma.js';
import { T as TILES } from '../../src/sprites/spots.js';
import { BIO } from '../../src/biomes.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { CONTENT } from '../../src/content.js';
import { ANIMALS } from '../../src/sprites/chars.js';

const SEMENTES = 500;
const sizes = new Map();
function sizeOf(type) {
  if (!sizes.has(type)) {
    const b = (TILES[type] || FURN[type] || HOUSES[type])();
    sizes.set(type, { w: b.w, h: b.h });
  }
  return sizes.get(type);
}
const biomes = Object.keys(BIO);
function world(seed, fase, maior) {
  const biome = biomes[seed % biomes.length];
  return makeWorld({ seed, biome, night: false, fase }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome], maior });
}
const tamanho = (seed) => T.MIN + (seed % (T.MAX - T.MIN + 1));
const partidas = Array.from({ length: SEMENTES }, (_, k) => {
  const seed = 1000 + k * 7, n = tamanho(k), w = world(seed, T.faseDaTurma(n), T.MAIOR);
  const onde = T.esconderijos(w, n, seed), spots = w.areas.flatMap((a) => a.spots);
  return { seed, n, w, onde, escolhidos: onde.map((i) => spots.find((s) => s.i === i)), plano: T.abertura(w, onde, seed) };
});
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('quem se esconde: a quantidade pedida, sem repetir e sem o do jogador', () => {
  for (const { seed, n } of partidas) {
    const meu = ANIMALS[seed % ANIMALS.length], l = T.sorteados(ANIMALS, meu, n, seed);
    assert.equal(l.length, n);
    assert.equal(new Set(l).size, n);
    assert.ok(!l.includes(meu));
  }
});

test('um por esconderijo, bem separados, com 1 ou 2 dentro de casa', () => {
  for (const { seed, n, w, onde, escolhidos } of partidas) {
    assert.equal(onde.length, n, `semente ${seed}`);
    assert.equal(new Set(onde).size, n);
    const dentro = escolhidos.filter((s) => s.area !== 0).length;
    if (w.areas.some((a) => a.id !== 0 && a.spots.length)) assert.ok(dentro >= 1 && dentro <= 2, `semente ${seed}: ${dentro} dentro`);
    for (const [i, a] of escolhidos.entries()) {
      for (const b of escolhidos.slice(i + 1)) {
        if (a.area !== b.area) continue;
        assert.ok(dist(a, b) >= (a.area ? T.DIST_DENTRO : T.DIST_FORA), `semente ${seed}: ${dist(a, b)}`);
      }
    }
  }
});

test('a mesma semente dá a mesma turma, os mesmos esconderijos e a mesma abertura', () => {
  for (const { seed, n, w, onde, plano } of partidas.slice(0, 50)) {
    assert.deepEqual(T.sorteados(ANIMALS, 'gato', n, seed), T.sorteados(ANIMALS, 'gato', n, seed));
    assert.deepEqual(T.esconderijos(w, n, seed), onde);
    assert.deepEqual(T.abertura(w, onde, seed), plano);
  }
});

test('o mapa comum não muda e o da turma é maior', () => {
  for (const seed of [3, 77, 1234]) {
    for (const fase of [1, 2, 4]) {
      assert.deepEqual(world(seed, fase), world(seed, fase, 1));
      const comum = world(seed, fase).areas[0], grande = world(seed, fase, T.MAIOR).areas[0];
      assert.ok(grande.w > comum.w && grande.h > comum.h);
      assert.ok(grande.spots.length > comum.spots.length);
    }
  }
});

test('a abertura some longe de qualquer esconderijo ocupado, dentro do mapa', () => {
  for (const { seed, w, escolhidos, plano } of partidas) {
    const marcas = escolhidos.map((s) => T.deFora(w, s)), b = bounds(w.areas[0]);
    for (const p of plano) {
      for (const m of marcas) assert.ok(dist(p.some, m) >= T.LONGE, `semente ${seed}: ${dist(p.some, m)}`);
      assert.ok(p.some.x >= b.x0 && p.some.x <= b.x1 && p.some.y >= b.y0 && p.some.y <= b.y1);
      assert.ok(p.sai + p.dura < T.FIM);
    }
  }
});

test('a direção da corrida não tem relação com o esconderijo', () => {
  let cos = 0, sen = 0, total = 0;
  for (const { w, escolhidos, plano } of partidas) {
    plano.forEach((p, i) => {
      const m = T.deFora(w, escolhidos[i]), d = p.ang - Math.atan2(m.y - p.de.y, m.x - p.de.x);
      cos += Math.cos(d); sen += Math.sin(d); total++;
    });
  }
  assert.ok(Math.abs(cos / total) < 0.1, `cosseno médio ${cos / total}`);
  assert.ok(Math.abs(sen / total) < 0.1, `seno médio ${sen / total}`);
});

test('a turma cresce a cada partida e encolhe depois de muita ajuda, de 3 a 6', () => {
  assert.equal(T.quantos(undefined), 3);
  assert.equal(T.quantos(99), 6);
  assert.equal(T.proxima(3, false), 4);
  assert.equal(T.proxima(6, false), 6);
  assert.equal(T.proxima(5, true), 4);
  assert.equal(T.proxima(3, true), 3);
  assert.equal(T.muitaAjuda(0, false, 3), false);
  assert.equal(T.muitaAjuda(5, false, 3), false);
  assert.equal(T.muitaAjuda(6, false, 3), true);
  assert.equal(T.muitaAjuda(0, true, 3), true);
});

test('o da vez é o mais perto e o rumo é verdadeiro, mesmo dentro de casa', () => {
  const { w } = partidas[0], casa = w.areas[0].houses[0], quarto = w.areas[casa.door.to];
  const de = { area: 0, x: w.start.x, y: w.start.y };
  const perto = { i: 1, area: 0, x: de.x + 30, y: de.y }, longe = { i: 2, area: quarto.id, x: 50, y: 80 };
  assert.equal(T.maisPertoDe(w, de, [longe, perto]), perto);
  assert.equal(T.maisPertoDe(w, de, []), null);
  assert.deepEqual(T.rumo(w, de, perto), { dx: 1, dy: 0 });
  const d = T.rumo(w, de, longe), l = dist(casa.door, de) || 1;
  assert.ok(Math.abs(d.dx - (casa.door.x - de.x) / l) < 1e-9 && Math.abs(d.dy - (casa.door.y - de.y) / l) < 1e-9);
});
