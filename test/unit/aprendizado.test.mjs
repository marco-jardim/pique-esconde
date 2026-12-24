import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { gerarLab, caminho, visivel, vizinho, tamanhoLab, DIRS, TAMANHOS_LAB, OBJETIVOS } from '../../src/maze.js';
import { gerarLetra, limparNome, soletrar, nomeDaLetra, pergunta, BICHOS_LETRA, ALFABETO } from '../../src/letras.js';
import { gerarQuantos, gerarPedras, gerarTraco, progredir, GLIFOS } from '../../src/numeros.js';
import * as M from '../../src/missions.js';
import { todasAsFalas, DEMO, AGORA, FIXAS, OPCOES, TEMPO_FALA, COR_FALA } from '../../src/falas.js';
import { SURPRISES } from '../../src/sprites/surprises.js';
import { TRAITS } from '../../src/sprites/traits.js';
import { FRUTAS, parabens } from '../../src/fruits.js';
import { makeClue } from '../../src/clues.js';
import { mulberry } from '../../src/util.js';

test('labirinto: em 500 sementes há um único caminho e tudo é alcançável', () => {
  for (let seed = 0; seed < 500; seed++) {
    const [w, h] = TAMANHOS_LAB[seed % 3];
    const lab = gerarLab(seed, w, h);
    let passagens = 0;
    for (let c = 0; c < w * h; c++) {
      for (const d of DIRS) {
        if (!(lab.abertas[c] & d.bit)) continue;
        const v = vizinho(lab, c, d);
        assert.ok(v >= 0, `semente ${seed}: passagem para fora`);
        assert.ok(lab.abertas[v] & d.volta, `semente ${seed}: passagem de mão única`);
        passagens++;
      }
      assert.ok(caminho(lab, 0, c), `semente ${seed}: casa ${c} isolada`);
    }
    // conexo e com casas - 1 ligações: é uma árvore, então o caminho é único
    assert.equal(passagens / 2, w * h - 1, `semente ${seed}`);
    assert.deepEqual(gerarLab(seed, w, h), lab);
  }
});

test('labirinto: cresce com o nível, anda só em corredor reto e termina pelos passos certos', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 9, 0].map((n) => tamanhoLab(n)), [[4, 4], [5, 5], [6, 5], [7, 5], [8, 6], [8, 6], [4, 4]]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => tamanhoLab(n, true)), [[4, 4], [5, 5], [5, 6], [5, 7], [6, 8]]);
  for (let nivel = 1; nivel <= 5; nivel++) {
    const m = M.gerar('labirinto', { seed: 3, nivel });
    assert.equal(m.lab.w * m.lab.h, [16, 25, 30, 35, 48][nivel - 1]);
    const longe = m.lab.abertas.findIndex((_, k) => k !== m.pos && !visivel(m.lab, m.pos, k));
    assert.equal(M.apertar(m, longe), 'errado');
    assert.equal(m.pos, 0);
    let res;
    for (let i = 0; i < 60 && res !== 'fim'; i++) res = M.apertar(m, M.alvo(m));
    assert.equal(res, 'fim');
    assert.deepEqual(M.progresso(m), [1, 1]);
  }
});

for (const objetivo of OBJETIVOS) {
  test(`labirinto "${objetivo}": 500 sementes em cada tamanho têm solução única e tudo na ordem`, () => {
    for (let nivel = 1; nivel <= TAMANHOS_LAB.length; nivel++) for (let seed = 0; seed < 500; seed++) {
      const msg = `nível ${nivel}, semente ${seed}`;
      const m = M.gerar('labirinto', { seed, nivel, objetivo, retrato: seed % 2 === 1 });
      const { lab, fim } = m, n = lab.w * lab.h;
      // conexo e com casas - 1 ligações: árvore, então o caminho é único
      const passagens = lab.abertas.reduce((s, bits) => s + DIRS.filter((d) => bits & d.bit).length, 0);
      assert.equal(passagens / 2, n - 1, msg);
      assert.ok(Array.from({ length: n }, (_, c) => caminho(lab, 0, c)).every(Boolean), msg);
      if (objetivo === 'chave') {
        assert.ok(caminho(lab, 0, fim).includes(m.porta), `${msg}: porta fora do caminho`);
        assert.ok(m.chave > 0 && m.chave !== fim && !caminho(lab, 0, m.chave).includes(m.porta), `${msg}: chave atrás da porta`);
      } else assert.deepEqual([m.porta, m.chave], [null, null], msg);
      if (objetivo === 'frutas') {
    for (const c of m.frutas) assert.ok(!caminho(lab, 0, c).includes(fim), `${msg}: fruta depois da saída`);
        assert.ok(m.frutas.length >= 2 && m.frutas.length <= 4, msg);
        assert.equal(new Set(m.frutas).size, m.frutas.length, msg);
        assert.ok(!m.frutas.includes(0) && !m.frutas.includes(fim), msg);
      } else assert.deepEqual(m.frutas, [], msg);
      let res;
      for (let i = 0; i < 4 * n && res !== 'fim'; i++) {
        res = M.apertar(m, M.alvo(m));
        assert.notEqual(res, 'errado', msg);
        if (objetivo === 'chave' && !m.temChave) assert.ok(!caminho(lab, 0, m.pos).includes(m.porta), `${msg}: passou sem chave`);
      }
      assert.equal(res, 'fim', msg);
      assert.equal(M.alvo(m), null, msg);
      const [feito, total] = M.progresso(m);
      assert.equal(feito, total, msg);
    }
  });
}

test('labirinto: a porta trancada segura o bichinho antes dela', () => {
  let testadas = 0;
  for (let seed = 0; seed < 200; seed++) {
    const m = M.gerar('labirinto', { seed, nivel: 3, objetivo: 'chave' });
    const rota = caminho(m.lab, 0, m.porta), antes = rota.at(-2);
    m.pos = antes;
    assert.equal(M.apertar(m, m.porta), 'errado');
    assert.equal(m.pos, antes);
    m.temChave = true;
    assert.notEqual(M.apertar(m, m.porta), 'errado');
    testadas++;
  }
  assert.equal(testadas, 200);
});

test('sorteio: o labirinto sai cerca de duas vezes mais, sem repetir em seguida, e as missões fora nunca saem', () => {
  assert.deepEqual(M.ATIVAS, M.MISSOES.filter((id) => !M.FORA.includes(id)));
  assert.deepEqual(M.FORA, ['nome', 'traco', 'robozinho']);
  for (const dentro of [false, true]) {
    const r = mulberry(dentro ? 11 : 5), vezes = {};
    let ultima = null;
    for (let i = 0; i < 40000; i++) {
      const id = M.escolher({ dentro, figurinhas: M.ATIVAS, ultima, r });
      assert.notEqual(id, ultima);
      assert.ok(!M.FORA.includes(id), id);
      vezes[id] = (vezes[id] || 0) + 1;
      ultima = id;
    }
    const outras = Object.keys(vezes).filter((id) => id !== 'labirinto');
    const razao = vezes.labirinto / (outras.reduce((s, id) => s + vezes[id], 0) / outras.length);
    assert.ok(razao >= 1.6 && razao <= 2.6, `${dentro ? 'dentro' : 'fora'}: ${razao.toFixed(2)}x`);
  }
});

test('letras: três opções maiúsculas, fáceis no começo; o nome é limpo e soletrado', () => {
  for (let seed = 0; seed < 100; seed++) {
    for (const q of gerarLetra(mulberry(seed), 1)) {
      assert.equal(q.alvo, BICHOS_LETRA[q.bicho]);
      assert.equal(new Set(q.opcoes).size, 3);
      assert.ok(q.opcoes.includes(q.alvo));
      for (const c of q.opcoes) assert.ok(c === q.alvo || 'OXILTAMS'.includes(c), c);
    }
  }
  assert.equal(pergunta('gato'), 'Qual é o gê de gato?');
  assert.equal(limparNome(' joão 123! '), 'JOÃO');
  assert.equal(limparNome('abcdefghijklmno').length, 10);
  assert.equal(limparNome(undefined), '');
  assert.deepEqual(soletrar('Gui'), ['gê', 'u', 'i']);
  assert.equal(nomeDaLetra('H'), 'agá');
});

test('nome: as letras são juntadas só na ordem', () => {
  const m = { id: 'nome', n: 0, letras: [{ x: 0, y: 0, c: 'L', pega: false }, { x: 100, y: 0, c: 'U', pega: false }] };
  assert.deepEqual(M.tocar(m, m.letras[1]), []);
  assert.deepEqual(M.tocar(m, m.letras[0]), [{ ev: 'pegou', n: 1, fala: 'ele' }]);
  assert.deepEqual(M.tocar(m, m.letras[1]).map((e) => e.ev), ['pegou', 'fim']);
});

test('quantos: de 1 a 5 e depois até 10, com 3 opções', () => {
  for (let seed = 0; seed < 200; seed++) {
    for (const [nivel, max] of [[1, 5], [2, 10]]) {
      for (const q of gerarQuantos(mulberry(seed), nivel)) {
        assert.ok(q.alvo >= 1 && q.alvo <= max);
        assert.equal(new Set(q.opcoes).size, 3);
        assert.ok(q.opcoes.includes(q.alvo) && q.opcoes.every((n) => n >= 1 && n <= max));
      }
    }
  }
});

test('pedras: 5 e depois 10, só na ordem', () => {
  assert.equal(gerarPedras(mulberry(1), 1).total, 5);
  const m = { id: 'pedras', ...gerarPedras(mulberry(1), 2) };
  assert.deepEqual([...m.ordem].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(M.apertar(m, 2), 'errado');
  for (let n = 1; n <= 10; n++) assert.equal(M.apertar(m, n), n < 10 ? 'certo' : 'fim');
});

test('traço: pontos afastados, dentro da caixa, e na ordem', () => {
  for (const [glifo, pontos] of Object.entries(GLIFOS)) {
    pontos.forEach(([x, y], i) => {
      assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, glifo);
      for (const [a, b] of pontos.slice(i + 1)) assert.ok(Math.hypot(a - x, b - y) >= 20, `${glifo}: pontos juntos`);
    });
  }
  const m = { id: 'traco', ...gerarTraco(mulberry(4), 1) };
  assert.equal(M.apertar(m, 1), 'errado');
  let res;
  for (let i = 0; i < m.pontos.length; i++) res = M.apertar(m, i);
  assert.equal(res, 'fim');
});

test('progressão: sobe depois de 2 acertos sem ajuda e desce depois de 2 ajudas', () => {
  let p = progredir(undefined, false);
  assert.equal(p.nivel, 1);
  p = progredir(p, false);
  assert.equal(p.nivel, 2);
  for (let i = 0; i < 6; i++) p = progredir(p, false);
  assert.equal(p.nivel, 3);
  p = progredir(p, true);
  assert.equal(p.nivel, 3);
  p = progredir(p, true);
  assert.equal(p.nivel, 2);
  for (let i = 0; i < 6; i++) p = progredir(p, true);
  assert.equal(p.nivel, 1);
});

test('escolha alterna entre mapa e painel', () => {
  const r = mulberry(3);
  for (let i = 0; i < 100; i++) {
    const ultima = M.MISSOES[i % M.MISSOES.length];
    assert.notEqual(M.PAINEL.has(M.escolher({ ultima, r })), M.PAINEL.has(ultima));
  }
  assert.equal(M.MISSOES.length, 14);
});

test('falas: sem repetição e com toda frase que o código pode dizer', async () => {
  const lista = todasAsFalas(), falas = new Set(lista);
  assert.equal(falas.size, lista.length);
  const tem = (f) => assert.ok(falas.has(f), `falta: ${f}`);

  // frases escritas direto no código
  const raiz = new URL('../../src/', import.meta.url);
  for (const nome of await readdir(raiz)) {
    if (!nome.endsWith('.js')) continue;
    const src = await readFile(new URL(nome, raiz), 'utf8');
    for (const [, chamada] of src.matchAll(/\b(?:speak|fala)\(([^;]*)/g)) {
      const literal = /^(?:isCpu\([^)]*\)\?)?'([^']+)'(?::'([^']+)')?/.exec(chamada);
      if (literal) literal.slice(1).filter(Boolean).forEach(tem);
    }
  }
  [AGORA, ...Object.values(DEMO), ...Object.values(FIXAS), ...Object.values(OPCOES).flat(), ...Object.values(TEMPO_FALA), ...Object.values(COR_FALA)].forEach(tem);
  for (const id of M.MISSOES) {
    tem(DEMO[id]);
    tem(M.PROPOSTA[id]);
    tem(M.NOMES[id].toLowerCase());
  }
  for (const s of Object.values(SURPRISES)) tem(s.fala);
  const world = { areas: [{ kind: 'fora' }, { kind: 'dentro' }] };
  for (const type of Object.keys(TRAITS)) {
    for (const area of [0, 1]) for (const kind of ['cor', 'lugar']) tem(makeClue(kind, world, { type, area }, TRAITS).fala);
  }
  for (const k of Object.keys(FRUTAS)) for (let n = 2; n <= 5; n++) tem(parabens(k, n));
  for (let n = 3; n <= 5; n++) tem(M.festejo({ id: 'formigas', formigas: Array(n) }));
  for (let n = 8; n <= 10; n++) tem(M.festejo({ id: 'tatu', argolas: Array(n) }));
  for (const id of M.MISSOES) if (!['formigas', 'tatu'].includes(id)) tem(M.festejo({ id }));
  for (let n = 1; n <= 10; n++) { tem(M.numero(n)); tem(M.numero(n, true)); }
  for (const c of [...ALFABETO, 'Ç', 'Ã', 'É']) tem(nomeDaLetra(c));
  Object.keys(BICHOS_LETRA).forEach((b) => tem(pergunta(b)));
});
