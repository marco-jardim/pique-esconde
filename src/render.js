/* Tamanho da tela e desenho: mundo (deslocado pela câmera) e camadas de tela. */
import {clamp,mkCanvas} from './util.js';
import {SPR} from './sprites/chars.js';
import {obj} from './sprites/spots.js';
import {MISC} from './sprites/misc.js';
import {fe} from './biomes.js';
import {C,X,stage,G,VIEW,follow,dimensionar} from './state.js';
import {pathTo} from './world.js';
import {human} from './rounds.js';
import {drawHud,drawFruit,drawFly} from './hud.js';
import {surpriseList,surpriseLights} from './scenes.js';
import {missionList,missionLights,drawNarrador,alvoSeta} from './narrador.js';
import {drawPlat} from './platview.js';
import {desenharRobo,roboList,roboTopo} from './robo-cena.js';
import {desenharCorpo,gracaList,gracaLights} from './graca-cena.js';
import {desenharDisfarce,disfarceList,disfarceLights,disfarceTopo,disfarceTela} from './disfarce-cena.js';
import {desenharAmigo,quemEsta,turmaTopo,turmaTela} from './turma-cena.js';
import {ritmoTopo} from './ritmo-cena.js';
import {drawChefao} from './chefao-cena.js';

const SHADOW='rgba(25,30,60,.24)';
let NIGHT=null;

export function fit(){
  const vw=innerWidth,vh=innerHeight,land=vw>=vh;let w,h;
  if(land){h=180;w=clamp(Math.round(180*vw/vh),280,400)}else{w=180;h=clamp(Math.round(180*vh/vw),260,340)}
  let u=Math.min(vw/w,vh/h);const ui=Math.floor(u);if(ui>=2&&ui/u>.88&&devicePixelRatio<1.5)u=ui;          // em tela densa (celular, tablet) a fração não borra: preenche tudo
  // deitada, com ampliação inteira: mostra um pouco mais de mapa em vez de deixar moldura
  const inteiro=Math.floor(vh/180),alto=Math.floor(vh/inteiro);
  if(land&&inteiro>=3&&alto<=225&&vw/inteiro>=280){u=inteiro;h=alto;w=Math.min(412,Math.floor(vw/inteiro))}
  VIEW.U=u;stage.style.setProperty('--u',u+'px');stage.style.width=w*u+'px';stage.style.height=h*u+'px';
  if(w!==VIEW.W||h!==VIEW.H){VIEW.W=w;VIEW.H=h;C.width=w;C.height=h;NIGHT=mkCanvas(w,h);follow(Infinity)}
  dimensionar();
}

function shadow(x,y,rx,ry){fe(X,x,y,rx,ry,SHADOW)}
function drawActor(a){
  if(a.pose){shadow(a.x,a.y,7,2);desenharRobo(a);return}
  if(a.disf){desenharDisfarce(a);return}
  if(a.amigo){desenharAmigo(a);return}
  const s=SPR[a.char];let img=s.f[0],bob=0;
  if(a.cover)img=s.cover;
  else if(a.moving){const k=(a.t*9|0)%4;img=s.f[[0,1,0,2][k]];bob=k%2}
  else if(((G.time+a.ph)%3.2)<.13)img=s.blink;
  shadow(a.x,a.y,a.hop!=null&&a.z>5?4:6,2);
  X.drawImage(img,Math.round(a.x-8),Math.round(a.y-20-(a.z||0)-bob));
}
function drawSpot(s){
  const ox=s.shake>0||s.hint>0?(Math.sin(G.time*42)>0?1:-1):0;
  shadow(s.x,s.y,s.w/2-1,3);
  const q=s.hint>0&&(G.turma?quemEsta(s):G.hider);
  if(q){const k=Math.sin(Math.min(1,s.hint/1.4)*Math.PI),side=s.x<G.world.areas[s.area].w/2?1:-1;   // o bichinho espia pelo lado
    const hx=Math.round(s.x+side*(s.w/2-9+k*9)-8),hy=Math.round(s.y-21);
    X.drawImage(SPR[q.char].f[0],0,0,16,13,hx,hy,16,13);
    if(k>.5)X.drawImage(MISC.note,hx+(side>0?14:-7),hy-9)}
  if(desenharCorpo(s,ox))return;   // fazendo graça: aceso, em movimento e sem o X
  X.drawImage(s.checked?s.d:s.c,Math.round(s.x-s.w/2)+ox,Math.round(s.y-s.h+1));
  if(s.checked)X.drawImage(MISC.x,Math.round(s.x-3),Math.round(s.y-s.h-8));
}
function drawHouse(h){
  const o=G.world.areas;
  shadow(h.x,h.y,h.w/2-2,5);
  X.drawImage(obj(h.type).c,Math.round(h.x-h.w/2),Math.round(h.y-h.h+1),h.w,h.h);
  if(h.rooms.every(id=>o[id].spots.every(s=>s.checked)))X.drawImage(MISC.x,Math.round(h.x-7),Math.round(h.y-h.h-14),14,14);
}
// seta (o desenho aponta para baixo) virada na direção dx,dy, em coordenadas do contexto atual
function arrow(x,y,dx,dy,k){
  const w=MISC.arrow.width*k,h=MISC.arrow.height*k;
  X.save();X.translate(Math.round(x),Math.round(y));X.rotate(Math.atan2(dy,dx)-Math.PI/2);X.drawImage(MISC.arrow,-w/2,-h/2,w,h);X.restore();
}
// porta de cômodo: vão na parede, tapete e seta animada
function drawDoor(d){
  const side=d.dir[0],bob=Math.sin(G.time*6)*2;
  if(side){X.fillStyle='#3a2418';X.fillRect(side>0?d.x+6:d.x-12,d.y-30,6,36)}
  X.fillStyle='#2b1b2e';X.fillRect(d.x-(side?9:17),d.y-(side?10:7),side?18:34,side?20:14);
  X.fillStyle='#3fa34a';X.fillRect(d.x-(side?8:16),d.y-(side?9:6),side?16:32,side?18:12);
  arrow(d.x+side*bob,d.y+(side?0:bob-1),d.dir[0],d.dir[1],2);
}
function drawPart(p){
  if(p.kind==='conf'){X.fillStyle=p.c;X.fillRect(Math.round(p.x),Math.round(p.y),2,2);return}
  if(p.kind==='po'){if(p.t<.3){X.fillStyle='#fff6e2';for(const d of[-1,1])X.fillRect(Math.round(p.x+d*(5+p.t*30))-1,Math.round(p.y-2-p.t*10),2,2)}return}
  const f=(p.t*10|0)%2;let x=p.x,y=p.y;
  if(p.kind==='bird'||p.kind==='gull'){x+=p.dir*p.t*46;y-=p.t*34+Math.sin(p.t*12)*2}
  else if(p.kind==='fly'){x+=p.dir*p.t*14+Math.sin(p.t*9)*6;y-=p.t*22}
  else{const hop=p.t%.5;x+=p.dir*p.t*38;y+=10+Math.min(18,p.t*30)-Math.sin(hop/.5*Math.PI)*8}
  X.drawImage(MISC[p.kind][f],Math.round(x-4),Math.round(y-3));
}
function drawNight(cx,cy){
  const {W,H}=VIEW,n=NIGHT.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,W,H);
  n.fillStyle='rgba(12,16,56,.62)';n.fillRect(0,0,W,H);n.globalCompositeOperation='destination-out';
  const light=(x,y,R,Ry=R*.8)=>{x-=cx;y-=cy;if(x<-R||y<-Ry||x>W+R||y>H+Ry)return;
    fe(n,x,y,R,Ry|0,'rgba(0,0,0,.3)');fe(n,x,y,R*.76|0,Ry*.75|0,'rgba(0,0,0,.45)');fe(n,x,y,R*.52|0,Ry*.5|0,'rgba(0,0,0,1)')};
  for(const a of G.actors)if(a.vis&&a.area===0)light(a.x,a.y-9-(a.z||0),a.cover?16:40);
  for(const s of G.world.areas[0].spots)if(s.hint>0)light(s.x,s.y-10,24);
  surpriseLights(light);
  missionLights(light);
  gracaLights(light);
  disfarceLights(light);
  X.drawImage(NIGHT,0,0);
}
// dica quando o escondido está fora da tela ou em outra área (aponta para a porta que leva a ele)
function hintArrow(cx,cy){
  const s=G.spots[G.hid],{W,H}=VIEW,here=s.area===G.view;
  let tx=s.x,ty=s.y-s.h/2;
  if(!here){const d=pathTo(G.world,G.view,s.area)[0];tx=d.x;ty=d.y-(d.house===undefined?4:24)}
  const x=tx-cx,y=ty-cy,on=x>8&&x<W-8&&y>28&&y<H-8,bob=Math.sin(G.time*8)*3;
  if(on){if(!here)arrow(x,y-26+bob,0,1,3);return}
  const px=clamp(x,18,W-18),py=clamp(y,Math.max(42,G.hudH+14),H-18),l=Math.hypot(x-px,y-py)||1,dx=(x-px)/l,dy=(y-py)/l;
  arrow(px+dx*bob,py+dy*bob,dx,dy,3);
}

// ajuda da missão: seta sobre o próximo passo ou na borda, quando ele está fora da tela
function ajudaArrow(cx,cy){
  const t=alvoSeta();if(!t)return;
  const{W,H}=VIEW,x=t.x-cx,y=t.y-cy,bob=Math.sin(G.time*8)*3;
  if(x>8&&x<W-8&&y>40&&y<H-4){arrow(x,y-30+bob,0,1,3);return}
  const px=clamp(x,18,W-18),py=clamp(y,Math.max(42,G.hudH+14),H-18),l=Math.hypot(x-px,y-py)||1;
  arrow(px,py,(x-px)/l,(y-py)/l,3);
}

// a margem além do mapa é pintada no tom do chão (em cima, no tom do alto): nunca se vê vazio
const TONS=new WeakMap();
function tom(bg){
  let t=TONS.get(bg);
  if(!t){
    const c=mkCanvas(1,1),x=c.getContext('2d',{willReadFrequently:true});
    t=[0,bg.height-8].map(y=>{x.drawImage(bg,0,y,bg.width,8,0,0,1,1);const[r,g,b]=x.getImageData(0,0,1,1).data;return`rgb(${r},${g},${b})`});
    TONS.set(bg,t);
  }
  return t;
}

export function draw(){
  if(!G.world)return;
  if(G.plat&&drawPlat())return;
  if(G.chefao){drawChefao();return}
  const A=G.world.areas[G.view],{W,H}=VIEW,cx=Math.round(G.cam.x),cy=Math.round(G.cam.y),out=A.kind==='fora';
  const seen=(x0,x1,y0,y1)=>x1>=cx&&x0<=cx+W&&y1>=cy&&y0<=cy+H;
  if(G.margem){const[alto,chao]=tom(G.bgs.get(A.id));X.fillStyle=chao;X.fillRect(0,0,W,H);
    if(cy<0){X.fillStyle=alto;X.fillRect(0,0,W,-cy)}}
  else if(A.w<W||A.h<H){X.fillStyle='#2b1b2e';X.fillRect(0,0,W,H)}
  X.drawImage(G.bgs.get(A.id),-cx,-cy);
  X.save();X.translate(-cx,-cy);
  if(!out)for(const d of A.doors)drawDoor(d);
  const list=[];
  for(const s of A.spots)if(seen(s.x-s.w/2-20,s.x+s.w/2+20,s.y-s.h-30,s.y+6))list.push([s.y,drawSpot,s]);
  if(out)for(const h of A.houses)if(seen(h.x-h.w/2,h.x+h.w/2,h.y-h.h-16,h.y+6))list.push([h.y,drawHouse,h]);
  surpriseList(list,A,seen);
  missionList(list,A,seen);
  roboList(list,A);
  gracaList(list,A);
  disfarceList(list,A);
  for(const a of G.actors)if(a.vis&&a.area===A.id&&seen(a.x-10,a.x+10,a.y-32,a.y+4))list.push([a.y,drawActor,a]);
  if(out&&G.fruits&&(G.state==='seeking'||G.state==='found'))for(const f of G.fruits.items)if(!f.got&&seen(f.x-8,f.x+8,f.y-14,f.y+3))list.push([f.y,drawFruit,f]);
  list.sort((p,q)=>p[0]-q[0]);
  for(const e of list)e[1](e[2]);
  if(out&&G.lvl.night){X.restore();drawNight(cx,cy);X.save();X.translate(-cx,-cy)}
  if(out)for(const p of G.amb){
    if(!seen(p.x-6,p.x+6,p.y-4,p.y+4))continue;
    if(p.k==='snow'){X.fillStyle='#ffffff';X.fillRect(p.x|0,p.y|0,p.v>20?2:1,p.v>20?2:1)}
    else if(p.k==='leaf'){X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,2,1);X.fillRect((p.x|0)+((G.time*4+p.ph|0)%2),(p.y|0)+1,1,1)}
    else if(p.y>56&&Math.sin(G.time*2+p.ph)>.2){X.fillStyle='#fff7a0';X.fillRect(p.x+Math.sin(G.time*.7+p.ph)*6|0,p.y+Math.cos(G.time*.5+p.ph)*4|0,1,1)}}
  if(human()&&!G.disf){const t=G.keyHot||G.hover,bob=Math.sin(G.time*7)*1.5;
    if(t&&t.i!==undefined&&t.area===A.id)X.drawImage(MISC.arrow,Math.round(t.x-4),Math.round(t.y-t.h-(t.checked?16:9)+bob));
    else if(t&&out&&t.house!==undefined){const h=A.houses[t.house];arrow(h.x,h.y-h.h-8+bob,0,1,2)}}
  for(const p of G.parts)if(p.area===A.id&&seen(p.x-60,p.x+60,p.y-90,p.y+40))drawPart(p);
  drawFly();
  drawNarrador(A);
  disfarceTopo(A);
  roboTopo(A);
  turmaTopo(A);
  ritmoTopo(A);
  X.restore();
  disfarceTela(cx,cy);
  turmaTela();
  if(!G.trans)ajudaArrow(cx,cy);
  if(G.arrowT>0&&G.state==='seeking'&&G.hid>=0&&!G.trans)hintArrow(cx,cy);
  const T=G.trans;
  if(T){const p=T.t/T.d,f=G.focus,r=Math.max(0,p<.5?1-p*2:p*2-1)*Math.hypot(W,H);
    X.fillStyle='#2b1b2e';X.beginPath();X.rect(0,0,W,H);X.arc(clamp(f.x-G.cam.x,0,W),clamp(f.y-10-G.cam.y,0,H),r,0,Math.PI*2,true);X.fill('evenodd')}
  drawHud();
}
