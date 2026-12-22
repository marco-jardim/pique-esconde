/* O ritmo ligado ao jogo: perfil guardado, o que a criança termina ou larga, a estreia de cada
   novidade e os dois botões do adulto. Nada sai do aparelho. */
import {$} from './util.js';
import {S,saveS,sfx,speak,wake} from './audio.js';
import {X,G,isCpu} from './state.js';
import * as R from './ritmo.js';
import {surprisesIn} from './scenes.js';
import {pausado} from './narrador.js';
import {RITMO,FIXAS} from './falas.js';

let salvo;
try{salvo=localStorage.getItem('pique-esconde')}catch{salvo=null}       // sem armazenamento, é aparelho novo
S.ritmo=R.carregar(S.ritmo,salvo!==null);

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const EM_CURSO=['cover','hiding','hidden','count','seeking','turma'];
const procurando=()=>!!G.seeker&&!isCpu(G.seeker.char);
const amostra=d=>({s:Math.round(G.buscaT),q:G.spots.length?G.tries/G.spots.length:0,a:G.ajudas,d});

export function gostou(id,ev,cedo){R.marcar(S.ritmo,id,ev,cedo);saveS()}
export const pesoDe=id=>R.peso(S.ritmo,id);
// partida terminada: qualquer modo conta; a dificuldade só olha quando é a criança (ou a família) procurando
export function terminou(modo,acabou=false){
  R.terminar(S.ritmo,modo||G.mode,!modo&&!G.turma&&procurando()?amostra(acabou?1:0):null);saveS();
}
// saiu no meio (X, casa, Esc, botão do controle)
export function abandonou(){
  const r=S.ritmo,m=G.modo,mis=G.mis,c=G.sur?.cena;
  let mudou=false;
  const larga=(id,cedo)=>{R.marcar(r,id,'a',cedo);mudou=true};
  if(mis&&['demo','ativa','pausa'].includes(mis.fase))larga(mis.id,mis.t<15);
  if(c&&!c.curta)larga(c.it.id,true);
  if(m){if(!m.n)larga(m.id,m.t<15)}
  else if(G.run&&EM_CURSO.includes(G.state)){
    larga(G.mode,G.buscaT<15);
    if(G.state==='seeking'&&!G.turma&&procurando()&&G.buscaT>=5)R.desempenho(r,amostra(1));
  }
  if(mudou)saveS();
}

/* ---- estreia: um brilho curto na novidade e, quando há, uma fala */
const FALA={frutas:FIXAS.contar,surpresas:RITMO.surpresas,noite:RITMO.noite,grandes:RITMO.grandes};
const BOTAO={disfarce:'bDisf',missoes:'mSim'};
const jogando=()=>G.state==='hiding'||G.state==='seeking';
const CABE={
  gracas:()=>jogando(),
  frutas:()=>G.state==='seeking'&&!!G.fruits&&procurando(),
  surpresas:()=>jogando()&&G.sur.itens.length>0,
  disfarce:()=>!$('bDisf').hidden,
  missoes:()=>G.mis?.fase==='oferta',
  noite:()=>jogando()&&!!G.lvl.night,
  grandes:()=>jogando()&&G.lvl.ajuste?.faseMin===2
};
export function novoRitmo(){
  G.brilho=null;G.estreou=false;G.buscaT=0;G.ajudas=0;G.dicaEm=R.GRAUS[R.MEDIO].dica;
  for(const id of Object.values(BOTAO))$(id).classList.remove('estreia');
}
function estrear(dt){
  const b=G.brilho;
  if(b){if((b.t-=dt)<=0){G.brilho=null;for(const id of Object.values(BOTAO))$(id).classList.remove('estreia')}return}
  if(G.estreou||G.modo)return;
  const id=R.pendente(S.ritmo,k=>CABE[k]());if(!id)return;
  G.estreou=true;R.viu(S.ritmo,id);saveS();
  G.brilho={id,t:4};
  if(BOTAO[id])$(BOTAO[id]).classList.add('estreia');
  if(FALA[id])speak(FALA[id],true);
}
function cintila(x,y){
  const r=calmo()?3:2+Math.round(Math.abs(Math.sin(G.time*5+x))*3);
  x=Math.round(x);y=Math.round(y);
  X.fillStyle='#ffd23f';X.fillRect(x-r,y-1,r*2+1,3);X.fillRect(x-1,y-r,3,r*2+1);
  X.fillStyle='#ffffff';X.fillRect(x-r+1,y,r*2-1,1);X.fillRect(x,y-r+1,1,r*2-1);
}
// por cima do mundo, em coordenadas do mapa
export function ritmoTopo(A){
  const b=G.brilho;if(!b)return;
  if(b.id==='gracas')for(const s of A.spots)cintila(s.x+s.w/2,s.y-s.h);
  else if(b.id==='surpresas')for(const it of surprisesIn(A.id))cintila(it.x+it.w/2,it.y-it.h);
  else if(b.id==='frutas'&&G.fruits&&A.id===0)for(const f of G.fruits.items)if(!f.got)cintila(f.x+7,f.y-12);
}

/* ---- opções do adulto */
const poucos=$('oRitmo'),zero=$('oZero'),SEGURA=2000;
let desde=0,dedo=false,tecla=false,travado=false;
function rotulos(){
  const tudo=S.ritmo.tudo;
  poucos.setAttribute('aria-label',tudo?'Tudo liberado':'Novidades aos poucos');poucos.dataset.tudo=tudo?'1':'0';
}
const anel=p=>{zero.querySelector('.anel').style.strokeDashoffset=100-p*100};
poucos.addEventListener('click',()=>{wake();sfx.sel();S.ritmo.tudo=!S.ritmo.tudo;saveS();rotulos();speak(S.ritmo.tudo?RITMO.tudo:RITMO.poucos)});
zero.addEventListener('pointerdown',e=>{if(!(e.button>0)){wake();dedo=true}});
zero.addEventListener('pointerleave',()=>{dedo=false});
zero.addEventListener('contextmenu',e=>e.preventDefault());
for(const ev of['pointerup','pointercancel'])addEventListener(ev,()=>{dedo=false});
const acao=e=>e.key===' '||e.key==='Enter';
addEventListener('keydown',e=>{if(acao(e))tecla=true});
addEventListener('keyup',e=>{if(acao(e))tecla=false});
addEventListener('blur',()=>{dedo=tecla=false});
// toque longo de 2 s (dedo, tecla ou botão do controle segurados) recomeça do zero
function segurar(pad){
  const escolhido=zero.classList.contains('sel')||document.activeElement===zero;
  const sobre=!$('config').hidden&&(dedo||((tecla||pad)&&escolhido));
  if(!sobre){if(desde){desde=0;anel(0)}travado=false;return}
  if(travado)return;
  desde||=performance.now();
  const p=Math.min(1,(performance.now()-desde)/SEGURA);
  anel(p);
  if(p<1)return;
  travado=true;desde=0;anel(0);
  R.recomecar(S);saveS();rotulos();sfx.found();speak(RITMO.zero);
}
rotulos();

/* ---- a cada quadro; pad: o botão de ação do controle está apertado */
export function stepRitmo(dt,pad){
  segurar(pad);
  if(!G.world||!G.sur)return;
  if(G.state==='seeking'&&procurando()&&!G.busy&&!G.trans&&!pausado()&&!document.hidden)G.buscaT+=dt;
  estrear(dt);
}
