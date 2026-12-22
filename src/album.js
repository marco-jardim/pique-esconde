/* Álbum de figurinhas: o que já foi achado (S.album), a tela e a figurinha que voa. */
import {$,pick,rnd} from './util.js';
import {S,saveS,sfx,speak,wake} from './audio.js';
import {VIEW} from './state.js';
import {surprise,SURPRISES} from './sprites/surprises.js';
import {IDS,anchorX} from './surprises.js';
import {jingle} from './jingles.js';

export const achadas=()=>Array.isArray(S.album)?S.album.filter(id=>IDS.includes(id)):[];
export function guardar(id){const a=achadas();if(a.includes(id))return false;S.album=[...a,id];saveS();return true}

// sequências [estado, quadro]; a capa é o quadro parado da figurinha
const seq=(estado,...is)=>is.map(i=>[estado,i]);
const CAPA={cano:['espiando',2],blocoSurpresa:['cheio',0],lagartao:['acenando',0],caminhao:['robozao',0],ovo:['rachando',2],heroi:['espada',0]};
const ANIM={
  cano:[...seq('espiando',0,1,2,2,1,2,2,1,0),...seq('parado',0)],
  blocoSurpresa:[...seq('cheio',1),...seq('batido',0),...seq('moeda',0,1,2,3,0,1,2,3),...seq('vazio',0)],
  lagartao:[...seq('subindo',0,1,2),...seq('acenando',0,1,0,1),...seq('soprando',0,1,2,2)],
  caminhao:[...seq('caminhao',0),...seq('transformando',0,1,2,3),...seq('robozao',0,1,0,1,0,1)],
  ovo:[...seq('inteiro',0),...seq('rachando',0,1,2,2),...seq('dinoFilhote',0,1,0,1)],
  heroi:[...seq('pose',0,0),...seq('espada',0,1,0,1),...seq('tchau',0,1,0,1)]
};
const URLS={};
const url=(id,e,i)=>URLS[id+e+i]||(URLS[id+e+i]=surprise(id).frames[e][i].c.toDataURL());

// desenha o quadro na figurinha, com a base no chão e o corpo no centro, numa escala única por surpresa
const BOX={w:66,h:54};
function quadro(img,id,e,i){
  const f=surprise(id).frames;let mw=0,mh=0;
  for(const q of ANIM[id].concat([CAPA[id]])){const b=f[q[0]][q[1]];mw=Math.max(mw,b.w);mh=Math.max(mh,b.h)}
  const k=Math.min(1.5,BOX.w/mw,BOX.h/mh),b=f[e][i];
  img.src=url(id,e,i);
  img.style.width=`calc(var(--u)*${b.w*k})`;img.style.height=`calc(var(--u)*${b.h*k})`;
  img.style.left=`calc(50% + var(--u)*${anchorX(id,e,i)*k})`;
}

let anim=null;
function tocar(id,img){
  wake();
  if(!achadas().includes(id)){sfx.shake();return}
  if(anim)quadro(anim.img,anim.id,...CAPA[anim.id]);
  anim={id,img,t:0,i:-1};jingle(id);speak(SURPRISES[id].fala);
}
export function renderAlbum(){
  const grid=$('albGrid'),tem=achadas(),completo=tem.length===IDS.length;anim=null;grid.textContent='';
  for(const id of IDS){
    const ok=tem.includes(id),b=document.createElement('button'),box=document.createElement('span'),img=document.createElement('img');
    b.type='button';b.className=ok?'fig':'fig falta';b.dataset.id=id;b.setAttribute('aria-label',ok?SURPRISES[id].nome:'FALTA ACHAR');
    img.alt='';quadro(img,id,...CAPA[id]);box.appendChild(img);b.appendChild(box);
    b.addEventListener('click',()=>tocar(id,img));grid.appendChild(b);
  }
  grid.classList.toggle('completo',completo);
  const fest=$('albFest');fest.textContent='';
  if(completo){
    sfx.found();
    for(let i=0;i<50;i++){const c=document.createElement('i');
      c.style.cssText=`left:${rnd(0,100)}%;background:${pick(['#ffd23f','#ff5a5a','#5ff0ff','#f7a8b8','#ffffff','#9be07a'])};animation-delay:${-rnd(0,3)}s;animation-duration:${rnd(2,4)}s`;
      fest.appendChild(c)}
  }
}

/* ---- figurinha nova voando até o ícone do álbum (x,y em pixels do jogo) */
let voo=null;
export function colar(id,x,y){
  const fig=$('fig');fig.src=url(id,...CAPA[id]);
  voo={t:0,x,y,w:surprise(id).frames[CAPA[id][0]][CAPA[id][1]].w};
  fig.hidden=false;$('albIcon').hidden=false;mover();
  jingle('figurinha');speak('Figurinha nova!');
}
function mover(){
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,p=calmo?1:Math.min(1,Math.max(0,voo.t-.3)/.9),k=p*p*(3-2*p);
  const s=$('fig').style,U=VIEW.U,tx=VIEW.W-14,ty=36;
  s.left=(voo.x+(tx-voo.x)*k)*U+'px';s.top=(voo.y+(ty-voo.y)*k-Math.sin(p*Math.PI)*24)*U+'px';
  s.width=(voo.w+(14-voo.w)*k)*U+'px';
}
export function stepAlbum(dt){
  if(voo){voo.t+=dt;mover();if(voo.t>2){voo=null;$('fig').hidden=true;$('albIcon').hidden=true}}
  if(anim){anim.t+=dt;const q=ANIM[anim.id],i=anim.t/.2|0;
    if(i!==anim.i){anim.i=i;quadro(anim.img,anim.id,...(q[i]||CAPA[anim.id]));if(i>=q.length)anim=null}}
}
