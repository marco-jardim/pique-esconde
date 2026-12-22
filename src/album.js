/* Álbum de figurinhas: o que já foi achado (S.album), a tela e a figurinha que voa. */
import {$,pick,rnd,mkCanvas} from './util.js';
import {miss} from './sprites/missions.js';
import {ATIVAS,NOMES} from './missions.js';
import {S,saveS,sfx,speak,wake} from './audio.js';
import {VIEW} from './state.js';
import {surprise,SURPRISES} from './sprites/surprises.js';
import {IDS,anchorX} from './surprises.js';
import {jingle} from './jingles.js';
import {cartao,folha,ponto} from './tiles.js';
import {figurinha as figurinhaChefao} from './sprites/chefao.js';
import {CHEFAO} from './falas.js';

export const FIGS=[...IDS,...ATIVAS,'chefao'],POR_PAGINA=6;
export const achadas=()=>Array.isArray(S.album)?S.album.filter(id=>FIGS.includes(id)):[];
export function guardar(id){const a=achadas();if(a.includes(id)||!FIGS.includes(id))return false;S.album=[...a,id];saveS();return true}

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
// figurinhas das missões: capa e animação tiradas dos sprites delas
const MFIG={
  formigas:['formiga',['parada',0],['andando',0],['andando',1]],
  besouros:['besouroAzul',['parado',0],['andando',0],['andando',1]],
  tatu:['tatu',['parado',0],['correndo',0],['correndo',1]],
  robozinho:['robozinho',['feliz',0],['feliz',1],['tchau',0]],
  rodas:['rodaG',['parada',0]],
  pegadas:['ninho',['festa',0],['festa',1]],
  cristais:['cristal',['aceso',0],['aceso',1]]
};
// as missões novas usam os desenhos próprios
const NOVAS={labirinto:()=>[folha()],letra:()=>[cartao('A'),cartao('A','#ffd23f')],nome:()=>[cartao('N'),cartao('N','#ffd23f')],
  quantos:()=>[cartao(3),cartao(3,'#ffd23f')],pedras:()=>[cartao(1,'#c3c9d4'),cartao(2,'#c3c9d4')],traco:()=>[ponto('#ffd23f'),ponto('#fff6e2')]};
let SOMBRA=null,REI=null;
// o lagartão de coroa, com um quadro que dá um pulinho
function rei(){
  if(!REI){const c=figurinhaChefao().canvas(),p=mkCanvas(c.width,c.height+3),q=mkCanvas(c.width,c.height+3);
    p.getContext('2d').drawImage(c,0,3);q.getContext('2d').drawImage(c,0,0);REI=[solto(p),solto(q)]}
  return REI;
}
// a sombra é o lagartão pintado de uma cor só
function sombra(){
  if(!SOMBRA)SOMBRA=surprise('lagartao').frames.acenando.map(f=>{
    const c=mkCanvas(f.w,f.h),x=c.getContext('2d');x.drawImage(f.c,0,0);
    x.globalCompositeOperation='source-in';x.fillStyle='#3d3f9a';x.fillRect(0,0,f.w,f.h);return c});
  return SOMBRA;
}
const solto=c=>({c,w:c.width,h:c.height,dx:-Math.round(c.width/2)});
function quadros(id){
  if(IDS.includes(id)){
    const f=surprise(id).frames,q=([e,i])=>({c:f[e][i].c,w:f[e][i].w,h:f[e][i].h,dx:anchorX(id,e,i)});
    return{capa:q(CAPA[id]),anim:ANIM[id].map(q)};
  }
  if(id==='chefao'){const l=rei();return{capa:l[0],anim:[l[0],l[1],l[0],l[1],l[0],l[1]]}}
  if(id==='sombra'){const l=sombra().map(solto);return{capa:l[0],anim:[l[0],l[1],l[0],l[1]]}}
  if(NOVAS[id]){const l=NOVAS[id]().map(solto);return{capa:l[0],anim:l.concat(l)}}
  const[s,capa,...resto]=MFIG[id],q=([e,i])=>solto(miss(s).frames[e][i]);
  return{capa:q(capa),anim:(resto.length?resto:[capa]).map(q)};
}
const URLS=new WeakMap();
const url=c=>{let u=URLS.get(c);if(!u){u=c.toDataURL();URLS.set(c,u)}return u};

// desenha o quadro na figurinha, com a base no chão e o corpo no centro, numa escala única por figurinha
const BOX={w:66,h:54};
function quadro(img,id,b){
  const f=quadros(id);let mw=0,mh=0;
  for(const q of f.anim.concat(f.capa)){mw=Math.max(mw,q.w);mh=Math.max(mh,q.h)}
  const k=Math.min(1.5,BOX.w/mw,BOX.h/mh);
  img.src=url(b.c);
  img.style.width=`calc(var(--u)*${b.w*k})`;img.style.height=`calc(var(--u)*${b.h*k})`;
  img.style.left=`calc(50% + var(--u)*${b.dx*k})`;
}

let anim=null,pagina=0;
const nome=id=>SURPRISES[id]?SURPRISES[id].nome:id==='chefao'?'LAGARTÃO REI':NOMES[id];
function tocar(id,img){
  wake();
  if(!achadas().includes(id)){sfx.shake();return}
  if(anim)quadro(anim.img,anim.id,quadros(anim.id).capa);
  anim={id,img,t:0,i:-1};
  if(SURPRISES[id]){jingle(id);speak(SURPRISES[id].fala,true)}
  else{jingle('figurinha');speak(id==='chefao'?CHEFAO.figurinha:NOMES[id].toLowerCase(),true)}
}
export function virar(d){const n=Math.ceil(FIGS.length/POR_PAGINA);renderAlbum((pagina+d+n)%n)}
export function renderAlbum(p=pagina){
  const grid=$('albGrid'),tem=achadas(),completo=FIGS.every(id=>tem.includes(id));anim=null;grid.textContent='';
  pagina=p;grid.dataset.page=p;
  for(const id of FIGS.slice(p*POR_PAGINA,(p+1)*POR_PAGINA)){
    const ok=tem.includes(id),b=document.createElement('button'),box=document.createElement('span'),img=document.createElement('img');
    b.type='button';b.className=ok?'fig':'fig falta';b.dataset.id=id;b.setAttribute('aria-label',ok?nome(id):'FALTA ACHAR');
    img.alt='';quadro(img,id,quadros(id).capa);box.appendChild(img);b.appendChild(box);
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
  const fig=$('fig'),capa=quadros(id).capa;fig.src=url(capa.c);
  voo={t:0,x,y,w:capa.w};
  fig.hidden=false;$('albIcon').hidden=false;mover();
  jingle('figurinha');speak('Figurinha nova!',true);
}
function mover(){
  const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,p=calmo?1:Math.min(1,Math.max(0,voo.t-.3)/.9),k=p*p*(3-2*p);
  const s=$('fig').style,U=VIEW.U,tx=VIEW.W-14,ty=36;
  s.left=(voo.x+(tx-voo.x)*k)*U+'px';s.top=(voo.y+(ty-voo.y)*k-Math.sin(p*Math.PI)*24)*U+'px';
  s.width=(voo.w+(14-voo.w)*k)*U+'px';
}
export function stepAlbum(dt){
  if(voo){voo.t+=dt;mover();if(voo.t>2){voo=null;$('fig').hidden=true;$('albIcon').hidden=true}}
  if(anim){anim.t+=dt;const f=quadros(anim.id),i=anim.t/.2|0;
    if(i!==anim.i){anim.i=i;quadro(anim.img,anim.id,f.anim[i]||f.capa);if(i>=f.anim.length)anim=null}}
}
