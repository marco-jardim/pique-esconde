/* O chefão em jogo: chegada, três esconde-escondes, o escorregador no rabo e a figurinha. O estado todo
   vive em G.chefao e some no reset(); o tempo anda só pelo stepChefao, então nada fica pendurado. */
import {$,clamp,rnd,mkCanvas} from './util.js';
import {X,G,VIEW,keys,KD,isCpu,hush} from './state.js';
import {S,sfx,tone,speak,calar} from './audio.js';
import {SPR} from './sprites/chars.js';
import {MISC} from './sprites/misc.js';
import {fe} from './biomes.js';
import {calmo} from './hud.js';
import {show,banner,addStar} from './rounds.js';
import {setBtn} from './aprender.js';
import {ICONS} from './sprites/icons.js';
import {guardar,colar,stepAlbum} from './album.js';
import {CHEFAO,FIXAS} from './falas.js';
import {pecas,parteFora,esconderijo} from './sprites/chefao.js';
import * as C from './chefao.js';

const VEL=96,CHEGADA=4.7,PASSOS=[.2,.8,1.4,2];
const CORES=['#ff8fb0','#ffd23f','#8fd0ff','#9be07a','#d9a6ff'];
const ARCO=['#f46a5c','#f2a03d','#ffd23f','#6cc65a','#5aa8e8','#a98be8'];
const BOLHAS=Array.from({length:90},()=>({t:0,vida:0,x:0,y:0,vx:0,vy:0,r:4,c:0}));   // sempre os mesmos objetos
const SLIDE=[[-4,-128],[28,-104],[48,-66],[70,-30],[106,-4]];

/* ---- desenhos em cache */
let GIGANTE=null,BOLHA=null;
const CANVAS=new Map();
const emCache=(chave,faz)=>{let c=CANVAS.get(chave);if(!c){c=faz().canvas();CANVAS.set(chave,c)}return c};
function gigante(){
  if(GIGANTE)return GIGANTE;
  const P=pecas(),c=p=>({c:p.b.canvas(),x:p.x,y:p.y}),cab={};
  for(const k in P.cabeca)cab[k]=c(P.cabeca[k]);
  GIGANTE={rabo:P.rabo.map(c),placas:c(P.placas),corpo:c(P.corpo),barriga:c(P.barriga),cabeca:cab,esq:P.esq.map(c),dir:c(P.dir)};
  return GIGANTE;
}
function bolhas(){
  if(BOLHA)return BOLHA;
  BOLHA=CORES.map(cor=>{const c=mkCanvas(17,17),x=c.getContext('2d');fe(x,8,8,8,8,cor);fe(x,8,8,6,6,'rgba(255,255,255,.35)');x.fillStyle='#ffffff';x.fillRect(4,4,3,3);return c});
  return BOLHA;
}
function soltar(n,x,y,espalha,sobe,r,vida){
  for(const b of BOLHAS){
    if(n<=0)break;
    if(b.t<b.vida)continue;
    n--;Object.assign(b,{t:0,vida:rnd(vida*.6,vida),x:x+rnd(-espalha,espalha),y:y+rnd(-espalha,espalha)*.6,vx:rnd(-24,24),vy:-rnd(sobe*.3,sobe),r:rnd(r*.5,r),c:Math.random()*CORES.length|0});
  }
}

/* ---- sons */
const passo=()=>{tone(72,.3,'sine',.18,0,.6);tone(54,.34,'triangle',.12,.02,.7)};
const risada=()=>{for(let i=0;i<7;i++)tone((i%2?470:390)-i*9,.09,'triangle',.1,i*.11,1.25)};
const risinho=()=>{for(let i=0;i<4;i++)tone(i%2?880:760,.06,'sine',.05,i*.09,1.15)};
const fanfarra=()=>{for(const[f,t,d=.14]of[[392,0],[494,.14],[440,.28],[587,.42,.28],[523,.74],[698,.88],[784,1.04,.5]])tone(f,d,'triangle',.11,t)};

/* ---------------------------------------------------------------- começo e fim */
export function comecarChefao(){
  const R=G.run,seed=R.seed*31+R.fase,plano=C.montar(seed),eu=G.p[0],par=G.p[1];
  R.chefe=R.fase;
  const x=C.LARGURA/2;
  G.state='chefao';G.actors=[];G.focus=null;
  G.chefao={plano,eu,par,fase:'chegada',t:0,rodada:0,parado:0,risos:0,dica:0,x,tx:null,quer:null,vira:false,anda:0,pulo:0,
    cam:C.camera(x,null,VIEW.W),cx:x,abre:0,passos:0,tremor:0,
    gag:plano.esconderijos.map(()=>0),
    amigo:{x:x-22,vira:false,anda:0,z:0,aponta:null,apontaT:0,espera:4,vez:0}};
  for(const b of BOLHAS)b.t=b.vida=0;
  for(const id of['bPulo','bDisf','bRiso','toast'])$(id).hidden=true;
  $('stage').classList.remove('comHud');G.toastT=0;
  show(null);$('hud').hidden=false;banner(eu,'PROCURE!');painel();
  speak(CHEFAO.chegou,true);
}
export function limparChefao(){
  if(!G.chefao)return;
  if(G.chefao.fase==='fim')setBtn('bNext',ICONS.trocar,'TROCAR');
  G.chefao=null;$('banner').style.visibility='';
}
// com ele em cena de corpo inteiro, o painel do alto cobriria a cabeça
function painel(){
  const v=['chegada','cocegas','final'].includes(G.chefao.fase)?'hidden':'',e=$('banner');
  if(e.style.visibility!==v)e.style.visibility=v;
}
function procurar(){
  const c=G.chefao;
  Object.assign(c,{fase:'procura',t:0,parado:0,dica:0,risos:0,tx:null,quer:null});
  G.hold=null;
}
export function pularChegada(){
  const c=G.chefao;
  if(!c||c.fase!=='chegada'||c.t<.35)return false;
  calar();c.abre=.5;procurar();speak(CHEFAO.procura,true);return true;
}

/* ---------------------------------------------------------------- jogar */
const chao=()=>VIEW.H-(VIEW.H>VIEW.W?44:24);
const rodada=c=>c.plano.rodadas[c.rodada];
function verificar(h){
  const c=G.chefao;c.tx=c.quer=null;
  if(h.i===rodada(c).alvo){
    Object.assign(c,{fase:'cocegas',t:0,cx:clamp(h.x,70,C.LARGURA-110),dica:0});G.hold=null;
    c.amigo.aponta=null;risada();speak(CHEFAO.cocegas,true);
    soltar(40,c.cx-c.cam,chao()-70,50,70,8,1.8);return;
  }
  if(c.gag[h.i]>0)return;                       // a graça já está em cena
  c.gag[h.i]=2.6;graca(h);
}
function graca(h){
  if(h.graca==='janelas')sfx.sel();
  else if(h.graca==='chuva')for(let i=0;i<8;i++)tone(900+i%3*120,.05,'sine',.05,i*.09);
  else if(h.graca==='arcoiris')[523,587,659,784,880,988].forEach((f,i)=>tone(f,.14,'triangle',.08,i*.08));
  else if(h.graca==='fumaca'){tone(110,.5,'sine',.12,0,1.6);tone(98,.5,'sine',.1,.6,1.5)}
  else if(h.graca==='peixe'){tone(196,.3,'sawtooth',.05);tone(196,.4,'sawtooth',.05,.34)}
  else sfx.shake();
}
export function acaoChefao(){
  const c=G.chefao;if(!c)return;
  if(c.fase==='chegada'){pularChegada();return}
  if(c.fase!=='procura')return;
  const h=C.alvoEm(c.plano,c.x,c.rodada);
  if(h)verificar(h);
  else if(!c.pulo){c.pulo=.5;tone(392,.16,'square',.05,0,1.9)}
}
// p em pixels da tela; id é o do ponteiro, para segurar e andar
export function toqueChefao(p,id){
  const c=G.chefao;
  if(c.fase==='chegada'){pularChegada();return}
  if(c.fase!=='procura')return;
  const x=p.x+Math.round(c.cam),h=C.tocado(c.plano,x,p.y-chao(),c.rodada);
  c.tx=clamp(h?h.x:x,12,C.LARGURA-12);c.quer=h;
  if(h&&Math.abs(c.x-h.x)<2)verificar(h);
  G.hold={id,x:p.x,y:p.y,sx:p.x,sy:p.y,t:0};
}
// devolve true se a tecla é da fase do chefão
export function teclaChefao(k,repete){
  const c=G.chefao;
  if(c.fase==='fim'||k==='Escape')return false;
  if(KD[k]){keys[k]=true;return true}
  if(k===' '||k==='Enter'){if(!repete)acaoChefao();return true}
  return false;
}

function andar(dt,dirPad){
  const c=G.chefao,k=G.hold;
  let d=dirPad;for(const key in keys)d+=KD[key][0];
  if(k){k.t+=dt;if(k.t>.3&&(!c.quer||Math.hypot(k.x-k.sx,k.y-k.sy)>10)){c.quer=null;c.tx=clamp(k.x+c.cam,12,C.LARGURA-12)}}
  const antes=c.x;
  if(d){c.tx=c.quer=null;c.x=clamp(c.x+Math.sign(d)*VEL*dt,12,C.LARGURA-12)}
  else if(c.tx!=null){
    const resta=c.tx-c.x;
    if(Math.abs(resta)<=VEL*dt){c.x=c.tx;c.tx=null;const h=c.quer;c.quer=null;if(h)verificar(h)}
    else c.x+=Math.sign(resta)*VEL*dt;
  }
  const dx=c.x-antes;
  if(dx){c.vira=dx<0;c.anda+=dt;if((c.anda*9|0)%4===0&&((c.anda-dt)*9|0)%4!==0)sfx.step()}else c.anda=0;
}
// o segundo personagem vai atrás; o robô aponta, às vezes para o lado errado, e leva um susto
function parceiro(dt){
  const c=G.chefao,a=c.amigo,quer=c.x+(c.vira?20:-20),d=quer-a.x;
  if(Math.abs(d)>2){a.x+=Math.sign(d)*Math.min(Math.abs(d),VEL*1.15*dt);a.vira=d<0;a.anda+=dt}else a.anda=0;
  a.z=Math.max(0,a.z-dt*40);
  if(!isCpu(c.par)||c.fase!=='procura')return;
  if(a.aponta!=null){
    a.apontaT-=dt;
    if(a.apontaT<=0){
      const h=c.plano.esconderijos[a.aponta];
      if(a.aponta!==rodada(c).alvo){a.z=18;c.gag[h.i]=2.6;graca(h);tone(700,.25,'square',.07,0,.5)}
      a.aponta=null;a.espera=5.5;
    }
  }else if((a.espera-=dt)<=0){a.aponta=C.palpiteDoRobo(c.plano,c.rodada,a.vez++);a.apontaT=2;sfx.hint()}
}

function chegada(dt){
  const c=G.chefao,antes=c.t;c.t+=dt;
  if(c.passos<PASSOS.length&&c.t>=PASSOS[c.passos]){c.passos++;c.tremor=.3;passo()}
  if(antes<2.6&&c.t>=2.6){tone(500,.3,'triangle',.1,0,.3);sfx.shake()}
  if(antes<3.1&&c.t>=3.1)speak(CHEFAO.olhos,true);
  if(c.t>=CHEGADA){c.abre=.5;procurar();speak(CHEFAO.procura,true)}
}
function final(dt){
  const c=G.chefao,antes=c.t;c.t+=dt;
  if(antes<1.3&&c.t>=1.3)sfx.go();
  if(antes<2.7&&c.t>=2.7){speak(CHEFAO.festa,true);tone(900,1.4,'triangle',.08,0,.35)}
  if(c.t>4.2&&((c.t*3|0)!==(antes*3|0))){soltar(16,rnd(30,VIEW.W-30),rnd(40,VIEW.H*.6),6,50,7,1.3);tone(rnd(600,1100),.1,'sine',.08,0,1.5)}
  if(antes<4.2&&c.t>=4.2)fanfarra();
  if(c.t>=6.6)resultado();
}
function resultado(){
  const c=G.chefao;c.fase='fim';G.hold=null;hush();
  G.run.stars+=3;$('stars').textContent='';for(let i=0;i<3;i++)addStar('');
  const duo=$('duo');duo.textContent='';
  for(const q of[c.eu,c.par]){const im=document.createElement('img');im.src=SPR[q].url;im.alt='';duo.appendChild(im)}
  $('resT').textContent='QUE FESTA!';$('resS').textContent='FASE '+G.run.fase+' · ESTRELAS: '+G.run.stars;
  show('result');$('hud').hidden=true;setBtn('bNext',ICONS.seguir,'CONTINUAR');
  if(guardar('chefao'))colar('chefao',VIEW.W/2,VIEW.H/2);
  speak(FIXAS.deNovo,true);
}

// devolve true enquanto a fase do chefão está em cena: o resto do jogo espera
export function stepChefao(dt,dirPad=0){
  const c=G.chefao;if(!c)return false;
  for(const b of BOLHAS)if(b.t<b.vida){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt}
  stepAlbum(dt);
  if(c.fase==='fim')return true;
  c.tremor=Math.max(0,c.tremor-dt);c.abre=Math.max(0,c.abre-dt);c.pulo=Math.max(0,c.pulo-dt);
  for(let i=0;i<c.gag.length;i++)c.gag[i]=Math.max(0,c.gag[i]-dt);
  if(c.fase==='chegada')chegada(dt);
  else if(c.fase==='procura'){
    c.t+=dt;c.parado+=dt;c.dica=S.hints?C.nivelAjuda(c.parado):0;
    const vez=c.parado/C.AJUDA_RISO|0;
    if(c.dica&&vez>c.risos){c.risos=vez;risinho();speak(CHEFAO.risinho,true)}
    andar(dt,dirPad);
  }else if(c.fase==='cocegas'){
    c.t+=dt;
    if(c.t>=1.9){
      if(c.rodada+1>=c.plano.rodadas.length){Object.assign(c,{fase:'final',t:0,sobeDe:c.x});risada();speak(CHEFAO.rende,true)}
      else{Object.assign(c,{fase:'foge',t:0,trocou:false});soltar(90,VIEW.W/2,VIEW.H/2,VIEW.W/2+20,30,26,1.6);tone(260,.6,'triangle',.09,0,3)}
    }
  }else if(c.fase==='foge'){
    c.t+=dt;
    if(!c.trocou&&c.t>=.6){c.trocou=true;c.rodada++;passo()}
    if(c.t>=1.5){procurar();speak(CHEFAO.procura,true)}
  }else if(c.fase==='final')final(dt);
  painel();parceiro(dt);
  const fora=c.fase==='procura'?rodada(c).fora.x:null;
  const alvo=c.fase==='procura'?C.camera(c.x,fora,VIEW.W):clamp((c.fase==='chegada'?c.x:c.cx+12)-VIEW.W/2,0,C.LARGURA-VIEW.W);
  c.cam+=(alvo-c.cam)*(1-Math.exp(-6*dt));
  return true;
}

/* ---------------------------------------------------------------- desenho */
const put=(p,x,y)=>X.drawImage(p.c,Math.round(x+p.x),Math.round(y+p.y));
function lagartao(x,y,expr,aceno=0,baixa=0){
  const g=gigante(),t=calmo()?0:G.time;
  put(g.rabo[(t*3|0)%2],x,y);put(g.placas,x,y);put(g.corpo,x,y);
  put(g.barriga,x,y+Math.round(Math.sin(t*3)));
  put(g.dir,x,y);put(g.cabeca[expr],x,y+baixa+Math.round(Math.sin(t*2)));
  put(g.esq[aceno?1+(G.time*5|0)%2:0],x,y);
}
function fundo(cam,g){
  const{W,H}=VIEW;
  X.fillStyle='#8fd0ff';X.fillRect(0,0,W,H);
  X.fillStyle='#bfe3ff';X.fillRect(0,g-70,W,70);
  for(let i=0;i<8;i++){
    const x=Math.round(i*150-cam*.4);
    if(x>-90&&x<W+90){fe(X,x,g,90,34+(i%3)*9,'#9be07a');fe(X,x+60,g-112-(i%2)*14,18,6,'#eaf6ff')}
  }
  X.fillStyle='#6cc65a';X.fillRect(0,g,W,H-g);
  X.fillStyle='#3fa34a';X.fillRect(0,g,W,3);
  for(let i=0;i<40;i++){const x=Math.round(i*27-cam);if(x>-4&&x<W+4){X.fillStyle=CORES[i%CORES.length];X.fillRect(x,g+8+(i*7)%14,2,2)}}
}
function atrasDaGraca(h,x,g,p){
  if(h.graca!=='arcoiris')return;
  const n=Math.ceil(Math.min(1,p*2.5)*ARCO.length);
  X.lineWidth=4;
  for(let i=0;i<n;i++){X.strokeStyle=ARCO[i];X.beginPath();X.arc(x,g-30,92-i*4,Math.PI,Math.PI*2);X.stroke()}
}
function frenteDaGraca(h,x,g,p){
  const topo=g+h.base-h.h;
  if(h.graca==='chuva'){X.fillStyle='#3d7fd0';for(let i=0;i<18;i++){const y=(G.time*90+i*17)%(-h.base);X.fillRect(Math.round(x-45+i*5.3),Math.round(g+h.base+y-4),2,5)}}
  else if(h.graca==='folhas'){for(let i=0;i<14;i++){const q=(p*1.3+i*.13)%1;X.fillStyle=i%3?'#9be07a':'#ffd23f';X.fillRect(Math.round(x-45+i*7+Math.sin(q*9+i)*5),Math.round(topo+30+q*(h.h-34)),3,2)}}
  else if(h.graca==='fumaca')for(let i=0;i<4;i++){const q=(p+i*.25)%1;fe(X,Math.round(x+Math.sin(q*7+i)*8),Math.round(topo+8-q*44),4+q*7|0,3+q*5|0,'#eaf6ff')}
  else if(h.graca==='peixe'||h.graca==='respingo'){
    const q=Math.min(1,p*1.6),px=Math.round(x-h.w/2+q*h.w),py=Math.round(g-10-Math.sin(q*Math.PI)*54);
    fe(X,px,py,8,5,'#f2a03d');X.fillStyle='#f2a03d';X.fillRect(px-13,py-4,4,9);X.fillStyle='#2b1b2e';X.fillRect(px+3,py-2,2,2);
  }
}
const balanco=h=>h.tipo==='nuvem'&&!calmo()?Math.round(Math.sin(G.time*1.5)*2):0;
function umEsconderijo(c,h,cam,g,escondendo){
  const x=Math.round(h.x-cam);
  if(x<-110||x>VIEW.W+110)return;
  const pulo=c.fase==='chegada'&&!calmo()?Math.round(c.tremor*20):0;
  const p=c.gag[h.i]>0?1-c.gag[h.i]/2.6:0,aceso=p>0&&h.graca==='janelas'&&(G.time*4|0)%2===0;
  const img=emCache(h.tipo+aceso,()=>esconderijo(h.tipo,h.w,h.h,aceso));
  if(h.base===0)fe(X,x,g+1,h.w/2-4|0,4,'rgba(25,30,60,.24)');
  if(p)atrasDaGraca(h,x,g,p);
  if(escondendo)deFora(c,cam,g,balanco(h));         // atrás: a silhueta corta a parte
  X.drawImage(img,x-(img.width>>1),g+h.base-h.h-1-pulo+balanco(h));
  if(p)frenteDaGraca(h,x,g,p);
}
function esconderijos(c,cam,g){
  const l=c.plano.esconderijos,alvo=c.fase==='procura'?l[rodada(c).alvo]:null;
  for(const h of l)if(h!==alvo)umEsconderijo(c,h,cam,g,false);
  if(alvo)umEsconderijo(c,alvo,cam,g,true);         // por último, para nenhum vizinho tapar a parte
}
function deFora(c,cam,g,bob){
  const q=rodada(c),ajuda=c.dica>0,calm=calmo();
  const quadro=calm?0:q.parte==='olhos'?((G.time%2.6)<.18?1:0):(G.time*(ajuda?6:2)|0)%2;
  const img=emCache(q.parte+q.escala+quadro+q.lado,()=>parteFora(q.parte,q.escala,quadro,q.lado));
  const mexe=ajuda&&!calm?q.lado*Math.round(Math.abs(Math.sin(G.time*18))*3):0;
  X.drawImage(img,Math.round(q.desenho.x-cam)+mexe-(img.width>>1),g+q.desenho.y+bob-(img.height>>1));
}
function nota(c,cam,g){
  const f=rodada(c).fora;
  if(c.dica>0&&(G.time*2|0)%2)X.drawImage(MISC.note,Math.round(f.x-cam)-3,g+f.y-f.h/2-12);
}
function bicho(ch,x,y,vira,anda){
  const s=SPR[ch],img=anda?s.f[[0,1,0,2][(anda*9|0)%4]]:s.f[0];
  fe(X,x,y,6,2,'rgba(25,30,60,.24)');
  X.save();X.translate(Math.round(x),Math.round(y));if(vira)X.scale(-1,1);X.drawImage(img,-8,-20);X.restore();
}
function solto(ch,x,y){X.drawImage(SPR[ch].f[0],Math.round(x-8),Math.round(y-20))}
function seta(x,y,dx,dy){
  const w=MISC.arrow.width*3,h=MISC.arrow.height*3;
  X.save();X.translate(Math.round(x),Math.round(y));X.rotate(Math.atan2(dy,dx)-Math.PI/2);X.drawImage(MISC.arrow,-w/2,-h/2,w,h);X.restore();
}
// ponto do escorregador: k de 0 (cabeça) a 1 (ponta do rabo)
function noRabo(k){
  const n=SLIDE.length-1,i=Math.min(n-1,k*n|0),f=k*n-i,a=SLIDE[i],b=SLIDE[i+1];
  return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
}
function cenaFinal(c,cam){
  const x=Math.round(c.cx-cam),y=VIEW.H-4,t=c.t,baixa=Math.round(clamp(t-.5,0,.8)/.8*34);
  lagartao(x,y,t<1.2?'gargalhando':t<2.7?'cansado':'feliz',0,baixa);
  [c.eu,c.par].forEach((ch,i)=>{
    const q=t-i*.35;
    if(q<1.3)bicho(ch,c.sobeDe-cam-i*20,y,false,0);
    else if(q<2.7){
      const k=(q-1.3)/1.4,de=c.sobeDe-cam-i*20,[ax,ay]=SLIDE[0];
      solto(ch,de+(x+ax-de)*k,y+ay*k-Math.sin(k*Math.PI)*16);
    }else if(q<4.3){const[ax,ay]=noRabo(((q-2.7)/1.6)**1.4);solto(ch,x+ax,y+ay)}
    else bicho(ch,x+112-i*22,y-(calmo()?0:Math.abs(Math.sin(G.time*8+i*2))*10),true,0);
  });
}
// fecho de tela em forma de pata: a mão dele, com almofadinhas e garras, abre um buraco da mesma forma
const DEDOS=[[-1.35,-.75],[-.55,-1.5],[.55,-1.5],[1.35,-.75]];
function disco(x,y,r){X.moveTo(x+r,y);X.arc(x,y,r,0,Math.PI*2)}
function fechoPata(r){
  const{W,H}=VIEW,min=Math.min(W,H),R=Math.max(r,min*.24),borda=min*.05,x=W/2,y=H/2+R*.4;
  X.fillStyle='#1f8070';X.beginPath();X.rect(0,0,W,H);
  if(r>0){disco(x,y,r);for(const[dx,dy]of DEDOS)disco(x+dx*R,y+dy*R,r*.34)}
  X.fill('evenodd');
  // almofadinhas: cheias com a mão fechada, um aro em volta do buraco enquanto ele está aberto
  X.fillStyle='#7fe0cc';X.beginPath();disco(x,y,Math.max(R*.8,r+borda));if(r>0)disco(x,y,r);X.fill('evenodd');
  for(const[dx,dy]of DEDOS){
    const tx=x+dx*R,ty=y+dy*R,fora=Math.max(R*.34,r*.34+borda),l=Math.hypot(dx,dy),ux=dx/l,uy=dy/l;
    X.fillStyle='#7fe0cc';X.beginPath();disco(tx,ty,fora);if(r>0)disco(tx,ty,r*.34);X.fill('evenodd');
    X.fillStyle='#fff6e2';X.beginPath();
    X.moveTo(tx+ux*(fora+R*.26),ty+uy*(fora+R*.26));
    X.lineTo(tx+ux*fora*.9-uy*R*.11,ty+uy*fora*.9+ux*R*.11);
    X.lineTo(tx+ux*fora*.9+uy*R*.11,ty+uy*fora*.9-ux*R*.11);
    X.fill();
  }
}
export function drawChefao(){
  const c=G.chefao,{W,H}=VIEW,cam=Math.round(c.cam),g=chao(),calm=calmo();
  const treme=!calm&&c.fase==='chegada'&&c.tremor>0&&(G.time*30|0)%2?1:0;
  X.save();X.translate(0,treme);
  fundo(cam,g);esconderijos(c,cam,g);
  if(c.fase==='chegada'){
    const x=Math.round(W/2),y=H-4;
    if(c.t<2.6){const k=c.t/2.6;fe(X,x,g+4,10+k*70|0,3+k*9|0,'rgba(25,30,60,.32)')}
    else{
      const k=Math.min(1,(c.t-2.6)/.5),cai=calm?0:Math.round(Math.sin(k*Math.PI)*-18);
      fe(X,x,g+4,80,12,'rgba(25,30,60,.32)');
      lagartao(x+(calm?0:Math.round((1-k)*(W*.6+80))),y+cai,k<1?'surpreso':'feliz',c.t>3.1&&c.t<4.2);
    }
  }
  if(c.fase==='cocegas'){
    const sobe=calm?0:Math.round(Math.max(0,1-c.t*4)*60);
    lagartao(Math.round(c.cx-cam)+(!calm&&(G.time*14|0)%2?2:0),H-4+sobe,'gargalhando');
  }
  if(c.fase==='procura')nota(c,cam,g);
  if(c.fase==='final')cenaFinal(c,cam);
  else{
    const a=c.amigo,pulo=c.pulo>0?Math.sin(c.pulo/.5*Math.PI)*16:0;
    bicho(c.par,a.x-cam,g+10-a.z,a.vira,a.anda);
    bicho(c.eu,c.x-cam,g+14-pulo,c.vira,c.anda);
    if(a.aponta!=null)seta(a.x-cam,g-22,c.plano.esconderijos[a.aponta].x-a.x,0);
  }
  if(c.dica===2){
    const f=rodada(c).fora,x=f.x-cam,y=g+f.y,bob=calm?0:Math.sin(G.time*8)*3;
    if(x>8&&x<W-8)seta(x,Math.max(44,y-f.h/2-16)+bob,0,1);
    else{const d=x<0?-1:1;seta(d<0?18+bob:W-18-bob,g-50,d,0)}
  }
  X.restore();
  const imgs=bolhas();
  for(const b of BOLHAS)if(b.t<b.vida){const r=b.r*Math.min(1,b.t*6);X.drawImage(imgs[b.c],b.x-r,b.y-r,r*2,r*2)}
  if(c.fase==='chegada'&&c.t>4&&!calm)fechoPata(Math.max(0,1-(c.t-4)/.6)*Math.hypot(W,H));
  else if(c.abre>0&&!calm)fechoPata((1-c.abre/.5)*Math.hypot(W,H));
}
