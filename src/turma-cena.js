/* "Cadê todo mundo?" em jogo: abertura, achados, fila, festa e resultado. O estado todo vive em
   G.turma e some no reset(); o tempo anda só pelo stepTurma, então pular não deixa nada pendurado. */
import {$,clamp} from './util.js';
import {X,G,VIEW,isCpu,after,say,hush} from './state.js';
import {mkActor,SPD} from './actors.js';
import {bounds} from './world.js';
import {SPR,ANIMALS} from './sprites/chars.js';
import {MISC} from './sprites/misc.js';
import {fe} from './biomes.js';
import {S,sfx,tone,speak,calar,saveS,prepararNumeros,NUM} from './audio.js';
import {loadLevel,startCount,show,addStar,confetti} from './rounds.js';
import {hideClue} from './aprender.js';
import {pausado} from './narrador.js';
import {makeFruits} from './fruits.js';
import {ocupa} from './surprises.js';
import {calmo} from './hud.js';
import {NOME_BICHO} from './letras.js';
import {TURMA,FIXAS} from './falas.js';
import * as T from './turma.js';
import {ligado} from './ritmo.js';
import {terminou} from './ritmo-cena.js';

const SUSTO={gato:'pulo',coelho:'cambalhota',urso:'danca',cachorro:'giro',dino:'danca',formiga:'cambalhota',besouro:'giro'};
const PASSO_FILA=7,ESPERA_DICA=15;

/* ---- quem está onde */
const faltam=()=>G.turma.lista.filter(e=>!e.achado);
// o ator escondido no esconderijo s, ou null; vale também para os modos de um só escondido
export function quemEsta(s){
  if(!G.turma)return s.i===G.hid?G.hider:null;
  return G.turma.lista.find(e=>!e.achado&&e.spot===s.i)?.a||null;
}
// o escondido "da vez", para pistas e setas: o mais perto ainda não achado
export function daVez(){
  if(!G.turma||!G.seeker)return null;
  const l=faltam(),p=T.maisPertoDe(G.world,G.seeker,l.map(e=>G.spots[e.spot]));
  return p?l.find(e=>e.spot===p.i):null;
}
export const ocupados=()=>G.turma?faltam().map(e=>e.spot):G.hid;
function mirar(){const e=daVez();G.hid=e?e.spot:-1;if(e)G.hider=e.a}

/* ------------------------------------------------------------- abertura */
export function comecarTurma(lv){
  const n=T.quantos(S.turma);
  loadLevel({...lv,fase:T.faseDaTurma(n),night:false,ajuste:{faseMax:ligado(S.ritmo,'grandes')?99:1}},T.MAIOR);
  const s=G.world.start,meu=G.p[0],chars=T.sorteados(ANIMALS,meu,n,lv.seed),onde=T.esconderijos(G.world,n,lv.seed);
  const eu=mkActor(meu,s.x+56,s.y+8);eu.cover=true;
  const plano=T.abertura(G.world,onde,lv.seed);
  const lista=chars.map((c,i)=>{const a=mkActor(c,plano[i].de.x,plano[i].de.y);a.amigo=true;return{char:c,a,spot:onde[i],plano:plano[i],achado:false,quando:-9,ordem:0}});
  G.seeker=eu;G.hider=lista[0].a;G.actors=[eu,...lista.map(e=>e.a)];
  G.turma={n,lista,fase:'abertura',t:0,achados:0,ajudas:0,dicaT:0,aponta:null,rastro:[],nuvens:[],ja:false,po:0,boing:0,acabou:false};
  if(S.fruits&&ligado(S.ritmo,'frutas'))G.fruits=makeFruits(G.world,G.lvl.seed,G.sur.itens.map(ocupa));
  G.state='turma';show(null);prepararNumeros();speak(TURMA.olha,true);
}
// um toque pula a abertura (depois de um instante, para o toque que escolheu o bichinho não pular)
export function pularAbertura(){
  if(!G.turma||G.state!=='turma'||G.turma.t<.35)return false;
  calar();contar();return true;
}
function contar(){
  const t=G.turma;t.fase='procura';t.nuvens=[];G.parts=[];
  for(const e of t.lista)Object.assign(e.a,{vis:false,moving:false,z:0,rot:0,vira:false});
  G.seeker.cover=false;startCount();
}
function correr(dt){
  const t=G.turma,calm=calmo(),s=G.world.start;
  t.t+=dt;t.po-=dt;t.boing-=dt;
  const po=t.po<=0;if(po)t.po=.12;
  if(!t.ja&&t.t>=T.JA){t.ja=true;speak(TURMA.ja);sfx.go()}
  t.lista.forEach((e,i)=>{
    const a=e.a,p=e.plano;
    if(!a.vis)return;
    a.rot=0;a.z=0;a.moving=false;
    if(t.t<T.JA){                                            // dançando e pulando
      a.x=p.de.x+(calm?0:Math.sin(t.t*6+i)*5);a.y=p.de.y;
      if(!calm){a.z=Math.abs(Math.sin(t.t*7+i*1.3))*8;a.vira=Math.sin(t.t*3+i*2)>0}
    }else if(t.t<p.sai){                                     // o susto: pula alto e treme
      if(!calm){a.z=Math.sin(Math.min(1,(t.t-T.JA)/(p.sai-T.JA))*Math.PI)*16;a.x=p.de.x+(Math.sin(t.t*50+i)>0?1:-1)}
      a.vira=s.x>a.x;
    }else{                                                   // perninhas rápidas, tropeços e poeira
      const q=Math.min(1,(t.t-p.sai)/p.dura),lado=calm?0:Math.sin(q*Math.PI*4)*7*(1-q);
      a.x=p.de.x+(p.some.x-p.de.x)*q-Math.sin(p.ang)*lado;a.y=p.de.y+(p.some.y-p.de.y)*q+Math.cos(p.ang)*lado;
      a.moving=true;a.t+=dt*2.6;a.vira=Math.cos(p.ang)<0;
      if(p.tropeca&&!calm&&q>.3&&q<.5){const k=(q-.3)/.2;a.z=Math.sin(k*Math.PI)*9;a.rot=(k*4|0)%4}
      if(po)G.parts.push({kind:'po',area:0,x:a.x,y:a.y,t:0});
      if(q>=1){a.vis=false;t.nuvens.push({x:a.x,y:a.y,t:0});tone(240,.12,'triangle',.08,0,.6)}
    }
  });
  if(t.t>T.CORRE&&t.boing<=0)for(const e of t.lista){          // esbarrões
    const o=t.lista.find(o=>o!==e&&o.a.vis&&Math.hypot(o.a.x-e.a.x,o.a.y-e.a.y)<11);
    if(e.a.vis&&o){t.boing=.4;e.a.z=o.a.z=7;tone(420,.1,'square',.06,0,1.6);break}
  }
  for(const c of t.nuvens)c.t+=dt;
  if(t.t>=T.FIM)contar();
}

/* --------------------------------------------------------------- procura */
export function achar(s){
  const t=G.turma,e=t.lista.find(e=>!e.achado&&e.spot===s.i),a=e.a,A=G.world.areas[s.area],b=bounds(A);
  const n=++t.achados,dir=s.x<A.w/2?1:-1;
  G.busy=true;s.checked=true;s.hint=0;s.shake=.35;G.hintT=0;G.arrowT=0;t.dicaT=0;t.aponta=null;
  if(G.clue&&G.clue.quem===e.char){G.clue=null;hideClue()}
  Object.assign(e,{achado:true,ordem:n,quando:G.time,susto:0,de:{x:s.x,y:s.y-1},para:{x:clamp(s.x+dir*24,b.x0,b.x1),y:Math.min(s.y+7,b.y1)}});
  Object.assign(a,{vis:true,area:s.area,x:e.de.x,y:e.de.y});
  sfx.found();say('ACHOU!',G.seeker,1.2);speak(NOME_BICHO[e.char]);speak(NUM[n-1],true);
  after(.9,()=>{G.busy=false});
  if(n===t.lista.length)festa(false);
}
// o susto alegre de cada um, do pulo para fora até entrar na fila
function sustar(e,dt){
  const a=e.a,p=e.susto=Math.min(1,e.susto+dt/1.3),q=Math.min(1,p/.3),calm=calmo(),tipo=SUSTO[e.char];
  a.x=e.de.x+(e.para.x-e.de.x)*q;a.y=e.de.y+(e.para.y-e.de.y)*q;a.z=0;a.rot=0;a.vira=false;a.moving=false;
  if(p>=1){e.susto=null;return}
  if(calm)return;
  if(tipo==='pulo')a.z=Math.abs(Math.sin(p*Math.PI*3))*14*(1-p*.5);
  else if(tipo==='cambalhota'){a.z=Math.sin(p*Math.PI)*18;a.rot=(p*8|0)%4}
  else if(tipo==='giro'){a.z=Math.sin(p*Math.PI)*7;a.vira=(p*12|0)%2>0}
  else{a.x+=Math.sin(p*Math.PI*6)*6;a.z=Math.abs(Math.sin(p*Math.PI*6))*4;a.vira=Math.sin(p*Math.PI*6)>0}
}
function seguirRastro(){
  const r=G.turma.rastro,a=G.seeker,u=r[0];
  if(!u||u.area!==a.area||Math.hypot(a.x-u.x,a.y-u.y)>40)r.length=0;
  else if(Math.hypot(a.x-u.x,a.y-u.y)<3)return;
  r.unshift({x:a.x,y:a.y,area:a.area});if(r.length>MAXIMO_RASTRO)r.pop();
}
const MAXIMO_RASTRO=T.MAX*PASSO_FILA+2;
// cada achado anda atrás do jogador, um lugar na fila para cada
function fila(dt){
  const t=G.turma,r=t.rastro;
  for(const e of t.lista){
    if(!e.achado)continue;
    if(e.susto!=null){sustar(e,dt);continue}
    const a=e.a,k=e.ordem,i=k*PASSO_FILA,p=r[Math.min(r.length-1,i)],b=bounds(G.world.areas[p.area]);
    const solto=i<r.length?0:(k%2?-1:1)*Math.ceil(k/2)*10;           // sem rastro ainda: ficam lado a lado
    const x=clamp(p.x+solto,b.x0,b.x1),y=clamp(p.y+(solto?3:0),b.y0,b.y1);
    a.z=0;a.rot=0;
    if(a.area!==p.area){a.area=p.area;a.x=x;a.y=y}
    const dx=x-a.x,dy=y-a.y,d=Math.hypot(dx,dy),v=SPD*2.4*dt;
    a.moving=d>1;
    if(a.moving){const m=Math.min(1,v/d);a.x+=dx*m;a.y+=dy*m;a.t+=dt;if(Math.abs(dx)>1)a.vira=dx<0}
    else a.t=0;
  }
}
// de tempos em tempos, um dos achados aponta para o escondido mais perto
export function apontar(){
  const t=G.turma,e=daVez(),amigos=t?t.lista.filter(o=>o.achado&&o.a.area===G.seeker.area):[];
  if(!e||!amigos.length)return false;
  const quem=amigos[t.ajudas%amigos.length];
  t.aponta={quem,t:3.5,...T.rumo(G.world,G.seeker,G.spots[e.spot])};
  t.ajudas++;sfx.hint();speak(TURMA.praLa,true);
  return true;
}
function dicas(dt){
  const t=G.turma;
  if(t.aponta){t.aponta.t-=dt;if(t.aponta.t<=0||t.aponta.quem.a.area!==G.seeker.area)t.aponta=null}
  if(!S.hints||!t.achados||G.busy||G.trans||G.sur.cena||pausado()||isCpu(G.seeker.char))return;
  t.dicaT+=dt;
  if(t.dicaT>=ESPERA_DICA)t.dicaT=apontar()?0:ESPERA_DICA-2;
}

/* ----------------------------------------------------------------- festa */
function festa(acabou){
  const t=G.turma,eu=G.seeker,b=bounds(G.world.areas[eu.area]);
  G.state='found';t.fase='festa';t.t=0;t.acabou=acabou;t.aponta=null;t.confete=false;G.hid=-1;
  G.hold=G.pending=null;G.arrowT=0;eu.tx=eu.goal=null;eu.moving=false;eu.joy=true;hideClue();hush();
  t.centro={x:clamp(eu.x,b.x0+38,b.x1-38),y:clamp(eu.y,b.y0+22,b.y1-22),area:eu.area};
  S.turma=T.proxima(t.n,T.muitaAjuda(t.ajudas,acabou,t.n));saveS();
}
// acabou o tempo: os que faltavam aparecem juntos, comemorando
export function tempoDaTurma(){
  const eu=G.seeker,b=bounds(G.world.areas[eu.area]);
  faltam().forEach((e,i)=>{
    Object.assign(e,{susto:null,quando:G.time,apareceu:true});
    Object.assign(e.a,{vis:true,area:eu.area,x:clamp(eu.x+(i-2)*16,b.x0,b.x1),y:clamp(eu.y+18,b.y0,b.y1)});
  });
  festa(true);sfx.found();speak(TURMA.tempo,true);
}
function roda(dt){
  const t=G.turma,calm=calmo(),todos=[G.seeker,...t.lista.map(e=>e.a)],c=t.centro,k=1-Math.exp(-6*dt);
  const antes=t.t;t.t+=dt;
  for(const e of t.lista)if(e.susto!=null)sustar(e,dt);
  if(t.t<1.3)return;
  if(!t.confete){t.confete=true;confetti(c.area);sfx.found();speak(t.acabou?TURMA.danca:TURMA.todos,true)}
  todos.forEach((a,i)=>{
    const g=i/todos.length*Math.PI*2+(calm?0:(t.t-1.3)*1.5),x=c.x+Math.cos(g)*34,y=c.y+Math.sin(g)*19;
    a.area=c.area;a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;a.rot=0;
    a.moving=!calm;a.t+=dt;a.vira=Math.cos(g)>0;a.z=calm?0:Math.abs(Math.sin(t.t*7+i))*6;
  });
  if(antes<6&&t.t>=6)resultado();
}
function resultado(){
  const t=G.turma;terminou(null);hush();hideClue();
  const q=Math.max(0,G.tries-t.achados)/G.spots.length,n=t.acabou?1:q<=.35?3:q<=.7?2:1;
  G.run.stars+=n;$('stars').textContent='';
  for(let i=0;i<(t.acabou?1:3);i++)addStar(i>=n?'off':'');
  if(G.fruits&&G.fruits.done)addStar('extra');
  const duo=$('duo');duo.textContent='';duo.classList.add('turma');
  for(const c of[G.seeker.char,...t.lista.map(e=>e.char)]){const im=document.createElement('img');im.src=SPR[c].url;im.alt=SPR[c].nome;duo.appendChild(im)}
  $('resT').textContent=t.acabou?'QUE FESTA!':'ACHOU TODO MUNDO!';
  $('resS').textContent='FASE '+G.run.fase+' · ESTRELAS: '+G.run.stars;
  t.fase='fim';show('result');$('hud').hidden=true;speak(FIXAS.deNovo,true);
}

export function stepTurma(dt){
  const t=G.turma;if(!t)return;
  if(G.state==='turma')correr(dt);
  else if(G.state==='seeking'){mirar();seguirRastro();fila(dt);dicas(dt)}
  else if(G.state==='found'&&t.fase==='festa')roda(dt);
}

/* --------------------------------------------------------------- desenho */
export function desenharAmigo(a){
  const s=SPR[a.char];let img=s.f[0],bob=0;
  if(a.moving){const k=(a.t*9|0)%4;img=s.f[[0,1,0,2][k]];bob=k%2}
  else if(((G.time+a.ph)%3.2)<.13)img=s.blink;
  fe(X,a.x,a.y,a.z>5?4:6,2,'rgba(25,30,60,.24)');
  X.save();X.translate(Math.round(a.x),Math.round(a.y-10-(a.z||0)-bob));
  if(a.vira)X.scale(-1,1);
  if(a.rot)X.rotate(a.rot*Math.PI/2);
  X.drawImage(img,-8,-10);X.restore();
}
// balão com "!" feito de blocos, para não depender de letra
function exclama(x,y){
  x=Math.round(x);y=Math.round(y);
  X.fillStyle='#2b1b2e';X.fillRect(x-5,y-13,11,13);X.fillStyle='#ffffff';X.fillRect(x-4,y-12,9,11);
  X.fillStyle='#e8483f';X.fillRect(x-1,y-11,3,6);X.fillRect(x-1,y-4,3,2);
}
// por cima do mundo, em coordenadas do mapa
export function turmaTopo(A){
  const t=G.turma;if(!t)return;
  if(G.state==='turma'){
    if(t.ja&&t.t<T.CORRE+.2)for(const e of t.lista)if(e.a.vis)exclama(e.a.x,e.a.y-22-e.a.z);
    for(const c of t.nuvens){
      if(c.t>.8)continue;
      const r=3+c.t*12;
      for(const[dx,dy,k]of[[0,-9,1],[-7,-5,.7],[7,-5,.7],[-3,-14,.6],[5,-12,.5]])
        fe(X,c.x+dx*(1+c.t),c.y+dy-c.t*5,r*k*(1-c.t),r*k*(1-c.t)*.8,'#fff6e2');
    }
  }
  const p=t.aponta;
  if(p&&G.state==='seeking'&&p.quem.a.area===A.id){
    const a=p.quem.a,bob=calmo()?0:Math.sin(G.time*8)*2,w=MISC.arrow.width*2,h=MISC.arrow.height*2;
    exclama(a.x,a.y-23);
    X.save();X.translate(Math.round(a.x+p.dx*(19+bob)),Math.round(a.y-10+p.dy*(19+bob)));
    X.rotate(Math.atan2(p.dy,p.dx)-Math.PI/2);X.drawImage(MISC.arrow,-w/2,-h/2,w,h);X.restore();
  }
}
// a tela fecha em círculo no fim da abertura
export function turmaTela(){
  const t=G.turma;if(!t||G.state!=='turma'||t.t<T.IRIS||calmo())return;
  const{W,H}=VIEW,r=Math.max(0,1-(t.t-T.IRIS)/(T.FIM-T.IRIS-.15))*Math.hypot(W,H)/2;
  X.fillStyle='#2b1b2e';X.beginPath();X.rect(0,0,W,H);X.arc(W/2,H/2,r,0,Math.PI*2,true);X.fill('evenodd');
}
