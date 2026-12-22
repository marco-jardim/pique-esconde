import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEMPOS, nextTempo, mkTimer, stepTimer, eaten, yawning } from '../../src/timer.js';

test('a opção alterna entre sem tempo, longo e curto', () => {
  assert.deepEqual(TEMPOS, [0, 180, 90]);
  assert.equal(nextTempo(0), 180);
  assert.equal(nextTempo(180), 90);
  assert.equal(nextTempo(90), 0);
  assert.equal(nextTempo('lixo'), 0);
  assert.equal(mkTimer(0), null);
  assert.equal(mkTimer(undefined), null);
});

test('só conta quando pode, boceja no fim e avisa uma única vez', () => {
  const t = mkTimer(90);
  assert.equal(stepTimer(t, 500, false), false);
  assert.equal(t.t, 0);
  assert.equal(stepTimer(t, 60, true), false);
  assert.equal(yawning(t), false);
  stepTimer(t, 15, true);
  assert.equal(yawning(t), true);
  assert.equal(stepTimer(t, 20, true), true);
  assert.equal(eaten(t), 1);
  assert.equal(yawning(t), false);
  assert.equal(stepTimer(t, 1, true), false);
  assert.equal(stepTimer(null, 1, true), false);
});
