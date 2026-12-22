import { test } from 'node:test';
import assert from 'node:assert/strict';
import { maisPerto, pertoDoToque, encosta, caixa } from '../../src/alcance.js';

const cand = (id, x, y, w, h, extra) => ({ t: id, caixa: caixa({ x, y, w, h }), x, y, ...extra });

test('alcança o esconderijo pela frente, por trás e pelos lados, sem posição exata', () => {
  const pedra = [cand('pedra', 100, 100, 34, 20)];
  for (const [x, y, onde] of [[100, 105, 'frente'], [118, 122, 'diagonal'], [100, 78, 'atrás'], [60, 98, 'esquerda'], [140, 98, 'direita'], [100, 138, 'um pouco longe']])
    assert.equal(maisPerto({ x, y }, pedra), 'pedra', onde);
  assert.equal(maisPerto({ x: 100, y: 160 }, pedra), null);
  assert.equal(maisPerto({ x: 180, y: 100 }, pedra), null);
});

test('item que flutua: vale a sombra e também atrás do desenho', () => {
  const bloco = [cand('bloco', 100, 100, 30, 50)];
  for (const y of [102, 90, 76, 55, 40]) assert.equal(maisPerto({ x: 100, y }, bloco), 'bloco', `y=${y}`);
  for (const y of [100, 92, 80]) assert.ok(encosta({ x: 104, y }, { x: 100, y: 100 }, 16), `y=${y}`);
  assert.ok(!encosta({ x: 100, y: 50 }, { x: 100, y: 100 }, 16));
});

test('entre dois, ganha o mais perto; o já procurado fica para depois', () => {
  const a = cand('a', 80, 100, 30, 20), b = cand('b', 130, 100, 30, 20);
  assert.equal(maisPerto({ x: 98, y: 104 }, [a, b]), 'a');
  assert.equal(maisPerto({ x: 112, y: 104 }, [a, b]), 'b');
  assert.equal(maisPerto({ x: 100, y: 104 }, [{ ...a, pena: 14 }, b]), 'b');
});

test('toque um pouco fora do objeto ainda vale, longe não', () => {
  const pedra = [cand('pedra', 100, 100, 34, 20)];
  assert.equal(pertoDoToque(124, 90, pedra), 'pedra');
  assert.equal(pertoDoToque(140, 90, pedra), null);
});
