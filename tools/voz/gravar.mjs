/* Grava as falas do jogo com um elenco de vozes sintéticas (Gemini TTS).
   Uso: GEMINI_API_KEY=... FFMPEG=caminho node tools/voz/gravar.mjs [--refazer "fala|outra fala|letras|tudo"]
   1. uma LLM escreve a direção de cena de cada fala (roteiro.json, que pode ser editado à mão);
   2. a voz do personagem grava; 3. o áudio é aparado e nivelado; 4. outra passada transcreve e confere.
   Com --conferir "fala|outra fala" (ou "tudo"), só transcreve e lista as duvidosas, sem gravar.
   Só grava o que falta em assets/voz/indice.json. */
import { readFile, writeFile, mkdtemp, stat } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { carioca, chiado } from './carioca.mjs';
import { todasAsFalas, DEMO, AGORA, FIXAS, COR_FALA, CHEFAO } from '../../src/falas.js';
import { PROPOSTA } from '../../src/missions.js';
import { ALFABETO, nomeDaLetra } from '../../src/letras.js';
import * as ROBO from '../../src/robo-falas.js';

const run = promisify(execFile);
const RAIZ = new URL('../../', import.meta.url), DIR = new URL('assets/voz/', RAIZ);
const FF = process.env.FFMPEG || 'ffmpeg', KEY = process.env.GEMINI_API_KEY;
const API = 'https://generativelanguage.googleapis.com/v1beta', TTS = 'gemini-3.8-flash-tts', LLM = 'models/gemini-3.8-flash';
if (!KEY) throw new Error('defina GEMINI_API_KEY');
const elenco = JSON.parse(await readFile(new URL('elenco.json', import.meta.url), 'utf8'));
const ler = async (u, v) => { try { return JSON.parse(await readFile(u, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return v; throw e; } };
const ROTEIRO = new URL('roteiro.json', import.meta.url), INDICE = new URL('indice.json', DIR);
const roteiro = await ler(ROTEIRO, {}), indice = await ler(INDICE, {});
const salvar = (u, o) => writeFile(u, JSON.stringify(Object.fromEntries(Object.entries(o).sort()), null, 1) + '\n');

const NUMEROS = new Set(['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'uma', 'duas'].flatMap((n) => [n, n + '!', n[0].toUpperCase() + n.slice(1), n[0].toUpperCase() + n.slice(1) + '!']));
const doRobo = new Set([...Object.values(ROBO), FIXAS.vou, FIXAS.desisto]);
const doBesouro = new Set([AGORA, ...Object.values(DEMO), ...Object.values(PROPOSTA), ...Object.values(COR_FALA), FIXAS.tudoBem, FIXAS.procurei, FIXAS.quase, FIXAS.isso, FIXAS.contar, FIXAS.pular]);
const doLagartao = new Set(['Adivinha onde eu vou me esconder!', 'Hahaha! Que cosquinha!', 'Hihihi! Estou pertinho!', 'Você me achou! Vem escorregar!']);
for (const t of doLagartao) if (!Object.values(CHEFAO).includes(t)) throw new Error('fala do lagartão mudou: ' + t);
const quem = (t) => doLagartao.has(t) ? 'lagartao' : doRobo.has(t) ? 'robo' : doBesouro.has(t) || t.startsWith('Hum, procure') ? 'besouro' : 'narradora';
const LETRAS = [...ALFABETO, 'Ç'].map(nomeDaLetra), daLetra = new Set(LETRAS);
const curta = (t) => !daLetra.has(t) && (NUMEROS.has(t) || (t.length <= 6 && !/[!?.]/.test(t)));

async function post(p, body) {
  for (let i = 0; ; i++) {
    const r = await fetch(`${API}/${p}`, { method: 'POST', headers: { 'x-goog-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json();
    if (r.ok) return j;
    if ((r.status !== 429 && r.status < 500) || i > 5) throw new Error(`${p} ${r.status} ${j.error?.message}`);
    await new Promise((f) => setTimeout(f, 8000 * (i + 1)));
  }
}
const perguntar = async (parts) => {
  const j = await post(`${LLM}:generateContent`, { contents: [{ role: 'user', parts }], generationConfig: { responseMimeType: 'application/json' } });
  return JSON.parse(j.candidates[0].content.parts.map((p) => p.text || '').join(''));
};
// compara só as letras, sem acento, sem etiquetas e sem vogais esticadas
const letras = (t) => t.replace(/<[^>]+>/g, '').normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase().replace(/(.)\1+/g, '$1');

async function dirigir(falas) {
  const r = await perguntar([{ text: `Você dirige um teatro infantil brasileiro para crianças de 4 anos. Para cada fala, escreva como o ator deve dizê-la, MUITO exagerado e animado, com pausas naturais e trejeitos de teatro infantil.
Regras: mantenha exatamente as mesmas palavras, na mesma ordem; nada de palavras novas. Pode esticar vogais (tooodas), usar MAIÚSCULAS para ênfase, reticências, e no máximo 2 etiquetas entre: <giggle> <gasp> <laugh> <cheer> <whispers> <short pause> <sigh> <groan>. Falas curtas ficam curtas e ágeis. Varie: nem toda fala começa com etiqueta.
Perguntas e pistas têm suspense; festas têm alegria explosiva; instruções são animadas e bem claras.
Personagens: besouro = professor atrapalhado de desenho; narradora = palhaça alegre; robo = robozinho dramático; lagartao = gigante bobalhão e fofo, que ri de barriga.
Responda um array JSON de {"fala": original, "texto": dirigido, "estilo": frase curta em inglês}.
${JSON.stringify(falas.map((f) => ({ fala: f, personagem: quem(f) })))}` }]);
  for (const x of r) {
    if (!falas.includes(x.fala)) continue;
    const ok = letras(x.texto) === letras(x.fala);
    if (!ok) console.log('direção mudou o texto, uso o original:', x.fala, '->', x.texto);
    roteiro[x.fala] = { texto: ok ? x.texto : x.fala, estilo: x.estilo };
  }
}
const tmp = await mkdtemp(join(tmpdir(), 'voz-'));
const duracao = async (f) => {
  const { stderr } = await run(FF, ['-i', f, '-f', 'null', '-'], { windowsHide: true });
  const m = [...stderr.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].pop();
  return m[1] * 3600 + m[2] * 60 + +m[3];
};
// freio de custo: MAX_GRAVACOES=n muda o limite
const MAX = Number(process.env.MAX_GRAVACOES || 300);
let feitas = 0, segundos = 0;
async function gravar(t, tentativa) {
  if (++feitas > MAX) throw new Error(`limite de ${MAX} gravações atingido; rode de novo para continuar`);
  const { texto, estilo } = daLetra.has(t) ? { texto: `Letra <short pause> ${t}.`, estilo: 'cheerful preschool teacher, very clear careful diction, the last word slow and precise' } : curta(t) ? { texto: t.replace(/[!.]?$/, '!'), estilo: 'one quick, punchy, joyful word' } : roteiro[t];
  const v = elenco[quem(t)], r = 2 ** (v.tom / 12);
  const j = await post('interactions', { model: TTS, input: [{ type: 'user_input', content: [{ type: 'text', text: daLetra.has(t) ? texto : carioca(texto), annotations: [{ type: 'speech_metadata', style: estilo }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: v.voz }] } });
  const a = j.steps.filter((s) => s.type === 'model_output').flatMap((s) => s.content).filter((c) => c.type === 'audio').pop();
  const id = createHash('sha1').update(t).digest('hex').slice(0, 12), wav = join(tmp, `${id}-${tentativa}.wav`), limpo = join(tmp, `${id}-${tentativa}-l.wav`);
  const bruto = Buffer.from(a.data, 'base64');
  await writeFile(wav, bruto);
  segundos += (bruto.length - 44) / 48000;
  const apara = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03';
  await run(FF, ['-y', '-loglevel', 'error', '-i', wav, '-af', `${apara},areverse,${apara},areverse`, limpo], { windowsHide: true });
  // números cabem no segundo da contagem; frases longas demais para o tamanho aceleram um pouco
  const d = await duracao(limpo), limite = curta(t) ? 0.8 : 1.4 + t.length * 0.09, k = Math.max(1, Math.min(curta(t) ? 2 : 1.25, d / limite));
  const mp3 = new URL(`${id}.mp3`, DIR);
  await run(FF, ['-y', '-loglevel', 'error', '-i', limpo, '-af', `asetrate=${Math.round(24000 * r)},aresample=24000,atempo=${(k / r).toFixed(4)},loudnorm=I=-16:TP=-1.5:LRA=11`, '-ar', '24000', '-ac', '1', '-b:a', '40k', '-map_metadata', '-1', fileUrl(mp3)], { windowsHide: true });
  return { id, d: d / k, chia: chiado(bruto) };
}
const fileUrl = (u) => decodeURIComponent(u.pathname).replace(/^\/([A-Z]:)/i, '$1');
function parecido(a, b) {
  const l = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let q = l[0]; l[0] = i; for (let k = 1; k <= b.length; k++) { const x = l[k]; l[k] = Math.min(l[k] + 1, l[k - 1] + 1, q + (a[i - 1] === b[k - 1] ? 0 : 1)); q = x; } }
  return 1 - l[b.length] / Math.max(a.length, b.length, 1);
}
async function conferir(t, id) {
  if (daLetra.has(t)) return conferirLetra(t, id);
  const data = (await readFile(new URL(`${id}.mp3`, DIR))).toString('base64');
  const { texto } = await perguntar([{ inlineData: { mimeType: 'audio/mpeg', data } }, { text: 'Transcreva em português do Brasil só as palavras ditas, sem risos nem ruídos. Responda {"texto": "..."}' }]);
  return { ouvido: texto, nota: parecido(letras(t), letras(texto || '')) };
}
// letra: precisa ser reconhecida sozinha, sem dizer à escuta qual era a esperada
async function conferirLetra(t, id) {
  const data = (await readFile(new URL(`${id}.mp3`, DIR))).toString('base64');
  const { nome } = await perguntar([{ inlineData: { mimeType: 'audio/mpeg', data } }, { text: `O áudio diz "letra" e o nome de uma letra em português do Brasil. Qual é? Opções: ${LETRAS.join(', ')}. Responda {"nome": "..."}, ou {"nome": "?"} se não estiver claro.` }]);
  return { ouvido: nome, nota: nome === t ? 1 : 0 };
}
async function emParalelo(l, n, fn) { const fila = [...l]; await Promise.all(Array.from({ length: n }, async () => { while (fila.length) await fn(fila.shift()); })); }

const ic = process.argv.indexOf('--conferir');
if (ic > 0) {
  const quais = process.argv[ic + 1] === 'tudo' ? Object.keys(indice) : process.argv[ic + 1].split('|');
  await emParalelo(quais, 4, async (t) => { const c = await conferir(t, indice[t].replace('.mp3', '')); if (c.nota < 0.85) console.log(t, '|', c.ouvido, '|', c.nota.toFixed(2)); });
  console.log(quais.length, 'conferidas');
  process.exit(0);
}
const i = process.argv.indexOf('--refazer'), refazer = new Set(i > 0 ? process.argv[i + 1].split('|') : []);
if (refazer.has('tudo')) for (const t of todasAsFalas()) refazer.add(t);
if (refazer.has('letras')) for (const t of LETRAS) refazer.add(t);
const todas = todasAsFalas().filter((t) => t.trim());
for (const t of Object.keys(indice)) if (!todas.includes(t) || refazer.has(t)) delete indice[t];
for (const t of refazer) if (process.argv.includes('--redirigir')) delete roteiro[t];
const faltam = todas.filter((t) => !indice[t]);
const semDirecao = faltam.filter((t) => !curta(t) && !roteiro[t]);
for (let k = 0; k < semDirecao.length; k += 25) await dirigir(semDirecao.slice(k, k + 25));
for (const t of semDirecao) roteiro[t] ??= { texto: t, estilo: 'exaggerated, joyful children\'s theater' };
await salvar(ROTEIRO, roteiro);
const duvidas = [];
await emParalelo(faltam, 6, async (t) => {
  // letras: a primeira reconhecida. Demais: entre as tomadas fiéis ao texto, a que mais chia o S.
  const temS = !daLetra.has(t) && carioca(t) !== t;
  let melhor = null, fieis = 0;
  for (let n = 0; n < 3; n++) {
    const g = await gravar(t, n), c = await conferir(t, g.id), fiel = c.nota >= 0.85, pontos = fiel ? 1 + (temS ? g.chia : 0) : c.nota;
    if (!melhor || pontos > melhor.pontos) melhor = { ...g, ...c, pontos, dados: await readFile(new URL(`${g.id}.mp3`, DIR)) };
    if (fiel && (!temS || g.chia >= 0.25 || ++fieis >= 2)) break;
  }
  await writeFile(new URL(`${melhor.id}.mp3`, DIR), melhor.dados);
  indice[t] = `${melhor.id}.mp3`;
  if (melhor.nota < 0.85) duvidas.push([t, melhor.ouvido, melhor.nota.toFixed(2)]);
  await salvar(INDICE, indice);
});
let bytes = 0; for (const f of Object.values(indice)) bytes += (await stat(new URL(f, DIR))).size;
console.log(`${faltam.length} gravadas, ${Object.keys(indice).length} no índice, ${(bytes / 1024).toFixed(0)} KB`);
console.log(`${feitas} gravações, ${segundos.toFixed(0)} s de áudio gerado`);
console.log('para conferir de ouvido:', duvidas.length); for (const d of duvidas) console.log(' ', d.join(' | '));
