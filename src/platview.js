/* Fase de plataforma em jogo: entrada por toque, teclado e controle, câmera, paralaxe e desenho. */
import {$,OL,clamp,mkCanvas,mulberry} from './util.js';
import {S,saveS,sfx,tone,speak,wake} from './audio.js';
import {X,G,VIEW,hush,toque as comDedo} from './state.js';
import {fe,px} from './biomes.js';
import {jingle} from './jingles.js';
import {SPR} from './sprites/chars.js';
import {surprise} from './sprites/surprises.js';
import {platSprites} from './sprites/platform.js';
import {gerarFase,criarJogo,passo,proximoNivel,DT,CHAO,ALT_TELA} from './platform.js';
import {MODOS} from './falas.js';
import {borboleta,arcoIris,posArco,DUR_FIM,BALOES} from './plat-enfeites.js';

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const nivelSalvo=()=>clamp((S.plat&&S.plat.nivel)|0||1,1,3);
const LARG_FUNDO=480,ALT_FUNDO=110;

/* ------------------------------------------------------------- entrada */
// dedos em cada botão, teclas seguradas e controle
const toque={pEsq:new Set(),pDir:new Set(),pPulo:new Set()},teclas={esq:new Set(),dir:new Set(),pulo:new Set()};
const pad={x:0,act:false};
let aperto=false;
function pular(){aperto=true;if(G.plat&&G.plat.demo!==null)fimDemo()}
function soltarTudo(){
  for(const k in toque){toque[k].clear();$(k).classList.remove('on')}
  for(const k in teclas)teclas[k].clear();
  pad.x=0;pad.act=aperto=false;
}
export const platBlur=soltarTudo;
function solta(e){for(const k in toque)if(toque[k].delete(e.pointerId)&&!toque[k].size)$(k).classList.remove('on')}
for(const id in toque){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{
    e.preventDefault();wake();if(!G.plat)return;
    toque[id].add(e.pointerId);b.classList.add('on');if(id==='pPulo')pular();
  });
  b.addEventListener('lostpointercapture',solta);
  b.addEventListener('contextmenu',e=>e.preventDefault());
}
addEventListener('pointerup',solta);
addEventListener('pointercancel',solta);
document.addEventListener('visibilitychange',()=>{if(document.hidden)soltarTudo()});
$('pSair').addEventListener('click',()=>{wake();sfx.sel();fechar(false)});

const TECLA={ArrowLeft:'esq',a:'esq',ArrowRight:'dir',d:'dir',' ':'pulo',ArrowUp:'pulo',w:'pulo',Enter:'pulo'};
// devolve true quando a tecla é da fase
export function platKey(k,desce,repetida){
  if(k==='Escape'){if(desce)fechar(false);return true}
  const q=TECLA[k];if(!q)return false;
  if(!desce)teclas[q].delete(k);
  else{teclas[q].add(k);if(q==='pulo'&&!repetida)pular()}
  return true;
}
export function platPad(x,act,desceu,menu){
  pad.x=x;pad.act=act;
  if(!G.plat)return;
  if(menu)fechar(false);else if(desceu)pular();
}

/* -------------------------------------------------------- abrir e fechar */
/* opts: seed, char, nivel (padrão: o salvo), tema (padrão: o bioma da fase) e onExit(terminou). */
export function abrirPlataforma({seed,char=G.p[0],nivel=nivelSalvo(),tema=null,onExit}){
  const st=criarJogo(gerarFase(seed,nivel,tema)),primeira=comDedo()&&!(S.plat&&S.plat.demo);
  soltarTudo();hush();
  for(const id of['hud','clue','toast','say','bPulo','mSair','bOuvir'])$(id).hidden=true;
  $('plat').hidden=false;$('pDemo').hidden=!primeira;
  $('pSair').hidden=!!G.modo;                              // nos modos do menu, quem sai é a casa
  G.plat={gen:G.gen,st,char,onExit,nivel,acc:0,t:0,sai:0,anda:0,demo:primeira?0:null,parts:[],
    camX:null,bioma:tema||G.lvl.biome,noite:!tema&&!!G.lvl.night,fase:st.fase,bx:null,by:0,estourados:0};
  if(primeira){$('pMao').src=platSprites().mao.toDataURL();speak('Aperte aqui para pular!',true)}
}
function fimDemo(){
  G.plat.demo=null;$('pDemo').hidden=true;
  S.plat={nivel:nivelSalvo(),demo:true};saveS();
}
function guardar(){soltarTudo();$('plat').hidden=true;G.plat=null}
function fechar(terminou){
  const P=G.plat;if(!P||P.gen!==G.gen)return;
  if(P.demo!==null)fimDemo();
  S.plat={nivel:proximoNivel(P.nivel,P.st.quedas,terminou),demo:true};saveS();
  guardar();$('hud').hidden=!['hiding','hidden','seeking','found'].includes(G.state);
  $('mSair').hidden=G.mis.fase!=='ativa';
  if(P.onExit)P.onExit(terminou);
}

/* --------------------------------------------------------------- a cada quadro */
const SOM={
  pulo:()=>tone(392,.14,'square',.05,0,1.9),
  pouso:()=>tone(150,.05,'triangle',.07),
  moeda:()=>jingle('moeda'),
  bloco:()=>jingle('blocoSurpresa'),
  boing:()=>tone(196,.32,'triangle',.13,0,3),
  pisa:()=>tone(520,.12,'triangle',.12,0,.5),
  empurra:()=>tone(233,.14,'triangle',.1),
  caiu:()=>sfx.hide(),
  ponte:()=>jingle('figurinha'),
  fim:()=>{sfx.found();speak(MODOS.arco,true)},
  entra:()=>{sfx.hide();speak(MODOS.salinha,true)},
  volta:()=>sfx.hide(),
  bandeira:()=>{tone(523,.1,'triangle',.12);tone(784,.18,'triangle',.12,.1);speak(MODOS.bandeira,true)}
};
function efeito(P,e){
  SOM[e]();
  const h=P.st.h,F=P.st.fase;
  if(e==='pouso'||e==='boing')for(const d of[-1,1])P.parts.push({x:h.x+d*4,y:h.y-1,vx:d*18,vy:-8,g:20,t:.35,c:'#fff6e2'});
  if(e==='bloco'){const b=F.solidos.find(s=>s.k==='bloco'&&s.usado&&Math.abs(s.x+8-h.x)<16);
    if(b)P.parts.push({x:b.x+8,y:b.y-6,vx:0,vy:-60,g:140,t:.7,moeda:true})}
  if(e==='fim')for(let i=0;i<30;i++)P.parts.push({x:F.meta.x+(Math.random()-.5)*60,y:F.meta.y-70-Math.random()*40,vx:(Math.random()-.5)*20,vy:30+Math.random()*40,g:20,t:1.2,c:['#ffd23f','#ff5a5a','#5ff0ff','#f7a8b8','#9be07a'][i%5]});
}
// devolve true enquanto a fase está aberta: o resto do jogo fica parado
export function stepPlat(dt){
  const P=G.plat;if(!P)return false;
  if(P.gen!==G.gen){guardar();return false}           // voltou ao menu por fora
  P.t+=dt;P.acc+=dt;
  if(P.demo!==null){P.demo+=dt;moverMao(P);if(P.demo>9)fimDemo()}
  const inp={x:0,jump:false,press:false};
  while(P.acc>=DT){
    P.acc-=DT;
    inp.x=clamp((toque.pDir.size||teclas.dir.size?1:0)-(toque.pEsq.size||teclas.esq.size?1:0)+pad.x,-1,1);
    inp.jump=!!(toque.pPulo.size||teclas.pulo.size||pad.act);
    inp.press=aperto;aperto=false;
    if(!P.st.fim)for(const e of passo(P.st,inp))efeito(P,e);
    P.anda=inp.x&&!P.st.bolha?P.anda+DT:0;
  }
  for(let i=P.parts.length-1;i>=0;i--){const p=P.parts[i];p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.g*dt;if(p.t<=0)P.parts.splice(i,1)}
  if(P.fase!==P.st.fase){P.fase=P.st.fase;P.camX=P.bx=null;P.parts.length=0}   // passou pelo cano
  if(P.st.fim){
    P.sai+=dt;
    while(P.estourados<BALOES.length&&posArco(P.sai)>=BALOES[P.estourados].p){P.estourados++;tone(700+P.estourados*180,.08,'square',.08,0,.5)}
    if(P.sai>DUR_FIM)fechar(true);
  }
  return true;
}
// a mãozinha alterna entre a seta e o botão de pulo
function moverMao(P){
  const alvo=$(calmo()||(P.demo%4)>=2?'pPulo':'pDir'),m=$('pMao');
  const bate=calmo()?0:Math.abs(Math.sin(P.demo*6))*12;
  m.style.left=alvo.offsetLeft+alvo.offsetWidth/2+'px';
  m.style.top=alvo.offsetTop+alvo.offsetHeight*.3-bate+'px';
}

/* ------------------------------------------------------------- paisagem */
const TEMA={
  fazenda:{ceu:['#8fd0ff','#bfe3ff','#e8f6ff'],longe:'#8fca7a',perto:'#4c973d',terra:'#a86a3d',escuro:'#8a5a34',topo:'#62b24b',claro:'#9be07a',forma:'arvore'},
  bosque:{ceu:['#ffc88a','#ffd9a0','#ffeac4'],longe:'#d98a3a',perto:'#a8481f',terra:'#8a5a34',escuro:'#6b4226',topo:'#9aa648',claro:'#d5df7a',forma:'arvore'},
  praia:{ceu:['#4aa8e8','#8fd0ff','#d6f0ff'],longe:'#2f8fd8',perto:'#3fa34a',terra:'#d6c088',escuro:'#c4a870',topo:'#f4e4b4',claro:'#fff6e2',forma:'palmeira'},
  neve:{ceu:['#a9bedb','#cfdcf0','#eaf1fb'],longe:'#c3d3ea',perto:'#236b5a',terra:'#8a9ab8',escuro:'#6f7f9e',topo:'#f8fbff',claro:'#ffffff',forma:'pinheiro'},
  deserto:{ceu:['#f6b26a','#ffc88a','#ffd9a0'],longe:'#d97a4a',perto:'#3f8a4a',terra:'#c4924a',escuro:'#a87a38',topo:'#efc67d',claro:'#f6d596',forma:'cacto'},
  dinos:{ceu:['#8fd0ff','#bfe3ff','#ffe2b8'],longe:'#6aa88a',perto:'#2a7d3b',terra:'#9a6e3c',escuro:'#7d5a30',topo:'#7fb24a',claro:'#a4d466',forma:'palmeira'},
  cidade:{ceu:['#8fd0ff','#bfe3ff','#eaf1fb'],longe:'#b8c4d6',perto:'#7f8fa8',terra:'#8a8578',escuro:'#6e6a60',topo:'#cdc8bd',claro:'#eaf1fb',forma:'predio'},
  jardim:{ceu:['#8fd0ff','#bfe3ff','#eaf6e0'],longe:'#a4d466',perto:'#3fa34a',terra:'#a87a4a',escuro:'#8a5a34',topo:'#7fb24a',claro:'#c8f08a',forma:'arvore'},
  cristais:{ceu:['#241a3a','#2f2250','#3d2c66'],longe:'#4a3a70',perto:'#2b2048',terra:'#6a5a80',escuro:'#4f4066',topo:'#9a8ac0',claro:'#c8b8f0',forma:'cristal'},
  nuvens:{ceu:['#6ab8f0','#9ad4ff','#d6f0ff'],longe:'#eaf6ff',perto:'#ffffff',terra:'#d6e4f8',escuro:'#b8cbe8',topo:'#ffffff',claro:'#fff6e2',forma:'nuvem'},
  noite:{ceu:['#101838','#1c2858','#2c3c74'],longe:'#27406a',perto:'#173a3a',terra:'#4a4266',escuro:'#373050',topo:'#3f7a5a',claro:'#6aa884',forma:'pinheiro'},
  doce:{ceu:['#ffc8dc','#ffdcea','#fff0f4'],longe:'#f7a8c8',perto:'#d65a80',terra:'#a86a3d',escuro:'#8a5030',topo:'#ff9ac0',claro:'#fff6e2',forma:'doce'}
};
const FUNDOS={};
// duas camadas por bioma, pintadas uma vez só e repetidas de lado
function fundos(bioma){
  if(FUNDOS[bioma])return FUNDOS[bioma];
  const T=TEMA[bioma],H=ALT_FUNDO,r=mulberry(bioma.length*977+bioma.charCodeAt(0));
  const camada=fn=>{const c=mkCanvas(LARG_FUNDO,H),x=c.getContext('2d');fn(x);return c};
  const voltas=fn=>{for(const d of[-LARG_FUNDO,0,LARG_FUNDO])fn(d)};
  const longe=camada(x=>{
    px(x,T.longe,0,H-30,LARG_FUNDO,30);
    for(let a=0;a<LARG_FUNDO;a+=60){const rx=38+r()*20|0,ry=22+r()*30|0;voltas(d=>fe(x,a+d,H-28,rx,ry,T.longe))}
  });
  const perto=camada(x=>{
    for(let a=20;a<LARG_FUNDO;a+=56+(r()*40|0)){
      const h=26+(r()*24|0);
      voltas(d=>{const b=a+d,y=H-h;
        if(T.forma==='arvore'){px(x,T.perto,b-2,y,5,h);fe(x,b,y,13,11,T.perto);fe(x,b-8,y+7,8,7,T.perto);fe(x,b+9,y+6,8,7,T.perto)}
        else if(T.forma==='pinheiro')for(let i=0;i<h;i++){const w=1+(i%14)*.6+i*.15|0;px(x,T.perto,b-w,y+i,w*2,1)}
        else if(T.forma==='cacto'){px(x,T.perto,b-3,y,7,h);px(x,T.perto,b-11,y+10,4,12);px(x,T.perto,b-11,y+19,9,4);px(x,T.perto,b+8,y+5,4,14);px(x,T.perto,b+3,y+16,9,4)}
        else if(T.forma==='palmeira'){px(x,T.perto,b-1,y,4,h);for(const s of[-1,1])for(let i=0;i<15;i++){px(x,T.perto,b+s*i,y-Math.sin(i/14*Math.PI)*7+i*i/30,3,3)}}
        else if(T.forma==='cristal'){for(const[dx,k]of[[-8,.6],[0,1],[9,.75]]){const alt=h*k|0;for(let i=0;i<alt;i++){const l=Math.min(4,1+i/3|0);px(x,T.perto,b+dx-l,H-alt+i,l*2,1)}px(x,'#5ff0ff',b+dx-1,H-alt+3,1,5)}}
        else if(T.forma==='nuvem'){fe(x,b,y+14,15,10,T.perto);fe(x,b-12,y+19,10,7,T.perto);fe(x,b+13,y+18,11,8,T.perto)}
        else if(T.forma==='doce'){px(x,'#fff6e2',b-1,y,3,h);fe(x,b,y,11,11,T.perto);fe(x,b,y,7,7,'#fff6e2');fe(x,b,y,3,3,T.perto)}
        else{px(x,T.perto,b-12,y-8,26,h+8);for(let wy=y-3;wy<H-10;wy+=9)for(let wx=b-8;wx<b+10;wx+=8)px(x,'#ffd23f',wx,wy,3,4)}
      });
    }
    px(x,T.perto,0,H-8,LARG_FUNDO,8);
  });
  return FUNDOS[bioma]={longe,perto};
}
function repetir(img,desl,y){
  for(let x=-Math.round(((desl%LARG_FUNDO)+LARG_FUNDO)%LARG_FUNDO);x<VIEW.W;x+=LARG_FUNDO)X.drawImage(img,x,y);
}

/* --------------------------------------------------------------- desenho */
function bloco(x,y,w,h,c){px(X,OL,x-1,y-1,w+2,h+2);px(X,c,x,y,w,h)}
function chao(s,T,x0,x1,base){
  const a=Math.max(s.x,x0),b=Math.min(s.x+s.w,x1);if(b<=a)return;
  px(X,T.terra,a,s.y,b-a,base-s.y);
  for(let p=Math.floor(a/13)*13;p<b;p+=13)for(let q=s.y+9;q<base;q+=14){const d=((p/13+q)%3+3)%3*3;if(p+d>=a&&p+d+3<=b)px(X,T.escuro,p+d,q,3,2)}
  px(X,T.topo,a,s.y,b-a,5);px(X,T.claro,a,s.y+1,b-a,1);px(X,OL,a,s.y-1,b-a,1);
  for(let p=Math.floor(a/7)*7;p<b;p+=7)if(p>=a&&p+2<=b)px(X,T.topo,p,s.y+5,2,2);
  if(a===s.x)px(X,OL,a,s.y,1,base-s.y);
  if(b===s.x+s.w)px(X,OL,b-1,s.y,1,base-s.y);
}
const quadro=(n,ms)=>calmo()?0:(G.time*ms|0)%n;
function bicho(P){
  const{st}=P,h=st.h,s=SPR[P.char],k=quadro(4,9),anda=P.anda>0&&h.chao;
  let y=Math.round(h.y),img=s.f[0];
  if(anda)img=s.f[[0,1,0,2][k]];else if(!calmo()&&G.time%3.2<.13)img=s.blink;
  const x=Math.round(h.x-8);
  if(st.fim){                                                   // escorrega pelo arco-íris
    const[ax,ay]=arcoIris(st.fase.meta,posArco(P.sai));
    X.drawImage(img,Math.round(ax-8),Math.round(ay-20));
    return;
  }
  if(h.chao)fe(X,h.x,h.chao.y,6,1,'rgba(25,30,60,.24)');
  X.drawImage(img,x,y-20-(anda?k%2:0));
  if(st.bolha){const b=platSprites().bolha;X.globalAlpha=.75;X.drawImage(b,Math.round(h.x-b.width/2),y-24);X.globalAlpha=1}
}
function cano(x,y){
  const f=surprise('cano').frames.parado[0];
  fe(X,x,y,18,2,'rgba(25,30,60,.24)');X.drawImage(f.c,Math.round(x-f.w/2),Math.round(y-f.h+1));
}
// a borboleta voa um pouco à frente, mostrando a próxima moeda ou o cano do fim
function guia(P){
  const F=P.st.fase,h=P.st.h;
  const m=F.moedas.find(m=>!m.got&&m.x>h.x+12&&m.x<h.x+110),ax=m?m.x:Math.min(h.x+44,F.meta.x),ay=m?m.y-14:h.y-34;
  if(P.bx===null||calmo()){P.bx=ax;P.by=ay}else{P.bx+=(ax-P.bx)*.05;P.by+=(ay-P.by)*.05}
  borboleta(X,P.bx,P.by+(calmo()?0:Math.sin(G.time*6)*3),quadro(2,8));
}
function arcoFinal(P){
  const meta=P.st.fase.meta;
  for(let i=0;i<=48;i++){
    const[x,y]=arcoIris(meta,i/48);
    ['#ff5a5a','#f2a03d','#ffd23f','#9be07a','#5ff0ff','#b98cf0'].forEach((c,j)=>px(X,c,x-2,y+j*2,4,2));
  }
  BALOES.forEach((b,i)=>{
    const[x,y]=arcoIris(meta,b.p),by=y-18;
    if(i>=P.estourados){fe(X,x,by,6,7,b.cor);px(X,'#ffffff',x-3,by-4,2,2);px(X,OL,x,by+7,1,6)}
    else for(const[dx,dy]of[[-9,0],[9,0],[0,-9],[-6,-6],[6,6]])px(X,b.cor,x+dx,by+dy,2,2);
  });
}
export function drawPlat(){
  const P=G.plat;if(!P||P.gen!==G.gen)return false;
  const{st}=P,F=st.fase,h=st.h,T=TEMA[P.bioma],M=platSprites(),{W,H}=VIEW,retrato=H>W;
  // a câmera segue de lado, sem travar nas pontas: o bichinho nunca fica sob os botões
  const alvo=h.x-W*(retrato?.5:.44);
  P.camX=P.camX===null||calmo()?alvo:P.camX+(alvo-P.camX)*.1;
  const cx=Math.round(P.camX),oy=Math.round((H-ALT_TELA)*.3),base=H-oy;
  const faixa=(H*.36)|0;
  px(X,T.ceu[0],0,0,W,faixa);px(X,T.ceu[1],0,faixa,W,faixa);px(X,T.ceu[2],0,faixa*2,W,H-faixa*2);
  const f=fundos(P.bioma),yf=oy+CHAO+8-ALT_FUNDO;
  repetir(f.longe,cx*.2,yf-14);repetir(f.perto,cx*.45,yf);
  px(X,T.perto,0,yf+ALT_FUNDO,W,H);
  if(P.noite){X.fillStyle='rgba(12,16,56,.45)';X.fillRect(0,0,W,H);for(let i=0;i<30;i++)px(X,'#fff7a0',(i*67)%W,(i*29)%(oy+80),1,1)}
  if(P.bioma==='noite')for(let i=0;i<14;i++){const t=calmo()?0:G.time;           // vaga-lumes
    px(X,'#fff27a',(i*83+Math.sin(t*.7+i)*12+W)%W,oy+60+(i*37)%90+Math.cos(t*.9+i)*8,2,2)}
  X.save();X.translate(-cx,oy);
  const x0=cx-4,x1=cx+W+4,ve=(x,w=0)=>x+w>=x0-24&&x<=x1+24;
  for(const b of F.buracos)if(ve(b.x,b.w)){px(X,'#2b1b2e',b.x,b.y+10,b.w,base-b.y-10);px(X,'#2f5f9a',b.x,b.y+b.fundo,b.w,base-b.y-b.fundo);
    for(let p=b.x+2;p<b.x+b.w-4;p+=9)px(X,'#8fd0ff',p+quadro(3,4),b.y+b.fundo+1,4,1)}
  cano(20,CHAO);
  for(const s of F.solidos){
    if(!ve(s.x,s.w))continue;
    if(s.k==='chao')chao(s,T,x0,x1,base);
    else if(s.k==='bloco')X.drawImage(s.usado?M.usado:M.bloco,s.x,s.y);
    else if(s.k==='tijolo'){bloco(s.x,s.y,s.w,s.h,T.escuro);px(X,T.claro,s.x,s.y,s.w,2);for(let q=s.y+8;q<s.y+s.h;q+=8)px(X,OL,s.x,q,s.w,1)}
    else if(s.k==='plat'){bloco(s.x,s.y,s.w,s.h,'#c9a066');px(X,T.topo,s.x,s.y,s.w,2);for(let p=s.x+11;p<s.x+s.w;p+=12)px(X,'#8a5a34',p,s.y+2,1,4)}
    else{bloco(s.x,s.y,s.w,4,'#ecd09a');for(let p=s.x+3;p<s.x+s.w;p+=6)px(X,'#8a5a34',p,s.y,1,4)}
  }
  if(F.cano&&ve(F.cano.x,20)){const{x,y}=F.cano;                     // cano deitado: é só andar para dentro
    bloco(x-6,y-16,18,16,'#3fa34a');px(X,'#9be07a',x-6,y-13,18,3);bloco(x-10,y-19,5,19,'#3fa34a');
    if(!st.entrou){const b=calmo()?0:Math.sin(G.time*5)*2;px(X,OL,x-4,y-31+b,9,4);px(X,'#ffd23f',x-3,y-30+b,7,2);px(X,'#ffd23f',x-1,y-27+b,3,3)}}
  if(F.bandeira&&ve(F.bandeira.x,16)){const{x,y}=F.bandeira,sobe=st.bandeira?26:12;
    px(X,OL,x-1,y-27,3,27);px(X,'#fff6e2',x,y-26,1,26);bloco(x+2,y-sobe,11,7,st.bandeira?'#ffd23f':'#e8483f')}
  for(const m of F.moveis)if(m.balanco&&ve(m.x,m.w))for(const d of[4,m.w-5])px(X,'#8a5a34',Math.round(m.x)+d,m.y-90,1,90);
  for(const m of F.moveis)if(!m.off&&ve(m.x,m.w)){const x=Math.round(m.x);bloco(x,m.y,m.w,m.h,'#a86a3d');px(X,'#e8c9a0',x,m.y,m.w,2);for(const d of[6,m.w-9])px(X,'#ffd23f',x+d,m.y+3,3,2)}
  for(const t of F.trampolins)if(ve(t.x)){
    X.drawImage(t.t>0?M.amassado:M.cogumelo,Math.round(t.x-M.cogumelo.width/2),t.y-M.cogumelo.height+1);
    if(t.alto)for(const d of[-9,9])px(X,'#ffd23f',t.x+d-1,t.y-18-quadro(3,5),3,3);   // o cogumelo alto brilha
  }
  for(const c of F.caracois){
    if(!ve(c.x))continue;
    const img=c.casca>0?M.casca:M.caracol[quadro(2,2)];
    X.save();X.translate(Math.round(c.x),c.y-img.height+1);if(c.dir>0)X.scale(-1,1);
    X.drawImage(img,-Math.round(img.width/2),0);X.restore();
  }
  for(const m of F.moedas)if(!m.got&&ve(m.x)){const img=M.moeda[quadro(4,6)];X.drawImage(img,Math.round(m.x-img.width/2),Math.round(m.y-img.height/2))}
  cano(F.meta.x,F.meta.y);
  if(st.fim)arcoFinal(P);
  bicho(P);
  if(!st.fim)guia(P);
  for(const p of P.parts){
    if(p.moeda)X.drawImage(M.moeda[quadro(4,12)],Math.round(p.x-5),Math.round(p.y-5));
    else px(X,p.c,p.x,p.y,2,2);
  }
  X.restore();
  // moedas guardadas: uma bolinha para cada, sem número
  const n=F.moedas.length,larg=n*9+3,sx=Math.round((W-larg)/2),pegas=F.moedas.filter(m=>m.got).length;
  px(X,OL,sx,5,larg,11);
  F.moedas.forEach((m,i)=>{const cheio=i<pegas;fe(X,sx+6+i*9,10,3,3,cheio?'#ffd23f':'#5b4a66');if(cheio)px(X,'#fff6e2',sx+5+i*9,9,1,2)});
  if(P.t<.4&&!calmo()){X.fillStyle=OL;X.beginPath();X.rect(0,0,W,H);X.arc(h.x-cx,h.y+oy-10,P.t/.4*Math.hypot(W,H),0,Math.PI*2,true);X.fill('evenodd')}
  return true;
}
