/* Painéis de labirinto, letra, quantos, pedras e traço. Recebem o contexto do painel aberto:
   {P, botao, apertou}. Arrastar o dedo vale como tocar, no labirinto e no traço. */
import {$} from './util.js';
import {speak} from './audio.js';
import {G} from './state.js';
import {SPR,ANIMALS} from './sprites/chars.js';
import {miss} from './sprites/missions.js';
import {alvo,numero} from './missions.js';
import {DIRS,visivel,vizinho} from './maze.js';
import {nomeDaLetra,pergunta,NOME_BICHO} from './letras.js';
import {FIXAS} from './falas.js';
import {folha,urlTile} from './tiles.js';

const sel=el=>{for(const b of $('mBotoes').children)b.classList.remove('sel');if(el&&G.input!=='ptr')el.classList.add('sel')};
const img=(c,cls)=>{const im=document.createElement('img');im.alt='';im.src=urlTile(c);if(cls)im.className=cls;return im};
const CARGA=[['formiga',()=>folha()],['besouro',()=>miss('florAzul').frames.parada[0]],['dino',()=>miss('ninho').frames.vazio[0]]];
let CTX=null;

function pintarLab(){
  const m=CTX.P.m,[bicho,meta]=CARGA[m.carga];
  for(const b of $('mBotoes').children){
    const k=+b.dataset.k;b.textContent='';
    b.classList.toggle('rastro',m.rastro.includes(k));
    if(k===m.pos)b.appendChild(img(SPR[bicho].f[0]));
    else if(k===m.fim)b.appendChild(img(meta()));
  }
}
export const MONTA_NOVOS={
  labirinto(ctx){
    CTX=ctx;const m=ctx.P.m,el=$('mBotoes');
    el.className='lab';el.style.setProperty('--col',m.lab.w);
    m.lab.abertas.forEach((bits,k)=>{
      const b=ctx.botao(k,'Caminho '+(k+1),ctx.apertou);b.className='casa';
      for(const[i,d]of DIRS.entries())if(!(bits&d.bit))b.classList.add('p'+i);
    });
    pintarLab();
  },
  letra(ctx){
    CTX=ctx;const m=ctx.P.m,q=m.rodadas[m.rodada],e=$('mCena');e.textContent='';$('mBotoes').textContent='';
    const im=img(SPR[q.bicho].f[0],'grande');im.alt=NOME_BICHO[q.bicho];e.appendChild(im);
    for(const c of q.opcoes){const b=ctx.botao(c,'Letra '+c,ctx.apertou);b.classList.add('letra');b.textContent=c}
    speak(pergunta(q.bicho),true);
  },
  quantos(ctx){
    CTX=ctx;const m=ctx.P.m,q=m.rodadas[m.rodada],e=$('mCena');e.textContent='';$('mBotoes').textContent='';
    const fila=document.createElement('div');fila.className='contar';
    const c=ANIMALS[(q.alvo+m.rodada)%ANIMALS.length];
    for(let i=0;i<q.alvo;i++)fila.appendChild(img(SPR[c].f[0]));
    e.appendChild(fila);
    for(const n of q.opcoes){const b=ctx.botao(n,'Número '+n,ctx.apertou);b.classList.add('letra');b.textContent=n}
  },
  pedras(ctx){
    CTX=ctx;const m=ctx.P.m,el=$('mBotoes');el.className='lago';
    for(const n of m.ordem)ctx.botao(n,'Pedra '+n,ctx.apertou).textContent=n;
    for(const b of el.children)b.className='pedra';
    const e=$('mCena');e.textContent='';e.appendChild(img(SPR[G.seeker.char].f[0],'grande'));
  },
  traco(ctx){
    CTX=ctx;const m=ctx.P.m,el=$('mBotoes');el.className='traco';el.setAttribute('data-glifo',m.glifo);
    m.pontos.forEach(([x,y],i)=>{const b=ctx.botao(i,'Ponto '+(i+1),ctx.apertou);b.className='pt';b.style.left=x+'%';b.style.top=y+'%'});
    proximoPonto();
  }
};
function proximoPonto(){
  const k=String(alvo(CTX.P.m));
  for(const b of $('mBotoes').children){b.classList.toggle('pulsa',b.dataset.k===k);if(b.dataset.k===k)sel(b)}
}
export const DEPOIS_NOVOS={
  labirinto(){pintarLab()},
  letra(res){speak(FIXAS.isso,true);if(res==='rodada')MONTA_NOVOS.letra(CTX)},
  quantos(res){speak(FIXAS.isso,true);if(res==='rodada')MONTA_NOVOS.quantos(CTX)},
  pedras(res,k,b){b.disabled=true;b.classList.add('pisada');speak(numero(+k),true);
    const e=$('mCena').firstChild;if(e)e.style.transform=`translateX(calc(var(--u)*${(CTX.P.m.n-CTX.P.m.total/2)*(100/CTX.P.m.total)}))`;
    if(G.input!=='ptr')sel($('mBotoes').querySelector('button:not(:disabled)'))},
  traco(res,k,b){b.classList.add('pisada');proximoPonto()}
};
// o que dizer a cada toque, certo ou não
export function falarToque(m,k){if(m.id==='letra')speak(nomeDaLetra(String(k)),true)}
// quantos: errou, conta junto acendendo um por um
export function contarJunto(P){P.conta={i:0,t:1.2};speak(FIXAS.contar,true)}
export function stepNovos(P,dt){
  const c=P.conta;if(!c)return;
  c.t-=dt;if(c.t>0)return;
  const l=$('mCena').firstChild.children;
  if(c.i<l.length){l[c.i].classList.add('aceso');speak(numero(++c.i),true);c.t=.9}
  else{P.conta=null;for(const im of l)im.classList.remove('aceso')}
}
// setas e direcional no labirinto: anda uma casa; devolve true quando a direção foi usada
export function direcaoLab(P,dx,dy){
  if(!P||P.m.id!=='labirinto')return false;
  const d=DIRS.find(d=>d.dx===dx&&d.dy===dy),m=P.m;
  if(d&&m.lab.abertas[m.pos]&d.bit)CTX.apertou(vizinho(m.lab,m.pos,d));
  return true;
}
let dedo=null;
const solta=()=>{dedo=null};
$('mBotoes').addEventListener('pointerdown',e=>{dedo=e.pointerId});
addEventListener('pointerup',solta);addEventListener('pointercancel',solta);
addEventListener('pointermove',e=>{
  if(dedo!==e.pointerId||!CTX||$('mPainel').hidden)return;
  const m=CTX.P.m;
  if(m.id==='labirinto'){
    // meia casa de tolerância: vale a casa visível mais perto do dedo, até uma casa do centro dela
    let k=null,perto=Infinity;
    for(const b of $('mBotoes').children){
      const r=b.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2),i=+b.dataset.k;
      if(d<perto&&d<=r.width&&(i===m.pos||visivel(m.lab,m.pos,i))){perto=d;k=i}
    }
    if(k!==null&&k!==m.pos)CTX.apertou(k);
  }else if(m.id==='traco'){
    const b=$('mBotoes').children[m.n];if(!b)return;
    const r=b.getBoundingClientRect();                       // tolerância larga
    if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<r.width*.75)CTX.apertou(m.n,b);
  }
});
