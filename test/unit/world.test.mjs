import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, pathTo, camera, bounds, inDoor, footprint, doorZone, overlap } from '../../src/world.js';
import { roteiro } from '../../src/robo.js';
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
function world(seed, fase = 1) {
  const biome = biomes[seed % biomes.length];
  return makeWorld({ seed, biome, night: false, fase }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
}

test('a mesma semente gera o mesmo mundo', () => {
  for (const fase of [1, 4, 9]) assert.deepEqual(world(1234, fase), world(1234, fase));
  assert.notDeepEqual(world(1, 3), world(6, 3));
});

test('tamanho, casas e esconderijos crescem com a fase até o teto', () => {
  const first = world(7, 1);
  assert.equal(first.areas[0].w, 480);
  assert.equal(first.areas[0].houses.length, 1);
  assert.equal(first.areas.length, 2);
  assert.equal(first.areas[0].spots.length, 12);
  for (const fase of [6, 12]) {
    const w = world(7, fase).areas[0];
    assert.equal(w.w, 960);
    assert.equal(w.h, 450);
    assert.equal(w.houses.length, 3);
    assert.equal(w.spots.length, 27);
  }
});

test('200 sementes: sem sobreposição, sem porta tapada, tudo alcançável e com volta', () => {
  let doubles = 0;
  for (let seed = 0; seed < 200; seed++) {
    const fase = 1 + (seed % 8);
    const w = world(seed, fase);
    const spots = w.areas.flatMap((a) => a.spots).sort((a, b) => a.i - b.i);
    spots.forEach((s, i) => assert.equal(s.i, i));
    for (const house of w.areas[0].houses) if (house.rooms.length === 2) doubles++;
    for (const a of w.areas) {
      const tag = `semente ${seed}, área ${a.id}`;
      if (a.kind === 'dentro') assert.ok(a.spots.length >= 3 && a.spots.length <= 5, `${tag}: ${a.spots.length} móveis`);
      const solid = [...a.spots, ...(a.houses || [])];
      solid.forEach((s, i) => {
        for (const o of solid.slice(i + 1)) assert.ok(!overlap(footprint(s), footprint(o)), `${tag}: sobreposição`);
        const f = footprint(s);
        assert.ok(f.x0 >= 0 && f.x1 <= a.w && f.y0 >= 0 && f.y1 <= a.h, `${tag}: fora do mapa`);
        for (const d of a.doors) if (s.door !== d) assert.ok(!overlap(f, doorZone(d)), `${tag}: porta tapada`);
      });
      const there = pathTo(w, 0, a.id);
      const back = pathTo(w, a.id, 0);
      assert.ok(there && back, `${tag}: sem caminho`);
      if (a.id) assert.equal(there.at(-1).to, a.id);
      for (const d of a.doors) {
        const dest = w.areas[d.to];
        const b = bounds(dest);
        assert.ok(dest.doors.some((o) => o.to === a.id), `${tag}: porta sem volta`);
        assert.ok(d.tx >= b.x0 && d.tx <= b.x1 && d.ty >= b.y0 && d.ty <= b.y1, `${tag}: chegada fora`);
        assert.ok(!dest.doors.some((o) => inDoor(o, d.tx, d.ty)), `${tag}: chegada dispara porta`);
      }
    }
  }
  assert.ok(doubles > 0, 'às vezes há casas com dois cômodos');
});

test('a câmera nunca passa da borda e centraliza o que é menor que a tela', () => {
  const r = mulberry(5);
  const cam = { x: 0, y: 0 };
  const area = { w: 480, h: 352 };
  for (let i = 0; i < 500; i++) {
    const target = { x: r() * 700 - 100, y: r() * 600 - 100 };
    camera(cam, target, area, 320, 180, i % 3 ? r() * 0.1 : undefined);
    assert.ok(cam.x >= 0 && cam.x <= 160 && cam.y >= 0 && cam.y <= 172);
  }
  camera(cam, { x: 0, y: 0 }, { w: 240, h: 170 }, 320, 180, 0.016);
  assert.deepEqual(cam, { x: -40, y: -5 });
});

test('o roteiro do robô não repete palpite e desiste na maioria das partidas', () => {
  const w = world(20, 3);
  let gaveUp = 0;
  for (let seed = 0; seed < 2000; seed++) {
    const { acha, batidas } = roteiro({ world: w, hid: 7, seed });
    const guesses = batidas.filter((b) => b.tipo === 'checar').map((b) => b.id);
    assert.equal(new Set(guesses).size, guesses.length);
    assert.ok(guesses.length >= 4 && !guesses.includes(7));
    assert.deepEqual(batidas.at(-1), { tipo: acha ? 'achar' : 'desistir', id: 7 });
    if (!acha) gaveUp++;
  }
  assert.ok(gaveUp > 1150 && gaveUp < 1450, `desistiu ${gaveUp}`);
});
