import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeClue, kindAt, DENTRO } from '../../src/clues.js';
import { makeWorld } from '../../src/world.js';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { TRAITS } from '../../src/sprites/traits.js';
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

test('as pistas vêm em ordem de ajuda e se repetem', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(kindAt), ['lugar', 'cor', 'espiar', 'lugar', 'cor']);
});

test('em 200 mundos nenhuma pista é falsa', () => {
  const biomes = Object.keys(BIO);
  for (let seed = 0; seed < 200; seed++) {
    const biome = biomes[seed % biomes.length];
    const world = makeWorld({ seed, biome, fase: 1 + (seed % 8) }, { sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
    for (const spot of world.areas.flatMap((a) => a.spots)) {
      const tag = `semente ${seed}, ${spot.type}`;
      const fora = world.areas[spot.area].kind === 'fora';
      const lugar = makeClue('lugar', world, spot, TRAITS);
      assert.equal(lugar.icon, fora ? 'arvore' : 'casa', tag);
      assert.equal(lugar.fala, fora ? 'Estou do lado de fora!' : 'Estou dentro de uma casa!', tag);
      const cor = makeClue('cor', world, spot, TRAITS);
      assert.equal(cor.cor, TRAITS[spot.type].cor, tag);
      assert.equal(cor.hex, TRAITS[spot.type].hex, tag);
      assert.equal(cor.fala, `Estou ${DENTRO.has(spot.type) ? 'dentro de' : 'atrás de'} ${TRAITS[spot.type].fala}!`, tag);
    }
  }
});

test('tipo sem cor cadastrada cai na pista de lugar', () => {
  const world = { areas: [{ kind: 'fora' }] };
  assert.equal(makeClue('cor', world, { area: 0, type: 'novo' }, TRAITS).kind, 'lugar');
});
