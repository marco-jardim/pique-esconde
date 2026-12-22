import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDS, placeSurprises, obstaculos, ocupa, cabe, anchorX } from '../../src/surprises.js';
import { makeWorld, bounds, overlap } from '../../src/world.js';
import { SURPRISES } from '../../src/sprites/surprises.js';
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
function world(seed, fase = 1 + (seed % 8), biome = biomes[seed % biomes.length]) {
  return makeWorld({ seed, biome, night: false, fase }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
}
const ids = (itens) => [...new Set(itens.map((s) => s.id))];

test('a mesma semente e o mesmo álbum dão as mesmas surpresas', () => {
  for (const seed of [3, 77, 1234]) assert.deepEqual(placeSurprises(world(seed), ['cano']), placeSurprises(world(seed), ['cano']));
});

test('200 mundos: 1 ou 2 surpresas, no bioma certo, sem tapar nada', () => {
  for (let seed = 0; seed < 200; seed++) {
    const w = world(seed);
    const itens = placeSurprises(w, seed % 2 ? IDS : []);
    const tag = `semente ${seed}`;
    assert.ok(ids(itens).length >= 1 && ids(itens).length <= 2, `${tag}: ${ids(itens)}`);
    const taken = obstaculos(w);
    const b = bounds(w.areas[0]);
    itens.forEach((s, i) => {
      assert.ok(cabe(s.id, w.biome), `${tag}: ${s.id} em ${w.biome}`);
      assert.equal(s.area, 0);
      const f = ocupa(s);
      assert.ok(f.x0 >= 0 && f.x1 <= w.areas[0].w && f.y0 >= 0 && f.y1 <= w.areas[0].h, `${tag}: ${s.id} fora do mapa`);
      assert.ok(s.x >= b.x0 && s.x <= b.x1 && s.y + 6 >= b.y0 && s.y + 6 <= b.y1, `${tag}: ${s.id} inalcançável`);
      for (const t of taken) assert.ok(!overlap(f, t), `${tag}: ${s.id} tapa algo`);
      for (const o of itens.slice(i + 1)) assert.ok(!overlap(f, ocupa(o)), `${tag}: surpresas sobrepostas`);
    });
  }
});

test('o bioma de cada surpresa é respeitado', () => {
  for (const biome of biomes) {
    for (let seed = 0; seed < 40; seed++) {
      for (const s of placeSurprises(world(seed, 4, biome))) {
        const allowed = SURPRISES[s.id].bioma;
        assert.ok(!allowed || allowed.includes(biome), `${s.id} em ${biome}`);
      }
    }
  }
});

test('as que faltam no álbum vêm primeiro', () => {
  for (const id of IDS) {
    const biome = SURPRISES[id].bioma?.[0] ?? 'fazenda';
    for (let seed = 0; seed < 30; seed++) {
      const itens = placeSurprises(world(seed, 6, biome), IDS.filter((o) => o !== id));
      assert.ok(ids(itens).includes(id), `${id}, semente ${seed}`);
    }
  }
});

test('o álbum fica completo em poucas fases', () => {
  const found = new Set();
  let fase = 0;
  while (found.size < IDS.length && fase < 14) {
    for (const s of placeSurprises(world(500 + fase, 1 + fase, biomes[fase % biomes.length]), [...found])) found.add(s.id);
    fase++;
  }
  assert.equal(found.size, IDS.length);
});

test('qualquer surpresa cabe até no menor mapa', () => {
  for (const biome of biomes) {
    for (let seed = 0; seed < 100; seed++) {
      const w = world(seed, 1, biome);
      for (const id of IDS) assert.ok(placeSurprises(w, [], id).length, `${id} em ${biome}, semente ${seed}`);
    }
  }
});

test('há sempre dois canos, ligados um ao outro', () => {
  for (let seed = 0; seed < 100; seed++) {
    const itens = placeSurprises(world(seed), [], 'cano');
    assert.equal(itens.length, 2);
    itens.forEach((s, i) => {
      assert.equal(s.id, 'cano');
      assert.notEqual(s.par, i);
      assert.equal(itens[s.par].par, i);
    });
    assert.ok(Math.hypot(itens[0].x - itens[1].x, itens[0].y - itens[1].y) > 40, `semente ${seed}: canos colados`);
  }
});

test('o herói é ancorado pelo corpo em todos os quadros', () => {
  const x = anchorX('heroi', 'pose');
  for (const [estado, frames] of Object.entries(SURPRISES.heroi.frames)) {
    frames.forEach((_, i) => assert.equal(anchorX('heroi', estado, i), x, estado));
  }
});
