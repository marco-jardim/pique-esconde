/* Desenho do timer (lagarta e borboleta), das frutas e do contador. */
import {$,OL,mkCanvas} from './util.js';
import {SPR} from './sprites/chars.js';
import {fe,px} from './biomes.js';
import {MISC} from './sprites/misc.js';
import {FRUIT} from './sprites/fruits.js';
import {eaten,yawning} from './timer.js';
import {X,stage,G,VIEW,toque} from './state.js';
import {placar} from './bordas.js';

export const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// barra larga logo abaixo do banner
let P=placar(1,2,1,{timer:true});            // o lugar de cada parte neste quadro
const bar=()=>({...(P.timer||placar(VIEW.W,VIEW.H,VIEW.U,{timer:true}).timer),h:12});
export function timerHead(){const b=bar();return{x:b.x+20+(b.w-26)*(G.timer?eaten(G.timer):0),y:b.y+6}}

function drawTimer(){
  const b=bar(),h=timerHead(),hx=Math.round(h.x),end=b.x+b.w,calm=calmo();
  px(X,OL,b.x-1,b.y-1,b.w+2,b.h+2);px(X,'#fff6e2',b.x,b.y,b.w,b.h);
  // o que resta da folha, com a ponta arredondada
  const w=end-hx-3;
  if(w>0){px(X,'#3fa34a',hx,b.y+2,w,8);px(X,'#3fa34a',hx+w,b.y+4,2,4);px(X,'#9be07a',hx,b.y+5,w,1);
    for(let p=end-10;p>hx+4;p-=12){px(X,'#9be07a',p,b.y+4,2,1);px(X,'#9be07a',p,b.y+6,2,1)}}
  if(G.fly)return;   // já virou borboleta
  const sono=yawning(G.timer),abre=sono&&G.time%3<1.2;
  for(let i=3;i>0;i--){const bob=calm?0:Math.round(Math.sin(G.time*3+i)*.7);fe(X,hx-i*5,b.y+6+bob,4,4,OL);fe(X,hx-i*5,b.y+6+bob,3,3,i%2?'#9be07a':'#c8f08a')}
  fe(X,hx,b.y+5,6,6,OL);fe(X,hx,b.y+5,5,5,'#9be07a');
  px(X,OL,hx-2,b.y-3,1,3);px(X,OL,hx+2,b.y-3,1,3);
  for(const dx of[-2,2])px(X,OL,hx+dx-(sono?1:0),b.y+3,sono?3:1,sono?1:2);
  if(abre){fe(X,hx,b.y+8,2,2,OL);px(X,'#e86a7a',hx-1,b.y+8,2,1)}else px(X,OL,hx-1,b.y+8,3,1);
}
const larguraFrutas=()=>G.fruits.items.length*(FRUIT[G.fruits.kind].img.width+3)+3;
function drawCounter({x,y}){
  const F=G.fruits,f=FRUIT[F.kind],step=f.img.width+3,w=larguraFrutas();
  px(X,OL,x,y,w,15);
  for(let i=0;i<F.items.length;i++)X.drawImage(i<F.n?f.img:f.sil,x+3+i*step,y+2);
}
// "Cadê todo mundo?": a silhueta de quem falta; ao ser achado, ela se acende com um pulinho
const SOMBRA=new Map();                  // um desenho por bichinho, feito uma vez só
function silhueta(c){
  let s=SOMBRA.get(c);
  if(!s){s=mkCanvas(16,20);const x=s.getContext('2d');x.drawImage(SPR[c].f[0],0,0);x.globalCompositeOperation='source-in';x.fillStyle='#7d8aa0';x.fillRect(0,0,16,20);SOMBRA.set(c,s)}
  return s;
}
// só a cabecinha de cada um, para ocupar pouco
function drawTurma({x,y,passo}){
  const l=G.turma.lista;
  px(X,OL,x,y,l.length*passo+1,15);
  l.forEach((e,i)=>{
    const aceso=e.achado||e.apareceu,p=Math.min(1,(G.time-e.quando)/.6),z=aceso&&p<1&&!calmo()?Math.round(Math.sin(p*Math.PI)*6):0,cx=x+1+i*passo;
    if(aceso)px(X,'#ffd23f',cx,y+1,passo-1,13);
    X.drawImage(aceso?SPR[e.char].f[0]:silhueta(e.char),0,0,16,13,cx+Math.floor((passo-17)/2),y+1-z,16,13);
  });
}// camada de tela; G.hudH avisa aos balões e à seta até onde o alto está ocupado
export function drawHud(){
  const on=(G.state==='seeking'||G.state==='found')&&$('result').hidden;
  P=placar(VIEW.W,VIEW.H,VIEW.U,on?{toque:toque(),missao:G.mis?.fase==='ativa',timer:!!G.timer,turma:G.turma?G.turma.lista.length:0,frutas:G.fruits?larguraFrutas():0}:{});
  if(P.timer)drawTimer();
  if(P.frutas)drawCounter(P.frutas);
  if(P.turma)drawTurma(P.turma);
  G.placar=P;
  if(G.hudH!==P.h||!stage.style.getPropertyValue('--hud'))stage.style.setProperty('--hud',Math.max(24,P.h+4));
  G.hudH=P.h;
}export function drawFruit(f){
  const img=FRUIT[G.fruits.kind].img;
  fe(X,f.x,f.y,5,2,'rgba(25,30,60,.24)');
  X.drawImage(img,Math.round(f.x-img.width/2),Math.round(f.y-img.height+1-(calmo()?0:Math.abs(Math.sin(G.time*3+f.x))*2)));
}
// no mapa
export function drawFly(){
  const b=G.fly;if(!b||b.area!==G.view)return;
  const img=MISC.fly[calmo()?0:(G.time*7|0)%2];
  X.drawImage(img,Math.round(b.x-img.width),Math.round(b.y-img.height),img.width*2,img.height*2);
}
