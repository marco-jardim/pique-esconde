/* Estado compartilhado, temporizadores e balões. */
import {$,clamp} from './util.js';
import {camera} from './world.js';
import {margens,tamanhos} from './bordas.js';

export const C=$('c'),X=C.getContext('2d'),stage=$('stage');
export const VIEW={W:0,H:0,U:4};   // tela: tamanho em pixels do jogo e ampliação (o mapa é a área atual)
export const G={state:'menu',mode:'2p',p:['gato','coelho'],turn:0,spots:[],hid:-1,tries:0,busy:false,time:0,gen:0,
  timers:[],tweens:[],parts:[],amb:[],actors:[],hider:null,seeker:null,hintT:0,arrowT:0,cnt:null,hover:null,keyHot:null,pickIdx:0,stepT:0,
  lvl:null,run:null,input:'ptr',toastT:0,
  world:null,bgs:new Map(),cam:{x:0,y:0},view:0,focus:null,trans:null,hold:null,pending:null,turbo:1,
  timer:null,fruits:null,fly:null,clue:null,clueN:0,clueT:0,hudH:0,mis:null,quadro:null,turma:null,modo:null,chefao:null,
  margem:null,brilho:null,estreou:false,buscaT:0,ajudas:0,dicaEm:13};
// botões de toque só aparecem para quem joga com o dedo; controle, teclado e mouse os escondem
const DEDO=matchMedia('(pointer:coarse)').matches;
export const toque=()=>stage.classList.contains('toque');
// os tamanhos seguem a tela, a orientação e o jeito de jogar
export function dimensionar(){
  const{alvo,teto}=tamanhos(VIEW.W*VIEW.U,VIEW.H*VIEW.U,toque());
  stage.style.setProperty('--alvo',alvo+'px');stage.style.setProperty('--teto',teto+'px');
}
export function usarToque(on){if(on===toque())return;stage.classList.toggle('toque',on);dimensionar()}
usarToque(DEDO);
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')usarToque(true);else if(!DEDO)usarToque(false)},true);
addEventListener('keydown',()=>{if(!DEDO)usarToque(false)},true);
const COM_BOTOES=['hiding','hidden','seeking','found'];
export const L={on:false,a:null,t:0};
export const keys={};
export const KD={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]};
export const isCpu=ch=>ch==='robo';

// a câmera segue G.focus; no menu fica parada no ponto de partida
export function follow(dt){
  if(!G.world||!VIEW.W)return;
  const f=G.focus||G.world.start;
  if(f.area!==G.view){G.view=f.area;dt=Infinity}
  G.margem=COM_BOTOES.includes(G.state)&&toque()?margens(VIEW.W,VIEW.H,VIEW.U,!!G.turma):null;   // no toque, a câmera passa da borda
  camera(G.cam,f,G.world.areas[G.view],VIEW.W,VIEW.H,dt,G.view===0?G.quadro:null,G.margem);
}
export function after(s,fn){G.timers.push({t:s,fn,gen:G.gen})}
export function tween(d,fn,done){G.tweens.push({t:0,d,fn,done,gen:G.gen})}
// balão só com símbolos: palavras viram um sinal e ficam no rótulo para leitor de tela
const simbolo=t=>!/\p{L}/u.test(t)?t:t.includes('?')?'?':'★!';
export function say(txt,a,dur){L.on=true;L.a=a;L.t=dur||1e9;const e=$('say');e.textContent=simbolo(txt);e.setAttribute('aria-label',txt);posSay()}
export function hush(){L.on=false;$('say').hidden=true}
export function posSay(){
  if(!L.on)return;const a=L.a,e=$('say'),U=VIEW.U;
  e.hidden=a.area!==G.view||!!G.trans;if(e.hidden)return;
  const half=e.offsetWidth/U/2+2;
  e.style.left=clamp(a.x-G.cam.x,half,VIEW.W-half)*U+'px';
  e.style.top=clamp(a.y-25-(a.z||0)-G.cam.y,Math.max(36,G.hudH+14),VIEW.H-4)*U+'px';
}
export function toast(txt,icone,dur=2.4){
  const e=$('toast'),im=document.createElement('img');im.src=icone;im.alt=txt;
  e.textContent='';e.appendChild(im);e.hidden=false;G.toastT=dur;
}
