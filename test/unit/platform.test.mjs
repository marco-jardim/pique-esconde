import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gerarFase, criarJogo, passo, proximoNivel, alcance, posMovel, ALTURA, LIMITE, MEIA, VX, CHAO, DT, TEMAS_PLAT } from '../../src/platform.js';

const NIVEIS = [1, 2, 3];
const parado = () => ({ x: 0, jump: false, press: false });

// há onde pisar em (x, y)?
const firme = (F, x, y) => F.solidos.some((s) => Math.abs(s.y - y) < 0.5 && x >= s.x && x <= s.x + s.w);

/* Robô de teste: anda para a direita, pula degraus e buracos, espera a plataforma móvel. */
function robo(st, inp) {
  const { h, fase: F } = st;
  inp.x = 1;
  inp.jump = !h.chao;
  if (!h.chao || st.bolha) return;
  const movel = F.buracos.find((b) => b.movel && !b.ponte && h.x > b.x - 8 && h.x < b.x + b.w);
  if (movel) {
    const m = movel.movel;
    if (h.chao === m) {
      // no meio da plataforma até encostar do outro lado
      if (m.x + m.w < movel.x + movel.w - 3) inp.x = Math.abs(h.x - (m.x + m.w / 2)) < 2 ? 0 : Math.sign(m.x + m.w / 2 - h.x);
      return;
    }
    if (h.x >= movel.x - 2 && m.x > movel.x + 3) inp.x = 0;
    return;
  }
  const parede = F.solidos.some((s) => (s.k === 'chao' || s.k === 'tijolo') && s.y < h.y - 1 && s.x > h.x && s.x - (h.x + MEIA) <= 10);
  const vao = !firme(F, h.x + 3, h.y) && F.buracos.some((b) => h.x + 3 >= b.x && h.x < b.x + b.w);
  if (parede || vao) {
    inp.press = true;
    inp.jump = true;
  }
}

function jogar(F, limite = 60 * 300) {
  const st = criarJogo(F), inp = parado();
  for (let i = 0; i < limite && !st.fim; i++) {
    robo(st, inp);
    passo(st, inp);
  }
  return st;
}

for (const nivel of NIVEIS) {
  test(`o robô termina 200 sementes no nível ${nivel}`, () => {
    for (let seed = 1; seed <= 200; seed++) {
      const st = jogar(gerarFase(seed, nivel));
      assert.ok(st.fim, `semente ${seed}: parou em x=${Math.round(st.h.x)} de ${st.fase.w}, quedas ${st.quedas}`);
    }
  });
}

test('a fase tem de 3 a 5 telas, de 5 a 10 moedas e as peças do nível', () => {
  for (const nivel of NIVEIS) for (let seed = 1; seed <= 200; seed++) {
    const F = gerarFase(seed, nivel), msg = `nível ${nivel}, semente ${seed}`;
    assert.ok([960, 1280, 1600].includes(F.w), msg);
    assert.ok(F.moedas.length >= 5 && F.moedas.length <= 10, msg);
    for (const s of F.solidos) if (s.k === 'plat') assert.ok(s.w >= 48, msg);
    assert.ok(F.buracos.length >= 1 && F.solidos.some((s) => s.k === 'bloco') && F.saltos.some((s) => s.tipo === 'degrau'), msg);
    assert.equal(F.moveis.length > 0, nivel >= 2, msg);
    assert.equal(F.trampolins.length > 0, nivel >= 2, msg);
    assert.equal(F.caracois.length > 0, nivel >= 3, msg);
  }
});

test('todo salto exigido fica dentro de 65% do alcance', () => {
  for (const nivel of NIVEIS) for (let seed = 1; seed <= 200; seed++) {
    for (const s of gerarFase(seed, nivel).saltos) {
      assert.ok(s.rise <= ALTURA * LIMITE, `altura ${s.rise}`);
      assert.ok(s.gap <= alcance(s.rise) * LIMITE, `vão ${s.gap}`);
    }
  }
});

test('a física entrega o alcance prometido, com altura variável', () => {
  const salto = (segura) => {
    const st = criarJogo(gerarFase(1, 1)), inp = { x: 1, jump: true, press: true };
    let topo = CHAO;
    const x0 = st.h.x;
    for (let i = 0; i < 200; i++) {
      inp.jump = i < segura;
      passo(st, inp);
      topo = Math.min(topo, st.h.y);
      if (i > 2 && st.h.chao) break;
    }
    return { alto: CHAO - topo, longe: st.h.x - x0 };
  };
  const cheio = salto(999), toque = salto(1);
  assert.ok(Math.abs(cheio.alto - ALTURA) < 1.5, `alto ${cheio.alto}`);
  assert.ok(Math.abs(cheio.longe - alcance(0)) < 3, `longe ${cheio.longe}`);
  assert.ok(toque.alto > 18 && toque.alto < 28, `toque ${toque.alto}`);
});

test('coyote time e buffer de pulo', () => {
  const F = gerarFase(5, 2), b = F.buracos.find((b) => !b.movel);
  const st = criarJogo(F), inp = parado();
  Object.assign(st.h, { x: b.x + MEIA - 0.5, y: b.y, chao: F.solidos.find((s) => s.k === 'chao' && s.x + s.w === b.x) });
  inp.x = 1;
  for (let i = 0; i < 6; i++) passo(st, inp);                  // saiu da beirada há 0,1 s
  assert.equal(st.h.chao, null);
  inp.press = inp.jump = true;
  passo(st, inp);
  assert.ok(st.h.vy < 0, 'coyote');

  const st2 = criarJogo(F), i2 = { x: 0, jump: true, press: false };
  Object.assign(st2.h, { y: CHAO - 8, vy: 60, chao: null });
  i2.press = true;                                             // apertou pouco antes de pousar
  let pulou = false;
  for (let i = 0; i < 20; i++) pulou = passo(st2, i2).includes('pulo') || pulou;
  assert.ok(pulou, 'buffer');
});

test('cair sempre devolve a um chão firme, e na terceira queda surge a ponte', () => {
  for (const nivel of NIVEIS) for (let seed = 1; seed <= 40; seed++) {
    const F = gerarFase(seed, nivel);
    for (const b of F.buracos) {
      const st = criarJogo(F), inp = parado();
      st.seguro = { x: b.x - 18, y: b.y };
      for (let n = 1; n <= 3; n++) {
        if (b.movel && !b.ponte) b.movel.off = true;           // garante a queda, sem depender do relógio
        Object.assign(st.h, { x: b.x + b.w / 2, y: b.y - 1, vy: 0, chao: null });
        for (let i = 0; i < 300 && !(st.quedas === n && !st.bolha); i++) passo(st, inp);
        assert.equal(st.quedas, n, `nível ${nivel}, semente ${seed}`);
        assert.ok(st.h.chao && st.h.chao.k !== 'movel' && firme(F, st.h.x, st.h.y), `sem chão: nível ${nivel}, semente ${seed}`);
      }
      assert.ok(b.ponte && firme(F, b.x + b.w / 2, b.y), 'ponte');
    }
  }
});

test('a plataforma móvel encosta nas duas margens e é lenta', () => {
  for (let seed = 1; seed <= 20; seed++) {
    for (const b of gerarFase(seed, 2).buracos.filter((b) => b.movel)) {
      const xs = Array.from({ length: 900 }, (_, i) => posMovel(b.movel, i * DT));
      assert.ok(Math.min(...xs) - b.x <= 2.01);
      assert.ok(b.x + b.w - (Math.max(...xs) + b.movel.w) <= 2.01);
      for (let i = 1; i < xs.length; i++) assert.ok(Math.abs(xs[i] - xs[i - 1]) < VX * DT);
    }
  }
});

test('o caracol só empurra um pouquinho e vira trampolim', () => {
  const F = gerarFase(3, 3), c = F.caracois[0];
  const st = criarJogo(F), inp = parado();
  Object.assign(st.h, { x: c.x - 9, y: c.y, chao: F.solidos.find((s) => s.k === 'chao' && c.x >= s.x && c.x <= s.x + s.w) });
  const x0 = st.h.x, ev = [];
  for (let i = 0; i < 30; i++) ev.push(...passo(st, inp));
  assert.ok(ev.includes('empurra') && st.quedas === 0 && x0 - st.h.x < 14);
  Object.assign(st.h, { x: c.x, y: c.y - 24, vy: 40, chao: null });
  const ev2 = [];
  for (let i = 0; i < 20; i++) ev2.push(...passo(st, inp));
  assert.ok(ev2.includes('pisa'));
});

test('a mesma semente gera a mesma fase e a mesma partida', () => {
  for (const nivel of NIVEIS) {
    assert.deepEqual(gerarFase(42, nivel), gerarFase(42, nivel));
    const a = jogar(gerarFase(42, nivel)), b = jogar(gerarFase(42, nivel));
    assert.deepEqual([a.t, a.h.x, a.h.y, a.pegas], [b.t, b.h.x, b.h.y, b.pegas]);
  }
  assert.notDeepEqual(gerarFase(1, 2), gerarFase(2, 2));
});

for (const tema of TEMAS_PLAT) {
  test(`tema ${tema}: o robô termina 200 sementes em cada nível, com saltos dentro do limite`, () => {
    let salinhas = 0;
    for (const nivel of [1, 2, 3, 4]) for (let seed = 1; seed <= 200; seed++) {
      const F = gerarFase(seed, nivel, tema), msg = `nível ${nivel}, semente ${seed}`;
      for (const s of F.saltos) assert.ok(s.rise <= ALTURA * LIMITE && s.gap <= alcance(s.rise) * LIMITE, msg);
      const st = jogar(F);
      assert.ok(st.fim, `${msg}: parou em x=${Math.round(st.h.x)} de ${st.fase.w}`);
      assert.equal(st.fase, F, `${msg}: terminou fora da fase`);
      if (st.entrou) salinhas++;
    }
    assert.ok(salinhas > 400, `só ${salinhas} passaram pela salinha`);
  });
}

test('o nível 4 é mais comprido, com as peças novas e sem salto mais difícil', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const F = gerarFase(seed, 4), msg = `semente ${seed}`;
    assert.ok([1600, 1920].includes(F.w), msg);
    assert.ok(F.moveis.some((m) => m.balanco) && F.trampolins.some((t) => t.alto), msg);
    assert.ok(F.solidos.some((s) => s.k === 'tijolo') && F.cano && F.bandeira, msg);
    for (const s of F.saltos) assert.ok(s.rise <= ALTURA * LIMITE && s.gap <= alcance(s.rise) * LIMITE, msg);
    assert.ok(jogar(F).fim, msg);
  }
});

test('o cano leva à salinha de moedas, e o outro cano traz de volta', () => {
  for (const nivel of [1, 2, 3, 4]) for (let seed = 1; seed <= 100; seed++) {
    const F = gerarFase(seed, nivel), msg = `nível ${nivel}, semente ${seed}`;
    const st = criarJogo(F), inp = { x: 1, jump: false, press: false }, ev = [];
    F.caracois.length = 0;
    Object.assign(st.h, { x: F.cano.x - 10, y: F.cano.y, chao: F.solidos.find((s) => s.k === 'chao' && F.cano.x >= s.x && F.cano.x <= s.x + s.w) });
    for (let i = 0; i < 60 && st.fase === F; i++) ev.push(...passo(st, inp));
    assert.equal(st.fase, F.sala, `${msg}: não entrou`);
    for (let i = 0; i < 600 && st.fase !== F; i++) ev.push(...passo(st, inp));
    assert.equal(st.fase, F, `${msg}: não voltou`);
    assert.ok(ev.includes('entra') && ev.includes('volta') && !st.fim, msg);
    assert.ok(F.sala.moedas.some((m) => m.got), msg);
    assert.ok(st.h.chao && st.h.x > F.cano.x + 8, msg);
    for (let i = 0; i < 30; i++) ev.push(...passo(st, inp));
    assert.equal(st.fase, F, `${msg}: entrou de novo`);
  }
});

test('o nível sobe com até 1 queda e desce depois de 4', () => {
  assert.equal(proximoNivel(1, 0), 2);
  assert.equal(proximoNivel(2, 1), 3);
  assert.equal(proximoNivel(3, 0), 3);
  assert.equal(proximoNivel(2, 2), 2);
  assert.equal(proximoNivel(2, 4), 1);
  assert.equal(proximoNivel(1, 9), 1);
  assert.equal(proximoNivel(2, 0, false), 2);                  // saiu pela porta: não sobe
  assert.equal(proximoNivel(2, 4, false), 1);
});
