/* Pulinho no mapa: só enfeite (sombra, som e poeira). Não muda colisão nem revela esconderijo. */
import {$} from './util.js';
import {tone,wake} from './audio.js';
import {G} from './state.js';
import {human} from './rounds.js';

const DUR=.55,ALT=16;
export function hop(a){
  if(!a||a.hop!=null||(a.disf&&G.disf?.at.fase!=='distraido'))return false;   // disfarçada, só pula sem ele olhar
  a.hop=0;tone(392,.16,'square',.05,0,1.9);return true;
}
export function stepHop(dt){
  const b=$('bPulo'),some=!human();
  if(b.hidden!==some)b.hidden=some;
  for(const a of G.actors){
    if(a.hop==null)continue;
    if(G.busy||G.trans){a.hop=null;a.z=0;continue}      // outra cena assumiu o bichinho
    a.hop+=dt;
    if(a.hop<DUR){a.z=Math.sin(a.hop/DUR*Math.PI)*ALT;continue}
    a.hop=null;a.z=0;tone(150,.05,'triangle',.07);
    G.parts.push({kind:'po',area:a.area,x:a.x,y:a.y,t:0});
  }
}
const botao=$('bPulo');
botao.addEventListener('pointerdown',e=>{e.preventDefault();wake();hop(human())});
botao.addEventListener('click',e=>{if(!e.detail){wake();hop(human())}});   // leitor de tela e outros sem ponteiro
botao.addEventListener('contextmenu',e=>e.preventDefault());
