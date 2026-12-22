import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, overlap, bounds } from '../../src/world.js';
import { T } from '../../src/sprites/spots.js';
import { FURN } from '../../src/sprites/furniture.js';
import { HOUSES } from '../../src/sprites/houses.js';
import { BIO } from '../../src/biomes.js';
import { CONTENT } from '../../src/content.js';
import { placeSurprises, obstaculos, ocupa } from '../../src/surprises.js';
import { makeFruits, fruitBox } from '../../src/fruits.js';
import { mulberry } from '../../src/util.js';
import * as M from '../../src/missions.js';

const sizes = new Map();
const sizeOf = (t) => {
  if (!sizes.has(t)) {
    const b = (T[t] || FURN[t] || HOUSES[t])();
    sizes.set(t, { w: b.w, h: b.h });
  }
  return sizes.get(t);
};
const biomes = Object.keys(BIO);
const mundo = (seed) => {
  const biome = biomes[seed % biomes.length];
  return makeWorld({ seed, biome, night: false, fase: 1 + (seed % 8) }, { viewW: 320, viewH: 180, sizeOf, outdoor: BIO[biome].objs, ...CONTENT[biome] });
};
const CAMPO = M.MISSOES.filter((id) => !M.PAINEL.has(id));

test('gatilho: 40 s ou 4 erros; depois de concluir, 60 s ou 5 erros; no máximo 3', () => {
  const g = M.mkGatilho();
  M.stepGatilho(g, 39.9);
  assert.ok(!M.deveOferecer(g, true));
  M.stepGatilho(g, 0.2);
  assert.ok(M.deveOferecer(g, true));
  assert.ok(!M.deveOferecer(g, false), 'ocupado não oferece');

  M.adiar(g);
  for (let i = 0; i < 3; i++) M.palpiteErradoEm(g);
  assert.ok(!M.deveOferecer(g, true));
  M.palpiteErradoEm(g);
  assert.ok(M.deveOferecer(g, true));

  M.concluir(g);
  M.stepGatilho(g, 59);
  for (let i = 0; i < 4; i++) M.palpiteErradoEm(g);
  assert.ok(!M.deveOferecer(g, true));
  M.palpiteErradoEm(g);
  assert.ok(M.deveOferecer(g, true));
  M.adiar(g);
  M.stepGatilho(g, 60);
  assert.ok(M.deveOferecer(g, true));

  M.concluir(g);
  M.concluir(g);
  M.stepGatilho(g, 1000);
  assert.ok(!M.deveOferecer(g, true));
});

test('escolha: sem figurinha primeiro, sem repetir a última, dentro só painel', () => {
  const r = mulberry(7);
  for (let i = 0; i < 300; i++) {
    const ultima = M.MISSOES[i % 8];
    assert.notEqual(M.escolher({ ultima, r }), ultima);
    const dentro = M.escolher({ dentro: true, ultima, r });
    assert.ok(M.PAINEL.has(dentro) && dentro !== ultima);
    const figurinhas = M.MISSOES.filter((m) => m !== 'tatu' && m !== 'rodas');
    assert.ok(['tatu', 'rodas'].includes(M.escolher({ figurinhas, r })));
    assert.equal(M.escolher({ figurinhas, ultima: 'tatu', r }), 'rodas');
    assert.notEqual(M.escolher({ figurinhas: M.MISSOES.filter((m) => m !== 'tatu'), ultima: 'tatu', r }), 'tatu');
  }
});

test('200 mundos: tudo nasce livre, alcançável e perto do jogador', () => {
  for (let seed = 0; seed < 200; seed++) {
    const world = mundo(seed), a = world.areas[0], b = bounds(a);
    const surpresas = placeSurprises(world).map(ocupa);
    const frutas = makeFruits(world, seed, surpresas).items.map(fruitBox);
    const spot = a.spots[seed % a.spots.length];
    const from = seed % 2 ? world.start : { x: spot.x, y: Math.min(b.y1, spot.y + 5) };
    const ocupados = [...surpresas, ...frutas];
    // o ponto de partida (primeiro obstáculo) não precisa ficar livre
    const zonas = [...obstaculos(world).slice(1), ...ocupados];
    for (const id of CAMPO) {
      const tag = `${id}, semente ${seed}`;
      const m = M.gerar(id, { seed, world, from, ocupados });
      assert.ok(m, `${tag}: não coube`);
      const itens = M.itensDe(m);
      itens.forEach((it, i) => {
        const c = M.caixa(it.tipo, it);
        assert.ok(it.x >= b.x0 && it.x <= b.x1 && it.y >= b.y0 && it.y <= b.y1, `${tag}: ${it.tipo} fora do alcance`);
        assert.ok(Math.hypot(it.x - from.x, it.y - from.y) <= M.RAIO_MAX, `${tag}: ${it.tipo} longe`);
        assert.ok(!zonas.some((z) => overlap(c, z)), `${tag}: ${it.tipo} tapado`);
        for (const o of itens.slice(i + 1)) assert.ok(!overlap(c, M.caixa(o.tipo, o)), `${tag}: ${it.tipo} sobre ${o.tipo}`);
      });
      if (m.formigas) assert.ok(m.formigas.length >= 3 && m.formigas.length <= 5, tag);
      if (m.argolas) assert.ok(m.argolas.length >= 8 && m.argolas.length <= 10, tag);
      if (m.pegadas) assert.ok(m.pegadas.length >= 5 && m.pegadas.length <= 7, tag);
    }
  }
});

test('a mesma semente gera a mesma missão', () => {
  const world = mundo(3);
  for (const id of M.MISSOES) {
    const opts = { seed: 11, world, from: world.start };
    assert.deepEqual(M.gerar(id, opts), M.gerar(id, opts), id);
  }
});

test('ajuda forte: nunca o certo, até metade dos errados, sobram pelo menos 2', () => {
  const r = mulberry(1);
  for (let total = 1; total <= 30; total++) {
    for (let k = 0; k < 40; k++) {
      const hid = r() * total | 0;
      const spots = Array.from({ length: total }, (_, i) => ({ i, checked: i !== hid && r() < 0.4 }));
      const abertos = spots.filter((s) => !s.checked).length;
      const l = M.ajudaForte(spots, hid, r);
      assert.ok(!l.includes(hid));
      assert.ok(l.every((i) => !spots[i].checked));
      assert.equal(new Set(l).size, l.length);
      assert.ok(l.length <= (abertos - 1) / 2);
      assert.ok(abertos - l.length >= Math.min(2, abertos));
    }
  }
});

test('as oito missões vão do começo ao fim', () => {
  const world = mundo(5);
  for (const id of M.MISSOES) {
    const m = M.gerar(id, { seed: 9, world, from: world.start });
    let fim = false, p = world.start;
    for (let i = 0; i < 60 && !fim; i++) {
      if (M.PAINEL.has(id)) fim = M.apertar(m, M.alvo(m)) === 'fim';
      else {
        const t = M.alvo(m, p);
        p = { x: t.x, y: t.y };
        fim = M.tocar(m, p).some((e) => e.ev === 'fim');
      }
    }
    assert.ok(fim, id);
  }
});

test('erro nos painéis não faz perder: volta ao começo da sequência ou não anda', () => {
  const robo = M.gerar('robozinho', { seed: 2 });
  assert.deepEqual(robo.seqs.map((s) => s.length), [2, 3, 3]);
  M.apertar(robo, robo.seqs[0][0]);
  assert.equal(M.apertar(robo, (robo.seqs[0][1] + 1) % 3), 'errado');
  assert.deepEqual([robo.rodada, robo.pos], [0, 0]);

  const rodas = M.gerar('rodas', { seed: 2 });
  assert.notEqual(rodas.ordem.join(''), 'PMG');
  assert.equal(M.apertar(rodas, 'G'), 'errado');
  assert.equal(rodas.postas, 0);

  const sombra = M.gerar('sombra', { seed: 2 });
  assert.equal(sombra.rodadas.length, 2);
  for (const q of sombra.rodadas) assert.equal(new Set(q.opcoes).size, 3);
  const q = sombra.rodadas[0], errada = q.opcoes.find((o) => o !== q.alvo);
  assert.equal(M.apertar(sombra, errada), 'errado');
  assert.deepEqual([sombra.rodada, q.fora], [0, [errada]]);
});

test('besouro na flor errada avisa uma vez e continua carregado', () => {
  const world = mundo(8), m = M.gerar('besouros', { seed: 4, world, from: world.start });
  const b = m.besouros[0], errada = m.flores.find((f) => f.cor !== b.cor);
  M.tocar(m, b);
  const nomes = { vermelho: 'vermelha', azul: 'azul', amarelo: 'amarela' };
  assert.deepEqual(M.tocar(m, errada), [{ ev: 'errado', fala: `Hum, procure a flor ${nomes[b.cor]}!` }]);
  assert.deepEqual(M.tocar(m, errada), []);
  assert.equal(m.leva, b.cor);
});

test('concordância de número e gênero', () => {
  assert.equal(M.frase(1, 'formiga'), 'Uma formiga');
  assert.equal(M.frase(2, 'formiga'), 'Duas formigas');
  assert.equal(M.frase(4, 'formiga'), 'Quatro formigas');
  assert.equal(M.frase(1, 'besouro'), 'Um besouro');
  assert.equal(M.frase(2, 'besouro'), 'Dois besouros');
  assert.equal(M.frase(2, 'argola'), 'Duas argolas');
  assert.equal(M.frase(10, 'argola'), 'Dez argolas');
  assert.equal(M.frase(3, 'cristal'), 'Três cristais');
  assert.equal(M.festejo({ id: 'formigas', formigas: [1, 2, 3, 4] }), 'Quatro formigas!');
});
