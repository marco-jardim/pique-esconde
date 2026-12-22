import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat, readdir } from 'node:fs/promises';
import { todasAsFalas } from '../../src/falas.js';

const DIR = new URL('../../assets/voz/', import.meta.url);

test('toda fala do jogo tem gravação, e não sobra arquivo', async () => {
  const indice = JSON.parse(await readFile(new URL('indice.json', DIR), 'utf8'));
  assert.deepEqual(todasAsFalas().filter((t) => !indice[t]), []);
  for (const f of Object.values(indice)) assert.ok((await stat(new URL(f, DIR))).size > 1000, f);
  const usados = new Set(Object.values(indice));
  assert.deepEqual((await readdir(DIR)).filter((f) => f.endsWith('.mp3') && !usados.has(f)), []);
});
