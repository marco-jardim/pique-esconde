/* ------------------------------------------------------------------- som */
export const S={sound:true,hints:true,timer:0,fruits:true,missions:true};
try{Object.assign(S,JSON.parse(localStorage.getItem('pique-esconde')||'{}'))}catch{/* recurso opcional indisponível */}
S.album=[];                                  // as figurinhas recomeçam a cada vez que o jogo abre
export function saveS(){try{localStorage.setItem('pique-esconde',JSON.stringify(S))}catch{/* recurso opcional indisponível */}}
export let AC=null;
export function wake(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{AC=null}}
  if(AC&&AC.state!=='running'){try{const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}catch{/* recurso opcional indisponível */}}
}
export function tone(f,d,type='square',v=.07,when=0,slide=0){
  if(!AC||!S.sound)return;
  try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+when;
    o.type=type;o.frequency.setValueAtTime(f,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*slide),t+d);
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.03)}catch{/* recurso opcional indisponível */}
}
export const sfx={
  sel(){tone(660,.07);tone(880,.1,'square',.07,.07)},
  step(){tone(140,.03,'triangle',.05)},
  hide(){tone(620,.28,'square',.07,0,.35)},
  shake(){for(let i=0;i<5;i++)tone(i%2?300:370,.05,'square',.05,i*.08)},
  empty(){tone(310,.12,'triangle',.13);tone(210,.22,'triangle',.13,.12,.6)},
  found(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.15,'square',.08,i*.11))},
  count(n){tone(300+n*38,.12,'square',.07)},
  go(){tone(660,.1);tone(990,.32,'square',.08,.1)},
  hint(){[1200,1500,1200,1500].forEach((f,i)=>tone(f,.06,'square',.05,i*.09))}
};
export const NUM=['um','dois','três','quatro','cinco','seis','sete','oito','nove','dez'];
/* ------------------------------------------------------------------- voz */
// Cada fala toca o áudio gravado pelo elenco (assets/voz). Sem gravação, usa a voz do aparelho.
let INDICE={};
const BUF=new Map(),PASTA='assets/voz/',FILA_MAX=3;
let lido=Promise.resolve();                   // o índice das gravações chegou
try{lido=fetch(PASTA+'indice.json').then(r=>r.ok?r.json():{}).then(j=>{INDICE=j}).catch(()=>{INDICE={}})}catch{/* recurso opcional indisponível */}
function carregar(t){
  if(!BUF.has(t)){
    const p=fetch(PASTA+INDICE[t]).then(r=>{if(!r.ok)throw new Error('áudio '+r.status);return r.arrayBuffer()}).then(b=>AC.decodeAudioData(b));
    p.catch(()=>BUF.delete(t));BUF.set(t,p);
  }
  return BUF.get(t);
}
// logo depois do primeiro toque o áudio ainda está acordando: espera um pouco antes de desistir das gravações
const PACIENCIA=1200;
const acordado=()=>!!AC&&AC.state==='running';
function pronto(){
  const espera=new Promise(k=>setTimeout(k,PACIENCIA));
  const acorda=new Promise(k=>{
    if(!AC||acordado()){k();return}
    const ve=()=>{if(acordado()){AC.removeEventListener('statechange',ve);k()}};AC.addEventListener('statechange',ve);
  });
  return Promise.race([espera,Promise.all([lido,acorda])]);
}
// a voz pt-BR mais natural que o aparelho tiver
let VOZ=null;
const nota=v=>(/natural|neural/i.test(v.name)?8:0)+(/premium|enhanced|aprimorad/i.test(v.name)?6:0)+(/google|luciana|francisca|thalita/i.test(v.name)?3:0)+(/pt.br/i.test(v.lang)?20:0);
function escolherVoz(){VOZ=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>nota(b)-nota(a))[0]||null}
try{escolherVoz();speechSynthesis.addEventListener('voiceschanged',escolherVoz)}catch{/* recurso opcional indisponível */}

const fila=[];
let atual=null;                             // {t,rate,parar}
const avisa=(ev,t)=>dispatchEvent(new CustomEvent('voz',{detail:{ev,t}}));
function proxima(){
  atual=fila.shift()||null;if(!atual)return;
  const f=atual,fim=()=>{if(atual!==f)return;avisa('fim',f.t);proxima()};
  avisa('ini',f.t);
  pronto().then(()=>{
    if(atual!==f)return null;
    if(!INDICE[f.t]||!acordado()){doAparelho(f,fim);return null}
    return carregar(f.t);
  }).then(b=>{
    if(!b)return;
    if(atual!==f)return;
    const s=AC.createBufferSource();s.buffer=b;s.connect(AC.destination);s.onended=fim;
    f.parar=()=>{s.onended=null;s.stop()};s.start();
  }).catch(()=>{if(atual===f)doAparelho(f,fim)});
}
// a síntese do navegador nem sempre avisa quando termina: confere de tempos em tempos, com limite
function doAparelho(f,fim){
  try{
    const u=new SpeechSynthesisUtterance(f.t);u.lang='pt-BR';u.rate=f.rate;u.pitch=1.3;if(VOZ)u.voice=VOZ;
    speechSynthesis.speak(u);
    const limite=Date.now()+1500+f.t.length*120;
    const id=setInterval(()=>{if(Date.now()<limite&&(speechSynthesis.speaking||speechSynthesis.pending))return;clearInterval(id);fim()},60);
    f.parar=()=>{clearInterval(id);speechSynthesis.cancel()};
  }catch{fim()}
}
export function calar(){
  const f=atual;fila.length=0;atual=null;
  if(f){avisa('corte',f.t);if(f.parar)f.parar()}
}
// queue: espera a fala atual terminar em vez de cortar
export function speak(t,queue,rate=1.25){
  if(!S.sound)return;
  if(!queue)calar();
  fila.push({t,rate,parar:null});
  if(fila.length>FILA_MAX)fila.shift();     // fala velha demais já perdeu a hora
  if(!atual)proxima();
}
export const falando=()=>S.sound&&!!atual;
// contagem: fala mais rápida, para caber no segundo em que o número aparece
export const speakNum=n=>speak(NUM[n-1],!falando(),1.6);
export function prepararNumeros(){if(AC)for(const n of NUM)if(INDICE[n])carregar(n).catch(()=>{/* cai na voz do aparelho */})}
export const FOLGA=.8;                      // quanto a contagem espera a voz terminar, no máximo
