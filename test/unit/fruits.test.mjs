import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeFruits, fruitBox, parabens, FRUTAS } from '../../src/fruits.js';
import { makeWorld, footprint, doorZone, overlap, bounds } from '../../src/world.js';
import { FRUIT_ROWS } from '../../src/sprites/fruits.js';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { BIO } from '../../src/biomes.js';
import { CONTENT } from '../../src/content.js';

const sizes = new Map();
function sizeOf(type) {
  if (!sizes.has(type)) {
    const b = (T[type] || FURN[type] || HOUSES[type])();
    sizes.set(type, { w: b.w, h: b.h });
  }
  return sizes.get(type);
}
const biomes = Object.keys(BIO);
function world(seed) {
  const biome = biomes[seed % biomes.length];
  return makeWorld({ seed, biome, fase: 1 + (seed % 8) }, { sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
}

test('em 200 mundos: de 2 a 5 frutas, em lugar livre e sempre iguais para a mesma semente', () => {
  const counts = new Set();
  const kinds = new Set();
  for (let seed = 0; seed < 200; seed++) {
    const w = world(seed);
    const a = w.areas[0];
    const F = makeFruits(w, seed);
    assert.deepEqual(makeFruits(w, seed), F);
    assert.ok(F.items.length >= 2 && F.items.length <= 5, `semente ${seed}: ${F.items.length}`);
    counts.add(F.items.length);
    kinds.add(F.kind);
    const b = bounds(a);
    F.items.forEach((f, i) => {
      const box = fruitBox(f);
      assert.ok(f.x >= b.x0 && f.x <= b.x1 && f.y >= b.y0 && f.y <= b.y1, `semente ${seed}: fora do mapa`);
      for (const s of [...a.spots, ...a.houses]) assert.ok(!overlap(box, footprint(s)), `semente ${seed}: sobre esconderijo`);
      for (const d of a.doors) assert.ok(!overlap(box, doorZone(d)), `semente ${seed}: sobre porta`);
      for (const o of F.items.slice(i + 1)) assert.ok(!overlap(box, fruitBox(o)), `semente ${seed}: empilhadas`);
    });
  }
  assert.deepEqual([...counts].sort(), [2, 3, 4, 5]);
  assert.deepEqual([...kinds].sort(), Object.keys(FRUTAS).sort());
});

test('a frase final concorda em gênero e número', () => {
  assert.equal(parabens('maca', 3), 'Muito bem! Três maçãs!');
  assert.equal(parabens('maca', 2), 'Muito bem! Duas maçãs!');
  assert.equal(parabens('morango', 2), 'Muito bem! Dois morangos!');
  assert.equal(parabens('uva', 1), 'Muito bem! Uma uva!');
  assert.equal(parabens('banana', 5), 'Muito bem! Cinco bananas!');
});

test('todo tipo de fruta tem sprite retangular', () => {
  for (const k of Object.keys(FRUTAS)) assert.equal(new Set(FRUIT_ROWS[k].map((r) => r.length)).size, 1, k);
});
