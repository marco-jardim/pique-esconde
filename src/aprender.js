/* Liga timer, pistas, frutas, dez-quadro e botões com ícone ao jogo. */
import {$} from './util.js';
import {S,sfx,NUM,speak} from './audio.js';
import {G,isCpu,toast} from './state.js';
import {stepTimer} from './timer.js';
import {kindAt,makeClue} from './clues.js';
import {parabens} from './fruits.js';
import {encosta} from './alcance.js';
import {SPR} from './sprites/chars.js';
import {TRAITS} from './sprites/traits.js';
import {ICONS,mancha} from './sprites/icons.js';
import {timeUp,confetti} from './rounds.js';
import {pausado,repetir} from './narrador.js';

/* ------------------------------------------------------- botões sem leitura */
export function setBtn(id,icon,txt){
  const b=$(id);let im=b.querySelector('img'),sp=b.querySelector('span');
  if(!im){b.textContent='';im=document.createElement('img');im.alt='';im.className='ic';sp=document.createElement('span');b.append(im,sp)}
  im.src=icon;sp.textContent=txt;b.setAttribute('aria-label',txt);
}
export function iconLabels(){
  setBtn('b2p',ICONS.dois,'2 JOGADORES');setBtn('bCpu',ICONS.robo,'COM O ROBÔ');
  setBtn('bNext',ICONS.trocar,'TROCAR');setBtn('bMenu',ICONS.casa,'MENU');setBtn('bHome',ICONS.casa,'MENU');
  setBtn('oHint',S.hints?ICONS.lampada:ICONS.semDica,'DICAS: '+(S.hints?'SIM':'NÃO'));
  setBtn('oSnd',S.sound?ICONS.som:ICONS.mudo,'SOM: '+(S.sound?'SIM':'NÃO'));
  setBtn('bSnd',S.sound?ICONS.som:ICONS.mudo,S.sound?'SOM':'MUDO');
  const t=S.timer===180?180:S.timer===90?90:0;
  setBtn('oTime',ICONS['t'+(t||180)],'TEMPO: '+{0:'NÃO',180:'LONGO',90:'CURTO'}[t]);
  for(const[id,on]of[['oHint',S.hints],['oSnd',S.sound],['oTime',t],['oFruit',S.fruits],['oMiss',S.missions]])$(id).classList.toggle('desl',!on);
  setBtn('oFruit',S.fruits?ICONS.frutas:ICONS.semFrutas,'FRUTAS: '+(S.fruits?'SIM':'NÃO'));
  setBtn('oMiss',S.missions?ICONS.missoes:ICONS.semMissoes,'MISSÕES: '+(S.missions?'SIM':'NÃO'));
}
// contagem: cada número acende uma bolinha
export function dezQuadro(n){[...$('dez').children].forEach((d,i)=>d.classList.toggle('on',i<n))}

/* ------------------------------------------------------------------ pistas */
export function hideClue(){G.clueT=0;$('clue').hidden=true}
// mostra e fala a pista atual; também serve para repetir (com missão, repete a instrução dela)
export function showClue(){
  if(repetir())return;
  const c=G.clue;if(!c||G.state!=='seeking')return;
  const el=$('clue');el.dataset.kind=c.kind;el.dataset.icon=c.icon||'';el.dataset.cor=c.cor||'';
  $('clueWho').src=SPR[c.quem||G.hider.char].url;$('clueIc').src=c.cor?mancha(c.hex):ICONS[c.icon];$('clueTxt').textContent=c.fala;
  el.hidden=false;G.clueT=4;sfx.hint();speak(c.fala,true);
}
export function giveHint(){
  const kind=kindAt(G.clueN++),s=G.spots[G.hid];
  G.ajudas++;
  if(G.turma)G.turma.ajudas++;
  if(kind==='espiar'){hideClue();s.hint=1.4;G.arrowT=3;sfx.hint();return}
  G.clue=makeClue(kind,G.world,s,TRAITS);if(G.turma)G.clue.quem=G.hider.char;   // a pista é sobre este, mesmo que a vez mude
  showClue();
}

/* ----------------------------------------------------------- a cada quadro */
function takeFruits(){
  const F=G.fruits,a=G.seeker;if(!F||F.done||a.area!==0)return;
  for(const f of F.items){
    if(f.got||!encosta(a,f,a.hop!=null?22:16))continue;   // no ar, o alcance é maior
    f.got=true;F.n++;sfx.count(F.n);speak(NUM[F.n-1],true);G.hintT=Math.min(G.hintT,8);
    if(F.n===F.items.length){const txt=parabens(F.kind,F.n);F.done=true;G.run.stars++;speak(txt,true);toast(txt,ICONS.frutas);confetti(0)}
  }
}
export function stepAprender(dt){
  if(G.clueT>0){G.clueT-=dt;if(G.clueT<=0)hideClue()}
  if(G.state!=='seeking'||isCpu(G.seeker.char))return;
  takeFruits();
  if(stepTimer(G.timer,dt,!G.busy&&!G.trans&&!G.sur.cena&&!pausado()&&!document.hidden))timeUp();
}
