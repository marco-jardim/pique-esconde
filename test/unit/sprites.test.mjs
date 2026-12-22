import { test } from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { TRAITS } from '../../src/sprites/traits.js';
import { SURPRISES } from '../../src/sprites/surprises.js';
import { MISS } from '../../src/sprites/missions.js';
import { CHARS, ANIMALS, BODY } from '../../src/sprites/chars.js';
import { BIO } from '../../src/biomes.js';

const HEX = /^#[0-9a-f]{6}$/i;

function check(b, name, { minW = 1, maxW = 96, minH = 1, maxH = 80 } = {}) {
  assert.ok(b.d.some(Boolean), `${name}: vazio`);
  assert.ok(b.w >= minW && b.w <= maxW, `${name}: largura ${b.w}`);
  assert.ok(b.h >= minH && b.h <= maxH, `${name}: altura ${b.h}`);
  const col = (x) => b.d.some((c, i) => c && i % b.w === x);
  const row = (y) => b.d.some((c, i) => c && Math.floor(i / b.w) === y);
  assert.ok(col(0) && col(b.w - 1), `${name}: coluna externa vazia`);
  assert.ok(row(0) && row(b.h - 1), `${name}: linha externa vazia`);
  for (const c of b.d) if (c !== null) assert.match(c, HEX, `${name}: cor ${c}`);
}

test('esconderijos, móveis e casas geram bitmaps dentro do tamanho', () => {
  for (const [k, f] of Object.entries(T)) check(f(), k, { maxW: 64, maxH: 60 });
  for (const [k, f] of Object.entries(FURN)) check(f(), k, { minW: 24, maxW: 48, minH: 22, maxH: 50 });
  for (const [k, f] of Object.entries(HOUSES)) check(f(), k, { minW: 60, maxW: 90 });
});

test('nomes de T, FURN e HOUSES não colidem', () => {
  const all = [T, FURN, HOUSES].flatMap(Object.keys);
  assert.equal(new Set(all).size, all.length);
});

test('surpresas têm quadros válidos e fala', () => {
  for (const [id, s] of Object.entries(SURPRISES)) {
    assert.ok(s.nome && s.fala, id);
    if (s.bioma) for (const b of s.bioma) assert.ok(BIO[b], `${id}: bioma ${b}`);
    for (const [estado, frames] of Object.entries(s.frames)) {
      assert.ok(frames.length > 0, `${id}.${estado}`);
      frames.forEach((b, i) => check(b, `${id}.${estado}[${i}]`));
    }
  }
});

// id -> estado -> [quadros, largura, altura] (contrato das mini-missões; o tamanho pode variar 20%)
const bugs = { parado: [1, 18, 16], andando: [2, 18, 16] };
const blooms = { parada: [1, 24, 30], festa: [2, 24, 30] };
const lamps = { apagada: [1, 32, 32], acesa: [1, 32, 32] };
const MISSOES = {
  narrador: { voando: [2, 38, 38], falando: [2, 38, 38], festa: [2, 38, 38] },
  formiga: { parada: [1, 16, 12], andando: [2, 16, 12] },
  formigueiro: { parado: [1, 46, 32], festa: [2, 46, 32] },
  besouroVermelho: bugs, besouroAzul: bugs, besouroAmarelo: bugs,
  florVermelha: blooms, florAzul: blooms, florAmarela: blooms,
  tatu: { parado: [1, 28, 22], correndo: [2, 28, 22], bola: [4, 20, 20], tchau: [2, 28, 24] },
  argola: { girando: [4, 16, 18] },
  robozinho: { triste: [1, 26, 30], feliz: [2, 26, 30], tchau: [2, 28, 32] },
  luzVermelha: lamps, luzAzul: lamps, luzAmarela: lamps,
  rodaP: { parada: [1, 16, 16] }, rodaM: { parada: [1, 24, 24] }, rodaG: { parada: [1, 34, 34] },
  pegada: { parada: [1, 14, 12] },
  ninho: { vazio: [1, 48, 28], festa: [2, 48, 40] },
  cristal: { apagado: [1, 20, 28], aceso: [2, 20, 28] },
};

test('missões mantêm ids, estados, quadros e tamanhos', () => {
  assert.deepEqual(Object.keys(MISS), Object.keys(MISSOES));
  for (const [id, estados] of Object.entries(MISSOES)) {
    assert.deepEqual(Object.keys(MISS[id].frames), Object.keys(estados), id);
    for (const [estado, [n, w, h]] of Object.entries(estados)) {
      const frames = MISS[id].frames[estado];
      assert.equal(frames.length, n, `${id}.${estado}`);
      frames.forEach((b, i) => check(b, `${id}.${estado}[${i}]`, { minW: w * 0.8, maxW: w * 1.2, minH: h * 0.8, maxH: h * 1.2 }));
    }
  }
});

test('TRAITS cobre todos os tipos', () => {
  const cores = ['vermelho', 'azul', 'verde', 'amarelo', 'laranja', 'marrom', 'cinza', 'branco', 'rosa'];
  for (const k of [T, FURN, HOUSES].flatMap(Object.keys)) {
    const t = TRAITS[k];
    assert.ok(t, `sem TRAITS: ${k}`);
    assert.ok(cores.includes(t.cor), `${k}: ${t.cor}`);
    assert.match(t.hex, HEX);
    assert.match(t.fala, /^uma coisa /);
  }
});

test('todo objeto de bioma existe em T', () => {
  for (const [k, b] of Object.entries(BIO)) for (const o of b.objs) assert.ok(T[o], `${k}: ${o}`);
});

test('personagens jogáveis têm grade 16x20 e cores válidas', () => {
  for (const k of ANIMALS) {
    const C = CHARS[k];
    const rows = C.top.concat(BODY);
    if (C.head) C.head.forEach((r, i) => { rows[5 + i] = r; });
    assert.equal(rows.length, 20, k);
    for (const r of rows) {
      assert.equal(r.length, 16, `${k}: "${r}"`);
      for (const ch of r) if (ch !== '.') assert.match(C.pal[ch] ?? '', HEX, `${k}: ${ch}`);
    }
  }
});
