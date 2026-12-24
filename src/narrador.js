/* O Professor Besouro em jogo: chega, propõe, acompanha, ajuda e dá o prêmio. */
import {$,clamp} from './util.js';
import {S,sfx,tone,speak} from './audio.js';
import {X,G,VIEW,isCpu} from './state.js';
import {SPD} from './actors.js';
import {fe} from './biomes.js';
import {confetti,setSel} from './rounds.js';
import {hideClue} from './aprender.js';
import {ocupa} from './surprises.js';
import {fruitBox} from './fruits.js';
import {achadas,guardar,colar} from './album.js';
import {surprise} from './sprites/surprises.js';
import * as M from './missions.js';
import {abrirPainel,fecharPainel,stepPainel,dicaPainel,balao,quadro} from './mission-panels.js';
import {abrirDemo,fecharDemo,pularDemo,carimbar,fecharCarimbo,stepDemo,objetivo} from './demo.js';
import {progredir} from './numeros.js';
import {limparNome} from './letras.js';
import {cartao} from './tiles.js';
import {mini} from './sprites/mini.js';
import {SPR} from './sprites/chars.js';
import {FIXAS,COR_FALA} from './falas.js';
import {saveS} from './audio.js';
import {ocupados} from './turma-cena.js';
import {OBJETIVOS,TEMAS_LAB} from './maze.js';
import {ligado} from './ritmo.js';
import {gostou,pesoDe} from './ritmo-cena.js';

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const COR={vermelho:'Vermelho',azul:'Azul',amarelo:'Amarelo'};
const ESCALA=[262,294,330,392,440,523,587,659,784,880];    // sobe a cada argola
let ultima=null,usos=0,labs=0;

// fase: livre, oferta, ativa, pausa, festa ou saindo
const estado=()=>({fase:'livre',g:M.mkGatilho(),id:null,m:null,t:0,parado:0,dica:false,falou:-9,nar:{x:0,y:0,area:0},rastro:[],tatu:null,varre:[],varreT:0});
export function novaRodada(){
  if(G.mis&&G.mis.id==='tatu')correr(1);
  G.mis=estado();$('mOferta').hidden=$('mSair').hidden=true;fecharPainel();fecharDemo();fecharCarimbo();objetivo(null);
}
const painelAberto=()=>!!G.mis&&M.PAINEL.has(G.mis.id)&&(G.mis.fase==='ativa'||G.mis.fase==='festa');
// enquanto há botões na tela, o bicho fica parado e as setas escolhem o botão
export const modal=()=>!!G.mis&&(G.mis.fase==='oferta'||G.mis.fase==='pausa'||G.mis.fase==='demo'||painelAberto());
export const pausado=()=>['oferta','demo','ativa','pausa','festa'].includes(G.mis?.fase);
export function palpiteErrado(){M.palpiteErradoEm(G.mis.g)}

const fala=t=>speak(t,true);
function correr(k){if(G.seeker)G.seeker.speed=SPD*k}
function mostrarBotoes(){
  $('mOferta').hidden=false;balao(G.mis.id);
  setSel(G.input!=='ptr'?$('mSim'):null);
}
function parar(){const a=G.seeker;a.tx=a.goal=null;a.moving=false;G.hold=G.pending=null}

export function oferecer(id){
  const s=G.mis,a=G.seeker;
  if(!id)id=M.escolher({dentro:G.world.areas[a.area].kind==='dentro',figurinhas:achadas(),ultima,labs,gosto:pesoDe});
  parar();hideClue();
  Object.assign(s,{fase:'oferta',id,m:null,t:0,parado:0,dica:false,tatu:null,rastro:[]});
  s.nar={x:a.x-30,y:a.y-4,area:a.area};
  mostrarBotoes();sfx.hint();fala(M.PROPOSTA[id]);s.falou=G.time;
}

function montar(id){
  const a=G.seeker,ocupados=G.sur.itens.map(ocupa);
  if(G.fruits)ocupados.push(...G.fruits.items.filter(f=>!f.got).map(fruitBox));
  const de=a.area===0?{x:a.x,y:a.y}:null;
  if(!M.PAINEL.has(id)&&!de)return null;
  const nivel=id==='labirinto'?S.maze||1:S.nivel?.[id]?.nivel||1;
  const nome=limparNome(S.nome)||limparNome(SPR[a.char].nome);
  const lab=id==='labirinto'?{objetivo:OBJETIVOS[labs%OBJETIVOS.length],tema:TEMAS_LAB[labs++%TEMAS_LAB.length],retrato:VIEW.H>VIEW.W}:{};
  return M.gerar(id,{seed:G.lvl.seed*7+ ++usos,world:G.world,from:de,ocupados,nivel,nome,...lab});
}
// depois da demonstração: agora é a criança
function comecar(){
  const s=G.mis;
  Object.assign(s,{fase:'ativa',t:0,parado:0,dica:true,ajudou:false,rastro:[]});
  if(M.PAINEL.has(s.id)){parar();abrirPainel(s.m,{progresso:andou,fim:premiar});return}   // nos painéis, a resposta só aparece na ajuda
  $('mSair').hidden=false;
  if(s.id==='tatu'){correr(2.2);s.tatu={x:G.seeker.x-14,y:G.seeker.y,area:G.seeker.area,face:1,moving:false}}
}
// orelha: vê a demonstração de novo
export function rever(){
  const s=G.mis;
  if(!s||G.state!=='seeking')return false;
  if(s.fase==='oferta'||s.fase==='pausa'){s.falou=G.time;fala(M.PROPOSTA[s.id]);return true}
  if(s.fase!=='ativa')return s.fase==='demo';
  parar();s.fase='demo';$('mSair').hidden=true;setSel(null);
  abrirDemo(s.id,()=>{s.fase='ativa';s.parado=0;$('mSair').hidden=M.PAINEL.has(s.id)});
  return true;
}
export function aceitar(){
  const s=G.mis;
  if(s.fase==='pausa'){s.fase='ativa';$('mOferta').hidden=true;$('mSair').hidden=false;setSel(null);return}
  if(s.fase!=='oferta')return;
  $('mOferta').hidden=true;setSel(null);
  let m=montar(s.id);
  if(!m){s.id=M.escolher({dentro:true,figurinhas:achadas(),ultima,gosto:pesoDe});m=montar(s.id);fala(M.PROPOSTA[s.id])}
  gostou(s.id,'i');
  Object.assign(s,{fase:'demo',m,t:0,parado:0,dica:false,rastro:[]});
  ultima=s.id;parar();
  abrirDemo(s.id,comecar);
}
function sair(){
  const s=G.mis;
  if(s.id==='tatu')correr(1);
  M.adiar(s.g);$('mOferta').hidden=$('mSair').hidden=true;fecharPainel();setSel(null);objetivo(null);
  Object.assign(s,{fase:'saindo',t:0,m:null,tatu:null,dica:false});
}
export function recusar(){
  const s=G.mis;
  if(s.fase!=='oferta'&&s.fase!=='pausa')return;
  gostou(s.id,s.fase==='oferta'?'r':'a',s.t<15);
  fala('Tudo bem! Até já!');sair();
}
export function desistir(){
  const f=G.mis.fase;
  if(f==='ativa'||f==='pausa'){gostou(G.mis.id,'a',G.mis.t<15);fala('Tudo bem! Até já!');sair()}
}
export function repetir(){
  const s=G.mis;
  if(!s||s.fase==='livre'||s.fase==='saindo'||s.fase==='festa')return false;
  if(G.time-s.falou>2.5){s.falou=G.time;fala(M.PROPOSTA[s.id])}
  return true;
}
// tecla X ou ação segurada no controle: repete a instrução e mostra continuar ou desistir
export function pedirPausa(){
  const s=G.mis;
  if(s.fase!=='ativa'||M.PAINEL.has(s.id))return false;
  repetir();parar();s.fase='pausa';$('mSair').hidden=true;mostrarBotoes();
  return true;
}
export function tocarNarrador(p){
  const s=G.mis;
  if(s.fase==='livre'||s.fase==='saindo'||s.nar.area!==G.view)return false;
  if(Math.abs(p.x-s.nar.x)>(grande()?19:13)||p.y<s.nar.y-(grande()?54:36)||p.y>s.nar.y-12)return false;   // só o desenho, para não tapar o chão
  repetir();return true;
}
function andou(){G.mis.parado=0;G.mis.dica=false}

function premiar(){
  const s=G.mis,a=G.seeker,id=s.id;
  if(id==='labirinto')S.mazeProg=progredir(S.mazeProg,s.ajudou,5),S.maze=S.mazeProg.nivel;
  else S.nivel={...S.nivel,[id]:progredir(S.nivel?.[id],s.ajudou)};
  saveS();gostou(id,'t');G.ajudas++;objetivo(s.m);carimbar();
  Object.assign(s,{fase:'festa',t:0,dica:false});$('mSair').hidden=true;
  if(id==='tatu')correr(1);
  M.concluir(s.g);G.run.stars++;G.hintT=0;
  confetti(a.area);sfx.found();fala(M.festejo(s.m));
  const lista=M.ajudaForte(G.spots,ocupados());if(G.turma)G.turma.ajudas+=3;
  s.varre=lista.map(i=>G.spots[i]);s.varreT=lista.length?3:0;
  for(const x of s.varre)x.checked=true;
  G.arrowT=4;
  fala(lista.length?FIXAS.procurei:FIXAS.muitoBem);
  if(guardar(id))colar(id,a.x-G.cam.x,a.y-24-G.cam.y);
}

const livre=()=>G.state==='seeking'&&!isCpu(G.seeker.char)&&S.missions&&!G.busy&&!G.trans&&!G.sur.cena&&!G.seeker.goal&&
  G.clueT<=0&&G.arrowT<=0&&G.spots.every(x=>x.hint<=0)&&!document.hidden;

function eventos(l){
  const s=G.mis;
  for(const e of l){
    if(e.ev==='fim'){premiar();return}
    if(e.ev==='errado'){fala(e.fala);continue}
    andou();
    if(s.id==='formigas'){sfx.count(e.n);fala(e.fala)}
    else if(s.id==='tatu')tone(ESCALA[e.n-1],.18,'triangle',.13);
    else if(s.id==='besouros'){sfx.sel();if(e.ev==='pegou')fala(COR_FALA[e.cor])}
    else if(s.id==='nome'){sfx.sel();fala(e.fala)}
    else sfx.count(e.n);
  }
}
// grande só para conversar; acompanhando, fica do tamanho de um bichinho
const grande=()=>G.mis.fase==='oferta'||G.mis.fase==='pausa';
function voar(dt){
  const s=G.mis,a=G.seeker,n=s.nar;
  if(n.area!==a.area){n.area=a.area;n.x=a.x-30;n.y=a.y-4}
  const d=grande()?30:20,lado=a.x-G.cam.x<60?d:-d,k=1-Math.exp(-4*dt);
  const tx=clamp(a.x+lado,G.cam.x+22,G.cam.x+VIEW.W-22),ty=Math.max(a.y-4,G.cam.y+G.hudH+(grande()?60:38));
  n.x+=(tx-n.x)*k;n.y+=(ty-n.y)*k;
}
function seguir(dt){
  const s=G.mis,a=G.seeker,r=s.rastro;
  if(s.id==='formigas'&&(!r.length||r[0].area!==a.area||Math.hypot(a.x-r[0].x,a.y-r[0].y)>=3)){
    r.unshift({x:a.x,y:a.y,area:a.area});if(r.length>40)r.pop();
  }
  const t=s.tatu;if(!t)return;
  if(t.area!==a.area){t.area=a.area;t.x=a.x-14;t.y=a.y}
  const dx=a.x-t.x,dy=a.y-t.y,d=Math.hypot(dx,dy);t.moving=d>20;
  if(t.moving){const p=Math.min(d-20,SPD*3*dt);t.x+=dx/d*p;t.y+=dy/d*p;if(Math.abs(dx)>2)t.face=dx>0?1:-1}
}

export function stepMissao(dt){
  const s=G.mis;if(!s)return;
  stepDemo(dt);
  objetivo(G.state==='seeking'&&['demo','ativa','pausa','festa'].includes(s.fase)?s.m:null);
  if(G.state!=='seeking'){if(s.fase!=='livre')novaRodada();return}
  if(isCpu(G.seeker.char))return;
  if(s.varreT>0)s.varreT-=dt;
  if(s.fase==='livre'){
    if(!S.missions||!ligado(S.ritmo,'missoes'))return;
    if(!S.ritmo.tudo&&!S.ritmo.vistas.includes('missoes'))s.g.espera=Math.min(s.g.espera,15);   // na estreia, chega cedo
    M.stepGatilho(s.g,dt);
    if(M.deveOferecer(s.g,livre()))oferecer();
    return;
  }
  s.t+=dt;voar(dt);seguir(dt);
  if(painelAberto())stepPainel(dt);
  if(s.fase==='ativa'){
    if(!M.PAINEL.has(s.id)&&G.seeker.area===0&&!G.trans)eventos(M.tocar(s.m,G.seeker));
    if(s.fase!=='ativa')return;
    s.parado+=dt;
    if(s.parado>=M.SEM_PROGRESSO){
      s.parado=0;s.dica=true;s.ajudou=true;s.falou=G.time;fala(M.PROPOSTA[s.id]);
      if(M.PAINEL.has(s.id))dicaPainel();
    }
  }else if(s.fase==='festa'){
    if(s.t>(M.PAINEL.has(s.id)?2.8:3.2)){fecharPainel();Object.assign(s,{fase:'saindo',t:0,tatu:s.tatu});setSel(null)}
  }else if(s.fase==='saindo'&&s.t>1.4)Object.assign(s,{fase:'livre',id:null,m:null,tatu:null});
}
// usado pelos testes: começa uma missão específica na hora (com oferta=true, só a proposta)
export function iniciarMissao(id,oferta=false){
  if(G.state!=='seeking'||isCpu(G.seeker.char))return false;
  if(G.mis.fase!=='livre'){const g=G.mis.g;novaRodada();G.mis.g=g}
  oferecer(id);
  if(!oferta){aceitar();pularDemo()}
  return true;
}
// onde a seta de ajuda aponta
export function alvoSeta(){
  const s=G.mis;
  if(!s||s.fase!=='ativa'||!s.dica||M.PAINEL.has(s.id)||G.view!==0)return null;
  return M.alvo(s.m,G.seeker);
}

/* ------------------------------------------------------------------ desenho */
const SHADOW='rgba(25,30,60,.24)';
function desenhar(c,x,y,vira=false){
  x=Math.round(x);y=Math.round(y);
  if(!vira){X.drawImage(c,x-Math.round(c.width/2),y-c.height+1);return}
  X.save();X.translate(x,0);X.scale(-1,1);X.drawImage(c,-Math.round(c.width/2),y-c.height+1);X.restore();
}
const passo=(v=6)=>calmo()?0:G.time*v|0;
const FLOR={vermelho:'Vermelha',azul:'Azul',amarelo:'Amarela'};
function chao(it){fe(X,it.x,it.y,it.r||7,2,SHADOW);desenhar(it.c,it.x,it.y-(it.z||0))}
function coisas(){
  const s=G.mis,m=s.m,l=[],festa=s.fase==='festa',a=G.seeker;
  const poe=(x,y,c,extra)=>l.push({x,y,c,...extra});
  if(!m)return l;
  if(m.id==='formigas'){
    const h=m.formigueiro;poe(h.x,h.y,quadro('formigueiro',festa?'festa':'parado',passo()),{r:22});
    let n=0;
    for(const f of m.formigas){
      if(!f.segue){poe(f.x,f.y,quadro('formiga','parada'));continue}
      n++;
      if(festa){poe(h.x-24+n*9,h.y+5,quadro('formiga','andando',passo()));continue}
      const p=s.rastro[Math.min(s.rastro.length-1,n*5)]||a;
      if((p.area??a.area)===0)poe(p.x,p.y,quadro('formiga',a.moving?'andando':'parada',passo(8)));
    }
  }else if(m.id==='besouros'){
    for(const f of m.flores)poe(f.x,f.y,quadro('flor'+FLOR[f.cor],f.feito?'festa':'parada',passo()),{r:10});
    for(const b of m.besouros){
      const id='besouro'+COR[b.cor];
      if(b.feito){const f=m.flores.find(f=>f.cor===b.cor);poe(f.x,f.y+1,quadro(id,'parado'),{z:18})}
      else if(m.leva===b.cor){if(a.area===0)poe(a.x,a.y+1,quadro(id,'andando',passo()),{z:22})}
      else poe(b.x,b.y,quadro(id,'parado'),{balanca:m.bateu});
    }
    // flor errada: o besouro balança a cabeça
    if(m.bateu&&m.leva&&!calmo()){const b=l.find(o=>o.z===22);if(b)b.x+=Math.sin(G.time*22)*2}
  }else if(m.id==='tatu'){
    for(const g of m.argolas)if(!g.got)poe(g.x,g.y,quadro('argola','girando',passo(8)));
  }else if(m.id==='pegadas'){
    m.pegadas.forEach((p,i)=>{if(i<=m.n)poe(p.x,p.y,quadro('pegada','parada'),{r:1,piso:true})});
    if(m.n>=m.pegadas.length){
      poe(m.ninho.x,m.ninho.y,quadro('ninho',festa?'festa':'vazio',passo()),{r:22});
      if(festa){const q=surprise('ovo').frames.dinoFilhote[passo(6)%2].c;poe(m.ninho.x+28,m.ninho.y+2,q)}
    }
  }else if(m.id==='nome'){
    // as que faltam ficam no chão; a próxima pula
    m.letras.forEach((p,i)=>{if(!p.pega)poe(p.x,p.y,cartao(p.c,i===m.n?'#ffd23f':'#fff6e2'),{z:i===m.n&&!calmo()?Math.abs(Math.sin(G.time*6))*4:0})});
  }else if(m.id==='cristais'){
    for(const c of m.cristais)poe(c.x,c.y,quadro('cristal',c.aceso?'aceso':'apagado',passo()));
    if(festa&&a.area===0)poe(a.x+24,a.y+1,surprise('heroi').frames.espada[passo(6)%2].c,{r:14});
  }
  return l;
}
// entra na lista ordenada por altura do desenho do mundo
export function missionList(list,A,seen){
  const s=G.mis;if(!s||G.state!=='seeking')return;
  if(A.id===0)for(const it of coisas())if(seen(it.x-30,it.x+30,it.y-60,it.y+8))list.push([it.piso?0:it.y,chao,it]);
  const t=s.tatu;
  if(t&&t.area===A.id)list.push([t.y,()=>{
    fe(X,t.x,t.y,11,3,SHADOW);
    desenhar(quadro('tatu',s.fase==='festa'?'tchau':t.moving?'correndo':'parado',passo(10)),t.x,t.y,t.face<0);
  }]);
}
function facho(x,y,alfa){
  const top=G.cam.y-4;
  X.fillStyle=`rgba(255,240,150,${alfa})`;X.beginPath();X.moveTo(x-7,top);X.lineTo(x+7,top);X.lineTo(x+20,y);X.lineTo(x-20,y);X.fill();
  fe(X,x,y,20,5,`rgba(255,240,150,${alfa})`);
}
export function drawNarrador(A){
  const s=G.mis;if(!s||G.state!=='seeking')return;
  if(s.varreT>0)for(const x of s.varre)if(x.area===A.id)facho(x.x,x.y+3,Math.min(.4,s.varreT*.3));
  const alvo=alvoSeta();                                   // o próximo alvo pulsa
  if(alvo&&A.id===0){const p=calmo()?0:Math.sin(G.time*7)*2;fe(X,alvo.x,alvo.y,13+p,5+p/2,'rgba(255,210,63,.55)')}
  const n=s.nar;if(s.fase==='livre'||n.area!==A.id)return;
  const calm=calmo(),chega=s.fase==='oferta'&&!calm?Math.min(1,s.t/1):1,vai=s.fase==='saindo'?Math.min(1,s.t/1.4):0;
  if(s.fase==='oferta'&&s.t<2.5)facho(n.x,n.y+2,.35);
  const est=s.fase==='festa'?'festa':s.fase==='oferta'||s.fase==='pausa'||G.time-s.falou<2.5?'falando':'voando';
  const sobe=14+(calm?0:Math.sin(G.time*5)*3)+(1-chega)*110+vai*(calm?0:130);
  if(!vai||!calm){fe(X,n.x,n.y,10,2,SHADOW);desenhar(grande()?quadro('narrador',est,passo(6)):mini('besouro',passo(6)%2),n.x,n.y-sobe,G.seeker.x<n.x)}
}
export function missionLights(light){
  const s=G.mis;if(!s||s.fase==='livre'||G.state!=='seeking')return;
  if(s.nar.area===0)light(s.nar.x,s.nar.y-32,40);
  for(const it of coisas())light(it.x,it.y-10,24);
}
