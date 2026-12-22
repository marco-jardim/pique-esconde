import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../src/chefao.js';
import { pecas, parteFora, esconderijo, figurinha, EXPRESSOES } from '../../src/sprites/chefao.js';

const PLANOS = Array.from({ length: 500 }, (_, i) => C.montar(i * 7 + 1));

test('a mesma semente dá o mesmo cenário', () => {
  assert.deepEqual(C.montar(42), C.montar(42));
});

test('cinco ou seis esconderijos, sem sobreposição e alcançáveis', () => {
  for (const p of PLANOS) {
    const l = p.esconderijos;
    assert.ok(l.length === 5 || l.length === 6);
    assert.equal(new Set(l.map((h) => h.tipo)).size, l.length);
    for (let i = 0; i < l.length; i++) {
      const h = l[i];
      assert.ok(h.x - h.w / 2 >= 0 && h.x + h.w / 2 <= C.LARGURA, `semente ${p.seed}`);
      if (i) assert.ok(h.x - h.w / 2 - (l[i - 1].x + l[i - 1].w / 2) >= 0, `semente ${p.seed}`);
      assert.equal(C.alvoEm(p, h.x, -1), h);
      assert.equal(C.tocado(p, h.x, h.base - h.h / 2, -1), h);
    }
  }
});

test('três esconderijos diferentes, partes diferentes e cada vez mais discretas', () => {
  for (const p of PLANOS) {
    assert.equal(p.rodadas.length, 3);
    assert.equal(new Set(p.rodadas.map((q) => q.alvo)).size, 3);
    assert.equal(new Set(p.rodadas.map((q) => q.parte)).size, 3);
    for (let k = 1; k < 3; k++) assert.ok(p.rodadas[k].escala < p.rodadas[k - 1].escala);
    p.rodadas.forEach((q, k) => {
      assert.equal(C.alvoEm(p, p.esconderijos[q.alvo].x, k).i, q.alvo);
      assert.equal(C.tocado(p, q.fora.x, q.fora.y, k).i, q.alvo);
      const [w, a] = C.PARTES[q.parte];
      assert.ok(w * q.escala >= 20 && a * q.escala >= 14);
      assert.ok(q.fora.w >= 10 && q.fora.h >= 8, `${p.esconderijos[q.alvo].tipo} ${q.parte} ${q.fora.w}x${q.fora.h}`);
      assert.ok(q.fora.x >= C.MARGEM && q.fora.x <= C.LARGURA - C.MARGEM);
      assert.ok(q.fora.y - q.fora.h / 2 >= -126 && q.fora.y < 0, 'abaixo do HUD e acima do chão');
    });
  }
});

// refaz o desenho como a cena faz: a parte primeiro, o esconderijo por cima
const MEDIDAS = new Map();
function medir(h, q, quadro) {
  const chave = [h.tipo, q.parte, q.lado, q.escala, quadro].join();
  if (MEDIDAS.has(chave)) return MEDIDAS.get(chave);
  const e = esconderijo(h.tipo, h.w, h.h), b = parteFora(q.parte, q.escala, quadro, q.lado);
  const ex = h.x - (e.w >> 1), ey = h.base - h.h - 1, bx = q.desenho.x - (b.w >> 1), by = q.desenho.y - (b.h >> 1);
  const coberto = (x, y) => e.get(x - ex, y - ey) !== null;
  const fora = new Set();
  let total = 0, base = -Infinity;
  for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) {
    if (!b.get(i, j)) continue;
    total++;
    base = Math.max(base, by + j);
    if (!coberto(bx + i, by + j)) fora.add(`${bx + i},${by + j}`);
  }
  // cada pedaço visível encosta na silhueta
  const soltos = new Set(fora);
  let vaos = 0;
  for (const inicio of soltos) {
    const fila = [inicio];
    soltos.delete(inicio);
    let encosta = false;
    while (fila.length) {
      const [x, y] = fila.pop().split(',').map(Number);
      for (const [u, v] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (coberto(u, v)) encosta = true;
        if (soltos.delete(`${u},${v}`)) fila.push(`${u},${v}`);
      }
    }
    if (!encosta) vaos++;
  }
  const medida = { fracao: fora.size / total, vaos, base };
  MEDIDAS.set(chave, medida);
  return medida;
}

test('a parte sai de trás da silhueta, sem vão, com 45% a 75% de fora', () => {
  for (const p of PLANOS) for (const q of p.rodadas) {
    const h = p.esconderijos[q.alvo], onde = `semente ${p.seed}: ${h.tipo} ${q.parte} ${q.lado} ${q.escala}`;
    assert.ok(C.PERMITIDAS[h.tipo].includes(q.parte), onde);
    for (const quadro of [0, 1]) {
      const m = medir(h, q, quadro);
      assert.ok(m.fracao >= C.VISIVEL[0] && m.fracao <= C.VISIVEL[1], `${onde}: ${m.fracao}`);
      assert.equal(m.vaos, 0, onde);
    }
    if (h.base === 0 && ['rabo', 'pata', 'barriga'].includes(q.parte)) {
      assert.ok([0, 1].some((quadro) => medir(h, q, quadro).base === -1), `${onde}: não toca o chão`);
    }
    if (q.parte === 'placas') assert.ok(q.fora.y - q.fora.h / 2 < h.base - h.h * 0.6, `${onde}: não está no topo`);
  }
});

test('o esconderijo só recebe parte que faz sentido nele', () => {
  assert.ok(!C.PERMITIDAS.barco.includes('placas'));
  assert.deepEqual(C.PERMITIDAS.nuvem, ['rabo', 'pata', 'olhos']);
  for (const tipo of Object.keys(C.TIPOS)) assert.ok(C.PERMITIDAS[tipo].length >= 3, tipo);
});

test('a até uma tela de distância, a parte de fora e o jogador aparecem', () => {
  for (const p of PLANOS) for (const W of [180, 320, 400]) for (const q of p.rodadas) {
    for (let d = -C.alcance(W); d <= C.alcance(W); d += 13) {
      const x = q.fora.x + d;
      if (x < 12 || x > C.LARGURA - 12) continue;
      const c = C.camera(x, q.fora.x, W);
      for (const v of [x, q.fora.x]) assert.ok(v - c >= C.MARGEM - 1e-9 && v - c <= W - C.MARGEM + 1e-9, `semente ${p.seed} W ${W} d ${d}`);
    }
  }
});

test('acontece depois da 5ª, da 10ª..., só nos modos de dois e uma vez', () => {
  for (const modo of ['2p', 'cpu']) {
    const quando = [];
    for (let fase = 0; fase <= 20; fase++) if (C.eHora({ modo, fase })) quando.push(fase);
    assert.deepEqual(quando, [5, 10, 15, 20]);
    assert.equal(C.eHora({ modo, fase: 5, feito: 5 }), false);
    assert.equal(C.eHora({ modo, fase: 10, feito: 5 }), true);
  }
  for (const modo of ['turma', 'lab', 'plat']) assert.equal(C.eHora({ modo, fase: 5 }), false);
});

test('a fase do chefão não mexe nos papéis', () => {
  assert.equal(C.proximoTurno(3, true), 3);
  assert.equal(C.proximoTurno(3, false), 4);
});

test('ajuda aos 8 e aos 16 s', () => {
  assert.deepEqual([0, 7.9, 8, 15.9, 16, 99].map(C.nivelAjuda), [0, 0, 1, 1, 2, 2]);
});

test('o robô aponta certo e errado, alternando', () => {
  for (const p of PLANOS) for (let k = 0; k < 3; k++) {
    const certos = [0, 1].map((v) => C.palpiteDoRobo(p, k, v) === p.rodadas[k].alvo);
    assert.equal(certos.filter(Boolean).length, 1);
  }
});

test('o lagartão tem de 150 a 180 px, com as cinco expressões', () => {
  const g = pecas(), todas = [g.rabo[0], g.placas, g.corpo, g.barriga, g.dir, g.esq[0], g.cabeca.feliz];
  const limites = todas.map((p) => ({ p, t: p.b.trim() }));
  const topo = Math.min(...limites.map(({ p }) => p.y + primeiraLinha(p.b)));
  const base = Math.max(...limites.map(({ p, t }) => p.y + primeiraLinha(p.b) + t.h));
  assert.ok(base - topo >= 150 && base - topo <= 180, `altura ${base - topo}`);
  assert.deepEqual(Object.keys(g.cabeca), EXPRESSOES);
  assert.ok(figurinha().h > 40);
});
function primeiraLinha(b) {
  return b.d.findIndex(Boolean) / b.w | 0;
}

test('todas as partes e esconderijos desenham', () => {
  for (const parte of Object.keys(C.PARTES)) for (const k of C.DISCRICAO) for (const q of [0, 1]) for (const lado of [-1, 1]) {
    assert.ok(parteFora(parte, k, q, lado).d.some(Boolean));
  }
  for (const [tipo, t] of Object.entries(C.TIPOS)) assert.ok(esconderijo(tipo, t.w, t.h).d.some(Boolean));
});
