/* Sotaque carioca: escrita que leva a voz a chiar o S de fim de sílaba, e a medida desse chiado. */
export const carioca = (t) => t.replace(/<[^>]+>|[^<]+/g, (p) => p[0] === '<' ? p : p
  .replace(/([aeiouáéíóúâêôãõ])s(?=[bdgmnvlr])/gi, '$1j')
  .replace(/([aeiouáéíóúâêôãõ])[sz](?=[ptcqfk])(?!ce|ci|ç)/gi, '$1x')
  .replace(/([aeiouáéíóúâêôãõ])[sz](?=\s+[bdgmnvlr])/gi, '$1j')
  .replace(/([aeiouáéíóúâêôãõn])[sz](?=\s*[.,!?…]|\s+[ptcqfkx]|$)/gi, '$1x'));

// fração da fricção com centro espectral abaixo de 5 kHz (chiado); o S alveolar fica acima. WAV mono, 16 bits, 24 kHz.
export function chiado(wav) {
  const N = 512, n = (wav.length - 44) >> 1, x = new Float64Array(n);
  for (let i = 0; i < n; i++) x[i] = wav.readInt16LE(44 + i * 2) / 32768;
  const cos = Array.from({ length: N }, (_, i) => Math.cos(2 * Math.PI * i / N)), sin = Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * i / N));
  let total = 0, baixo = 0;
  for (let o = 0; o + N < n; o += 256) {
    let e = 0; for (let i = 0; i < N; i++) e += x[o + i] ** 2;
    if (e / N < 2e-5) continue;
    let grave = 0, agudo = 0, c = 0;
    for (let k = 2; k < N / 2; k += 2) {
      let a = 0, b = 0;
      for (let i = 0; i < N; i++) { const w = x[o + i] * (0.5 - 0.5 * cos[i]); a += w * cos[(k * i) % N]; b += w * sin[(k * i) % N]; }
      const p = a * a + b * b, f = k * 24000 / N;
      if (f < 2000) grave += p; else { agudo += p; c += p * f; }
    }
    if (agudo > 4 * grave) { total++; if (c / agudo < 5000) baixo++; }
  }
  return total ? baixo / total : 0;
}
