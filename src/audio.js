/* ------------------------------------------------------------------- som */
export const S={sound:true,hints:true,timer:0,fruits:true,missions:true};
try{Object.assign(S,JSON.parse(localStorage.getItem('pique-esconde')||'{}'))}catch{/* recurso opcional indisponível */}
S.album=[];                                  // as figurinhas recomeçam a cada vez que o jogo abre
export function saveS(){try{localStorage.setItem('pique-esconde',JSON.stringify(S))}catch{/* recurso opcional indisponível */}}
export let AC=null;
export function wake(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch{AC=null}}
  if(AC&&AC.state==='suspended'){try{const p=AC.resume();if(p&&p.catch)p.catch(()=>{})}catch{/* recurso opcional indisponível */}}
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
// queue: espera a fala atual terminar em vez de cortar
// a voz pt-BR mais natural que o aparelho tiver
let VOZ=null;
const nota=v=>(/natural|neural/i.test(v.name)?8:0)+(/premium|enhanced|aprimorad/i.test(v.name)?6:0)+(/google|luciana|francisca|thalita/i.test(v.name)?3:0)+(/pt.br/i.test(v.lang)?20:0);
function escolherVoz(){VOZ=speechSynthesis.getVoices().filter(v=>/^pt/i.test(v.lang)).sort((a,b)=>nota(b)-nota(a))[0]||null}
try{escolherVoz();speechSynthesis.addEventListener('voiceschanged',escolherVoz)}catch{/* recurso opcional indisponível */}
export function speak(t,queue,rate=1.25){
  if(!S.sound)return;
  try{const u=new SpeechSynthesisUtterance(t);u.lang='pt-BR';u.rate=rate;u.pitch=1.3;if(VOZ)u.voice=VOZ;if(!queue)speechSynthesis.cancel();speechSynthesis.speak(u)}catch{/* recurso opcional indisponível */}
}
export const falando=()=>{try{return S.sound&&(speechSynthesis.speaking||speechSynthesis.pending)}catch{return false}};
// contagem: fala mais rápida, para caber no segundo em que o número aparece
export const speakNum=n=>speak(NUM[n-1],!falando(),1.6);
export const FOLGA=.8;                      // quanto a contagem espera a voz terminar, no máximo
