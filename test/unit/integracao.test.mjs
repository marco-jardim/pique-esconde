import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, overlap } from '../../src/world.js';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { BIO } from '../../src/biomes.js';
import { CONTENT } from '../../src/content.js';
import { placeSurprises, ocupa } from '../../src/surprises.js';
import { makeFruits, fruitBox } from '../../src/fruits.js';

const sizes = new Map();
const sizeOf = (t) => {
  if (!sizes.has(t)) {
    const b = (T[t] || FURN[t] || HOUSES[t])();
    sizes.set(t, { w: b.w, h: b.h });
  }
  return sizes.get(t);
};

test('fruta nunca nasce atrás de uma surpresa, em 200 mundos', () => {
  const biomes = Object.keys(BIO);
  for (let seed = 0; seed < 200; seed++) {
    const biome = biomes[seed % biomes.length];
    const w = makeWorld({ seed, biome, night: false, fase: 1 + (seed % 8) }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
    const zonas = placeSurprises(w).map(ocupa);
    const { items } = makeFruits(w, seed, zonas);
    assert.ok(items.length >= 2, `semente ${seed}: ${items.length} frutas`);
    for (const f of items) assert.ok(!zonas.some((z) => overlap(fruitBox(f), z)), `semente ${seed}`);
  }
});
