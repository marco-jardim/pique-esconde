/* Demonstração animada de cada missão (a mãozinha faz a ação uma vez), carimbo do fim com o prêmio
   e o objetivo em ícones no banner. Tudo com imagens reaproveitadas: nenhum canvas novo por quadro. */
import {$} from './util.js';
import {SPR} from './sprites/chars.js';
import {obj} from './sprites/spots.js';
import {MISC} from './sprites/misc.js';
import {miss} from './sprites/missions.js';
import {surprise} from './sprites/surprises.js';
import {platSprites} from './sprites/platform.js';
import {speak} from './audio.js';
import {progresso} from './missions.js';
import {DEMO,AGORA} from './falas.js';
import {cartao,barra,folha,ponto,certo,urlTile} from './tiles.js';
import {pix} from './sprites/disfarce.js';

export const DUR_DEMO=3.6;
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const q=(id,estado,i=0)=>miss(id).frames[estado][i];
const sur=(id,estado,i=0)=>surprise(id).frames[estado][i].c;
const bicho=id=>SPR[id].f[0];

// item: [desenho, [[t,x,y],...], {de,ate,k,troca:[[t,desenho]],escuro:ate quando}]; x é o meio e y a base, num palco de 180x110
const em=(c,x,y,o={})=>[c,[[0,x,y]],o];
const vai=(c,keys,o={})=>[c,keys,o];
const mao=keys=>[platSprites().mao,keys,{k:1.6,mao:true}];
const toca=(...alvos)=>{                       // [t,x,y] de cada toque
  const k=[[0,90,45]];
  for(const[t,x,y]of alvos)k.push([t-.2,x,y-8],[t,x,y],[t+.2,x,y-8]);
  return mao(k);
};
// primeira vez disfarçada: vira caixa, anda, o olho abre, congela e ganha o sinal de certo
function cenaDisfarce(){
  const anda=dy=>[[0,40,90+dy],[.8,40,90+dy],[2.2,100,90+dy]];
  const passos=Array.from({length:6},(_,i)=>[.8+i*.24,pix('pes'+(i+1)%2)]);
  return[
    em(bicho('gato'),40,90,{ate:.5}),em(pix('nuvem0'),40,100,{de:.4,ate:.8,k:1.2}),
    vai(pix('pes0'),anda(1),{troca:passos,de:.6,ate:2.2}),
    vai(obj('caixa').c,anda(-4),{de:.6,ate:2.2}),em(obj('caixa').c,100,90,{de:2.2}),
    vai(pix('olhos'),anda(-12),{de:.6,ate:2.2}),em(pix('fechados'),100,82,{de:2.2}),
    em(bicho('robo'),165,95),
    em(pix('olhoFechado'),140,55,{k:2,troca:[[1.6,pix('olhoMeio')],[2,pix('olhoAberto')]]}),
    toca([.8,100,80])
  ];
}
const CENAS={
  disfarce:cenaDisfarce,
  formigas:()=>[em(q('formigueiro','parado'),145,90),vai(q('formiga','parada'),[[0,35,88],[1.3,35,88],[2.9,120,88]],{k:1.6,troca:[[1.3,q('formiga','andando')]]}),toca([1,35,74])],
  besouros:()=>[em(q('florAzul','parada'),140,100,{troca:[[2.8,q('florAzul','festa')]]}),em(q('florVermelha','parada'),90,100),vai(q('besouroAzul','parado'),[[0,30,92],[1.3,30,92],[2.8,140,62]],{k:1.5}),toca([1,30,78])],
  tatu:()=>[...[[60,1.5],[100,2],[140,2.6]].map(([x,t])=>em(q('argola','girando'),x,88,{ate:t})),vai(q('tatu','parado'),[[0,20,90],[1,20,90],[2.9,165,90]],{troca:[[1,q('tatu','correndo')]]}),toca([1,165,60])],
  robozinho:()=>[...['luzVermelha','luzAzul','luzAmarela'].map((l,i)=>em(q(l,'apagada'),40+i*50,80,{troca:i<2?[[1+i*1.2,q(l,'acesa')],[1.6+i*1.2,q(l,'apagada')]]:[]})),toca([1,40,70],[2.2,90,70])],
  rodas:()=>[em(barra(130,3,'#fff6e2'),90,104),vai(q('rodaP','parada'),[[0,40,45],[.9,40,45],[1.3,45,100]]),vai(q('rodaM','parada'),[[0,140,45],[1.7,140,45],[2.1,90,100]]),vai(q('rodaG','parada'),[[0,90,45],[2.5,90,45],[2.9,135,100]]),toca([.9,40,40],[1.7,140,35],[2.5,90,30])],
  sombra:()=>[em(sur('lagartao','acenando'),90,48,{escuro:2.4,k:.7}),em(bicho('gato'),40,105),em(sur('lagartao','acenando'),90,105,{k:.7}),em(sur('ovo','inteiro'),145,105,{k:.8}),toca([2.2,90,88])],
  pegadas:()=>[...[[30,.5],[60,1.1],[90,1.7]].map(([x,t])=>em(q('pegada','parada'),x,88,{de:t})),em(q('ninho','vazio'),145,92,{troca:[[2.8,q('ninho','festa')]]}),mao([[0,30,60],[.6,30,75],[1.2,60,75],[1.8,90,75],[2.8,145,70]])],
  cristais:()=>[...[1,1.8,2.6].map((t,i)=>em(q('cristal','apagado'),40+i*50,85,{troca:[[t,q('cristal','aceso')]]})),toca([1,40,65],[1.8,90,65],[2.6,140,65])],
  labirinto:()=>[em(barra(100,4,'#2a6b2e'),80,66),em(barra(4,62,'#2a6b2e'),130,66),em(folha(),155,35),...[[30,62],[30,95],[65,95],[100,95],[150,95],[155,65]].map(([x,y],i)=>em(ponto('#ffd23f'),x,y,{de:.6+i*.35})),vai(bicho('formiga'),[[0,30,35],[.6,30,35],[1.3,30,100],[2.3,152,100],[2.9,155,45]]),mao([[0,30,15],[.6,30,20],[1.3,30,85],[2.3,152,85],[2.9,155,30]])],
  letra:()=>[em(bicho('gato'),90,48),...['G','X','O'].map((c,i)=>em(cartao(c),40+i*50,100,{k:1.4,troca:i?[]:[[2,cartao(c,'#ffd23f')]]})),toca([2,40,80])],
  nome:()=>[em(barra(24,3,'#fff6e2'),70,36),em(barra(24,3,'#fff6e2'),110,36),vai(cartao('L'),[[0,50,95],[1.1,50,95],[1.6,70,32]]),vai(cartao('U'),[[0,140,95],[2.2,140,95],[2.7,110,32]]),toca([1,50,78],[2.1,140,78])],
  quantos:()=>[em(bicho('gato'),65,48),em(bicho('gato'),115,48),...[1,2,3].map(n=>em(cartao(n),40+(n-1)*50,102,{k:1.4,troca:n===2?[[2.2,cartao(n,'#ffd23f')]]:[]})),toca([2.2,90,82])],
  pedras:()=>[...[1,2,3].map(n=>em(cartao(n,'#c3c9d4'),20+n*40,100,{k:1.2})),vai(bicho('coelho'),[[0,20,80],[.9,20,80],[1.3,60,76],[1.7,60,76],[2.1,100,76],[2.5,100,76],[2.9,140,76]]),toca([.9,60,80],[1.7,100,80],[2.5,140,80])],
  traco:()=>{
    const p=[[70,30],[70,55],[70,80],[70,105],[95,105],[120,105]];
    return[...p.map(([x,y],i)=>em(ponto('#fff6e2'),x,y,{k:1.6,troca:[[.6+i*.45,ponto('#ffd23f')]]})),mao([[0,70,10],...p.map(([x,y],i)=>[.6+i*.45,x,y-5])])];
  }
};
const premio=()=>[...['arbusto','pedra','barril'].map((t,i)=>em(obj(t).c,40+i*50,90)),vai(barra(34,86,'rgba(255,240,150,.55)'),[[0,40,90],[.5,40,90],[1,90,90],[1.6,140,90]]),
  ...[.5,1.1,1.7].map((t,i)=>em(MISC.x,40+i*50,45,{de:t,k:2.5})),em(certo(),90,40,{de:1.8,k:1.5})];

const px=v=>`calc(var(--u)*${v})`;
function montar(palco,itens){
  palco.textContent='';
  return itens.map(([,keys,o])=>{
    const im=document.createElement('img'),it={im,keys,o,c:null};im.alt='';
    if(o.mao)im.className='mao';
    palco.appendChild(im);return it;
  });
}
function mostrar(l,t){
  for(const it of l){
    const{im,keys,o}=it;
    let c=it.base;
    if(!c)c=it.base=it.desenho;
    for(const[quando,novo]of o.troca||[])if(t>=quando)c=novo;
    if(c!==it.c){it.c=c;const k=o.k||1;im.src=urlTile(c);im.style.width=px(c.width*k);im.style.height=px(c.height*k)}
    let i=0;while(i<keys.length-1&&t>=keys[i+1][0])i++;
    let[,x,y]=keys[i];
    const prox=keys[i+1];
    if(prox&&!calmo()){const p=Math.max(0,Math.min(1,(t-keys[i][0])/(prox[0]-keys[i][0]||1)));x+=(prox[1]-x)*p;y+=(prox[2]-y)*p}
    const k=o.k||1,w=c.width*k,h=c.height*k;
    // a ponta do dedo da mãozinha fica em (x,y)
    im.style.left=px(x-(o.mao?w*.3:w/2));im.style.top=px(y-h);
    im.hidden=t<(o.de||0)||(o.ate!==undefined&&t>=o.ate);
    im.classList.toggle('escuro',o.escuro!==undefined&&t<o.escuro);
  }
}
const preparar=(palco,itens)=>{const l=montar(palco,itens);l.forEach((it,i)=>{it.desenho=itens[i][0]});mostrar(l,0);return l};

let D=null,C=null;
export function abrirDemo(id,fim){
  $('demo').hidden=false;$('demo').dataset.id=id;
  D={t:0,fim,l:preparar($('dPalco'),[...CENAS[id](),em(certo(),160,28,{de:3})])};
  if(DEMO[id]){speak(DEMO[id],true);speak(AGORA,true)}   // a do disfarce não tem fala
}
export function fecharDemo(){D=null;$('demo').hidden=true;$('dPalco').textContent=''}
export function pularDemo(){if(!D)return false;const f=D.fim;fecharDemo();f();return true}
export function carimbar(){$('carimbo').hidden=false;C={t:0,l:preparar($('cPalco'),premio())}}
export function fecharCarimbo(){C=null;$('carimbo').hidden=true;$('cPalco').textContent=''}
export function stepDemo(dt){
  if(C){C.t+=dt;mostrar(C.l,C.t);if(C.t>2.6)fecharCarimbo()}
  if(!D)return;
  D.t+=dt;mostrar(D.l,D.t);
  if(D.t>=($('demo').dataset.id==='disfarce'?4:DUR_DEMO))pularDemo();
}

/* ---- objetivo em ícones no banner: um por passo, aceso quando feito, e o destino */
const OBJ={
  formigas:()=>[q('formiga','parada'),q('formigueiro','parado')],
  besouros:()=>[q('besouroAzul','parado'),q('florAzul','parada')],
  tatu:()=>[q('argola','girando'),q('tatu','parado')],
  robozinho:()=>[q('luzAmarela','acesa'),q('robozinho','feliz')],
  rodas:()=>[q('rodaM','parada'),sur('caminhao','caminhao')],
  sombra:()=>[ponto('#ffd23f'),sur('lagartao','acenando')],
  pegadas:()=>[q('pegada','parada'),q('ninho','vazio')],
  cristais:()=>[q('cristal','aceso'),null],
  labirinto:()=>[ponto('#ffd23f'),folha()],
  letra:()=>[ponto('#ffd23f'),cartao('A')],
  nome:()=>[null,null],
  quantos:()=>[ponto('#ffd23f'),cartao(3)],
  pedras:()=>[ponto('#c3c9d4'),null],
  traco:()=>[ponto('#ffd23f'),null]
};
let chave='';
export function objetivo(m){
  const el=$('bObj'),[n,total]=m?progresso(m):[0,0],k=m?m.id+n+'/'+total:'';
  if(k===chave)return;
  chave=k;el.textContent='';el.hidden=!m;$('banner').classList.toggle('missao',!!m);
  if(!m){el.removeAttribute('aria-label');return}
  el.setAttribute('aria-label',n+' de '+total);
  const[passo,fim]=OBJ[m.id]();
  const poe=(c,on)=>{const im=document.createElement('img');im.alt='';im.src=urlTile(c);if(!on)im.className='apagado';el.appendChild(im)};
  for(let i=0;i<total;i++)poe(m.id==='nome'?cartao(m.letras[i].c):passo,i<n);
  if(fim)poe(fim,true);
}
