/* O disfarce em jogo: botão da máscara, o objeto com olhinhos e pezinhos, o robô que olha e os finais. */
import {$,OL,clamp} from './util.js';
import {S,saveS,sfx,tone,speak,wake} from './audio.js';
import {X,G,VIEW,isCpu,after,say,hush} from './state.js';
import {SPD} from './actors.js';
import {bounds,pathTo} from './world.js';
import {fe} from './biomes.js';
import {obj} from './sprites/spots.js';
import {MISC} from './sprites/misc.js';
import {pix} from './sprites/disfarce.js';
import {encosta} from './alcance.js';
import {banner,showResult,confetti} from './rounds.js';
import {iniciarBusca,oficina} from './robo-cena.js';
import {abrirDemo} from './demo.js';
import {desvio,V_ANDA} from './robo.js';
import * as D from './disfarce.js';
import {ligado} from './ritmo.js';
import {DISFARCE} from './falas.js';
import {FALA_HA,FALA_OBJETO,FALA_CUTUCA,FALA_PSIU,FALA_ENCOSTA,FALA_EM_CIMA,FALA_QUASE,FALA_DESISTO,FALA_GANHOU,FALA_ACHEI,FALA_ABRACO} from './robo-falas.js';

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const fala=t=>speak(t,true);
const SHADOW='rgba(25,30,60,.24)',VERDE='rgba(110,220,100,.55)',AMARELO='rgba(255,210,63,.65)';

export const podeDisfarcar=()=>ligado(S.ritmo,'disfarce')&&G.state==='hiding'&&!G.disf&&!!G.seeker&&isCpu(G.seeker.char)&&!G.busy&&!G.trans&&!G.sur.cena&&!G.plat;

/* ---- virar objeto */
export function disfarcar(){
  if(!podeDisfarcar())return false;
  const h=G.hider,r=G.seeker;
  h.tx=h.goal=null;h.moving=false;h.z=0;h.hop=null;h.disf=true;h.speed=SPD*D.VEL;
  G.disf={gen:G.gen,tipo:D.escolherDisfarce(G.spots,h),at:D.mkAtencao(G.roboSeed??(Math.random()*4294967296>>>0)),regras:D.mkRegras(),
    jogando:false,investigando:false,pausa:null,estrelas:[],pegas:0,treme:0,passoT:0,nuvem:null};
  G.state='hidden';G.busy=true;G.cnt=null;G.hold=G.pending=G.hover=null;hush();
  transformacao();fala(DISFARCE.virei);
  after(.9,()=>{
    G.busy=false;r.cover=false;say('LÁ VOU EU!',r,1.2);sfx.go();speak('Lá vou eu!',true);
    G.state='seeking';banner(r.char,'PROCURANDO...');G.focus=h;
    after(1.3,()=>{
      if(S.disfarce){jogar();return}
      S.disfarce=true;saveS();abrirDemo('disfarce',jogar);      // só na primeira vez
    });
  });
  return true;
}
function transformacao(){
  const h=G.hider;G.disf.nuvem={x:h.x,y:h.y,area:h.area,t:0};
  [880,660,990,1320].forEach((f,i)=>tone(f,.09,'triangle',.1,i*.07,1.2));
}
function destransformar(){
  const h=G.hider;transformacao();h.disf=false;h.speed=SPD;h.z=0;h.hop=null;
}
function jogar(){
  const d=G.disf,h=G.hider,r=G.seeker;if(!d||G.state!=='seeking')return;
  d.jogando=true;d.estrelas=espalhar(h);
  const seed=G.roboSeed??(Math.random()*4294967296>>>0);
  modo.plano=D.planoDisfarce({world:G.world,pos:h,seed,de:{area:r.area,x:r.x,y:r.y}});
  iniciarBusca(modo);
}
// três estrelas em volta, sem sair do mapa
function espalhar(h){
  const b=bounds(G.world.areas[h.area]),giro=Math.random()*Math.PI*2;
  return[0,1,2].map(i=>{
    const a=giro+i*Math.PI*2/3,d=45+Math.random()*45;
    let x=h.x+Math.cos(a)*d,y=h.y+Math.sin(a)*d*.7;
    if(x<b.x0+6||x>b.x1-6)x=h.x-Math.cos(a)*d;
    if(y<b.y0+6||y>b.y1-4)y=h.y-Math.sin(a)*d*.7;
    return{x:clamp(x,b.x0+6,b.x1-6),y:clamp(y,b.y0+6,b.y1-4),area:h.area,pega:false};
  });
}

/* ---- o robô parado olhando */
function congelar(){
  const d=G.disf,h=G.hider,r=G.seeker;
  d.pausa={vel:r.speed,pose:r.pose};r.speed=0;r.moving=false;r.pose=h.x<r.x?'olhaE':'olhaD';
  h.tx=h.goal=null;G.pending=null;                // o toque de antes não leva ela para o flagrante
}
function soltar(){
  const d=G.disf,r=G.seeker;if(!d.pausa)return;
  r.speed=d.pausa.vel;r.pose=d.pausa.pose;d.pausa=null;
}
// interrompe o que o robô fazia e abre uma cena nova
function interromper(){
  const R=G.robo;soltar();R.fila=[];oficina.limpar();R.desviando=false;
  return oficina.cena();
}
function retomar(){
  const R=G.robo,b=R.plano.batidas[R.i];
  if(b.tipo==='gag'||b.tipo==='passar')R.i++;
  oficina.proxima();
}
const ladoDe=h=>h.x<G.world.areas[h.area].w/2?1:-1;

/* ---- flagrante */
function flagrar(tipo){
  const d=G.disf,h=G.hider;
  d.investigando=true;h.tx=h.goal=null;h.moving=false;G.pending=G.hold=null;D.distrair(d.at,1e9);
  const c=interromper(),r=c.r,lado=ladoDe(h);
  oficina.balao('duvida',1.4);fala(FALA_HA);tone(300,.25,'square',.07,0,1.8);
  if(tipo==='descobriu'){descobrir(c,lado);return}
  const embora=()=>{
    r.pose=lado>0?'olhaD':'olhaE';fala(FALA_OBJETO);oficina.balao('nota',1.2);
    c.anda(h.x+lado*55,h.y+10,()=>{d.investigando=false;D.distrair(d.at,D.DEPOIS);retomar()});
  };
  c.ir(h.area,h.x+lado*15,h.y+2,()=>{
    r.pose=lado>0?'espiaE':'espiaD';
    c.esp(.5,()=>{
      if(d.regras.pegadas>1){oficina.TRAPALHADAS.espirro(c,embora);return}
      d.treme=.6;sfx.shake();fala(FALA_CUTUCA);oficina.balao('duvida',1);c.esp(1.6,embora);
    });
  });
}
// no final ele vai até o lado dela; se o caminho for longo demais, aparece lá
function chegar(c,x,y,fim){
  const r=c.r,h=G.hider;let chegou=false;
  const pronto=()=>{if(chegou)return;chegou=true;r.tx=r.goal=null;r.moving=false;fim()};
  c.ir(h.area,x,y,pronto);
  c.esp(D.IDA_MAX,()=>{
    if(chegou)return;
    const b=bounds(G.world.areas[h.area]);r.area=h.area;r.x=clamp(x,b.x0,b.x1);r.y=clamp(y,b.y0,b.y1);pronto();
  });
}
// terceira vez: descoberta com abraço e festa
function descobrir(c,lado){
  const d=G.disf,R=G.robo,h=G.hider,r=c.r,[susto,volta,abraco]=D.FIM_DESCOBRE;
  R.final='achar';R.fimT=R.t;d.jogando=false;
  chegar(c,h.x+lado*15,h.y+2,()=>{
    G.state='found';r.pose=lado>0?'espiaE':'espiaD';d.treme=.6;sfx.shake();
    c.esp(susto,()=>{
      destransformar();sfx.found();fala(FALA_ACHEI);
      c.esp(volta,()=>{
        r.x=h.x+lado*9;r.y=h.y;r.pose='abraco';h.joy=true;oficina.balao('coracao',3);fala(FALA_ABRACO);confetti(h.area);
        [523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.1,i*.16));
        c.esp(abraco,()=>showResult(false));
      });
    });
  });
}
// ele desiste: a criança ganha e volta a ser bichinho
function desistir(){
  const d=G.disf,R=G.robo,h=G.hider;
  if(R.final)return;
  const c=interromper(),r=c.r,lado=ladoDe(h),[senta,festa]=D.FIM_DESISTE;
  R.final='desistir';R.fimT=R.t;d.jogando=false;d.investigando=false;h.tx=h.goal=null;h.moving=false;D.distrair(d.at,1e9);
  chegar(c,h.x+lado*30,h.y+4,()=>{
    G.state='found';r.pose='sentado';oficina.balao('bandeira',2);fala(FALA_DESISTO);
    [392,370,330,294].forEach((f,i)=>tone(f,.22,'triangle',.1,i*.24));
    c.esp(senta,()=>{
      destransformar();sfx.found();fala(FALA_GANHOU);h.joy=true;confetti(h.area);
      r.pose='bandeiraB';oficina.balao('coracao',2);
      c.esp(festa,()=>showResult(true));
    });
  });
}

/* ---- passada de suspense, bem perto dela: passa, encosta para descansar ou põe algo em cima */
function passar(c,_,fim){
  const R=c.R,h=G.hider,r=c.r,lado=ladoDe(h),jeito=R.passadas%3,estado={toca:false};
  const sair=()=>{estado.toca=false;R.prop=null;c.anda(h.x+lado*55,h.y+14,fim)};
  c.ir(h.area,h.x+lado*34,h.y+8,()=>{
    estado.toca=true;oficina.musica(c,estado);
    c.anda(h.x+lado*(jeito===1?12:17),h.y+2,()=>{
      R.passadas++;
      if(jeito===0){
        r.pose=lado>0?'olhaE':'olhaD';oficina.balao('duvida',1);
        c.esp(1.3,()=>{fala(FALA_QUASE);sair()});
      }else if(jeito===1){
        r.pose='sentado';oficina.balao('sono',2);fala(FALA_ENCOSTA);c.esp(2.4,sair);
      }else{
        r.pose=lado>0?'espiaE':'espiaD';R.prop={tipo:'chave',area:h.area,x:h.x,y:h.y-obj(G.disf.tipo).h,emCima:true};
        oficina.balao('nota',1.2);fala(FALA_EM_CIMA);c.esp(2,sair);
      }
    },V_ANDA);
  });
}

/* ---- psiu: manda o robô para longe */
export function psiu(){
  const d=G.disf,R=G.robo;
  if(!d||!d.jogando||!R||R.disf!==modo||G.state!=='seeking')return false;
  if(R.final||d.investigando||R.desviando||R.risos>=D.MAX_PSIUS)return true;
  [1800,2400].forEach((f,i)=>tone(f,.09,'sine',.08,i*.13,1.3));
  const perto=D.maisProximo(G.spots,G.hider);
  const c=interromper();
  R.risos++;R.desviando=true;D.distrair(d.at,D.DUR_PSIU);
  const b=R.plano.batidas[R.i];if(b.tipo==='gag'||b.tipo==='passar')R.i++;
  const alvo=G.spots[desvio(G.spots,perto.i,c.r)];R.desvioId=alvo.i;
  oficina.balao('susto',.9);fala(FALA_PSIU);
  c.esp(.7,()=>c.ir(alvo.area,alvo.x,alvo.y+5,()=>{
    oficina.balao('duvida',1);c.esp(1.2,()=>{R.desviando=false;oficina.proxima()});
  }));
  return true;
}

/* ---- o que robo-cena.js chama quando a busca é a do disfarce */
const modo={
  plano:null,passar,fim:desistir,psiu,
  agenda(dur,fn,done){G.robo.fila.push({t:0,d:dur,fn,done})},
  // relógio próprio das cenas: para enquanto ele olha
  rodar(dt){
    const R=G.robo;
    if(G.state==='seeking'&&!R.final)R.t+=dt;
    if(R.prop?.emCima){R.prop.x=G.hider.x;R.prop.y=G.hider.y-obj(G.disf.tipo).h-(G.hider.z||0)}
    if(G.disf?.pausa)return;
    const fila=R.fila;
    for(const it of fila.slice()){
      if(R.fila!==fila)return;
      it.t+=dt;const p=it.d>0?Math.min(1,it.t/it.d):1;
      if(it.fn)it.fn(p);
      if(p>=1){const i=fila.indexOf(it);if(i>=0)fila.splice(i,1);if(it.done)it.done()}
    }
  }
};

/* ---- a cada quadro, depois que os atores andaram */
export function stepDisfarce(dt){
  const b=$('bDisf'),some=!podeDisfarcar();
  if(b.hidden!==some){b.hidden=some;const im=b.firstElementChild;if(!some&&!im.getAttribute('src'))im.src=pix('mascara').toDataURL()}
  const d=G.disf;if(!d)return;
  if(d.gen!==G.gen){G.disf=null;return}
  if(d.nuvem&&(d.nuvem.t+=dt)>.55)d.nuvem=null;
  if(d.treme>0)d.treme-=dt;
  const R=G.robo,h=G.hider,r=G.seeker;
  if(!d.jogando||!R||R.disf!==modo||G.state!=='seeking')return;
  G.hover=null;
  if(h.moving&&(d.passoT-=dt)<=0){d.passoT=.26;d.par=!d.par;tone(d.par?520:390,.05,'sine',.06,0,1.4)}
  for(const e of d.estrelas)if(!e.pega&&e.area===h.area&&encosta(h,e,h.hop!=null?18:12)){
    e.pega=true;d.pegas++;G.run.stars++;sfx.count(d.pegas+4);
    G.parts.push({kind:'po',area:e.area,x:e.x,y:e.y,t:0});
  }
  if(R.final)return;
  if(R.t>D.CORTE_DISF){desistir();return}          // o relógio vale mesmo no meio de uma investigação
  if(d.investigando)return;
  if(r.area!==h.area){if(d.at.fase!=='distraido'){soltar();D.distrair(d.at)}return}   // de outro cômodo ele não vê
  const ev=D.passoAtencao(d.at,dt);
  if(ev==='aviso'){tone(520,.18,'triangle',.12);tone(780,.3,'triangle',.12,.25)}
  else if(ev==='olhar'){congelar();tone(988,.12,'sine',.1);fala(DISFARCE.estatua)}
  else if(ev==='distraido')soltar();
  if(d.pausa&&r.speed){d.pausa.vel=r.speed;r.speed=0}
  const pego=D.flagrante(d.regras,d.at,h.moving&&h.hop==null);
  if(pego)flagrar(pego);
}

/* ---- desenho */
const poe=(c,x,y)=>X.drawImage(c,Math.round(x-c.width/2),Math.round(y-c.height+1));
// no lugar do bichinho, quando a.disf
export function desenharDisfarce(a){
  const d=G.disf,o=obj(d.tipo),r=G.seeker,anda=a.moving;
  const olha=d.jogando&&d.at.fase==='olhando',pes=d.jogando&&(anda||!olha);
  const q=anda?(a.t*7|0)%2:0,y=a.y-(a.z||0),sobe=(pes?4:0)+(anda&&!calmo()?q*2:0);
  const x=a.x+(d.treme>0&&!calmo()?(Math.sin(G.time*42)>0?1:-1):0);
  fe(X,a.x,a.y,o.w/2-1,3,SHADOW);
  if(pes)poe(pix('pes'+q),x,y+1);
  X.drawImage(o.c,Math.round(x-o.w/2),Math.round(y-o.h+1-sobe));
  const nome=olha&&!anda?'fechados':d.at.fase==='aviso'?(r.x<a.x?'olhosE':'olhosD'):'olhos';
  poe(pix(nome),x,y-sobe-Math.max(2,o.h*.35));
}
// no chão: o círculo (verde seguro, amarelo cuidado) e as estrelas
export function disfarceList(list,A){
  const d=G.disf;if(!d||!d.jogando||G.state!=='seeking')return;
  const h=G.hider;
  if(h.area===A.id){
    const cuidado=d.at.fase==='aviso'||(d.at.fase==='olhando'&&h.moving);
    list.push([h.y-.5,()=>fe(X,h.x,h.y,obj(d.tipo).w/2+6,6,cuidado?AMARELO:VERDE),h]);
  }
  for(const e of d.estrelas)if(!e.pega&&e.area===A.id)list.push([e.y,()=>{
    fe(X,e.x,e.y,5,2,SHADOW);poe(pix('estrela'),e.x,e.y-2-(calmo()?0:Math.abs(Math.sin(G.time*3+e.x))*3));
  },e]);
}
export function disfarceLights(light){
  const d=G.disf;if(!d||!d.jogando)return;
  for(const e of d.estrelas)if(!e.pega&&e.area===0)light(e.x,e.y-6,16);
}
// por cima da noite: o cone de luz do olhar e a nuvem
export function disfarceTopo(A){
  const d=G.disf;if(!d)return;
  const h=G.hider,r=G.seeker;
  if(d.jogando&&d.at.fase==='olhando'&&r.area===A.id&&h.area===A.id){
    const a=Math.atan2(h.y-r.y,h.x-r.x),l=clamp(Math.hypot(h.x-r.x,h.y-r.y)+18,45,130);
    const p=(k,q)=>[r.x+Math.cos(a+k)*l*q,r.y-3+Math.sin(a+k)*l*q];
    X.fillStyle='rgba(255,236,140,.3)';X.beginPath();X.moveTo(r.x,r.y-3);
    X.lineTo(...p(-.4,1));X.quadraticCurveTo(...p(0,1.25),...p(.4,1));X.closePath();X.fill();
  }
  const n=d.nuvem;
  if(n&&n.area===A.id)poe(pix('nuvem'+(calmo()?1:Math.min(2,n.t/.18|0))),n.x,n.y+8);
}
// camada de tela: o olho do robô sobre ele ou, fora da tela, na borda apontando para lá
export function disfarceTela(cx,cy){
  const d=G.disf,R=G.robo;if(!d||!d.jogando||!R||R.disf!==modo||G.state!=='seeking'||G.trans)return;
  const r=G.seeker,{W,H}=VIEW,mesma=r.area===G.view;
  let tx=r.x,ty=r.y-12;
  if(!mesma){const porta=pathTo(G.world,G.view,r.area)[0];tx=porta.x;ty=porta.y-8}
  const x=tx-cx,y=ty-cy,fora=!mesma||x<0||x>W||y<8||y>H,{fase,t}=d.at;
  if(!fora&&fase==='distraido')return;
  const px=Math.round(clamp(x,16,W-16)),py=Math.round(clamp(fora?y:y-28,Math.max(44,G.hudH+18),H-46));
  fe(X,px,py,13,11,OL);fe(X,px,py,12,10,fase==='distraido'?'#8fe07a':'#ffd23f');
  const olho=pix(fase==='olhando'||(fase==='aviso'&&t>.5)?'olhoAberto':fase==='aviso'?'olhoMeio':'olhoFechado');
  X.drawImage(olho,px-Math.round(olho.width/2),py-Math.round(olho.height/2));
  if(!fora)return;
  const a=Math.atan2(y-py,x-px);
  X.save();X.translate(px+Math.cos(a)*16,py+Math.sin(a)*16);X.rotate(a-Math.PI/2);
  X.drawImage(MISC.arrow,-MISC.arrow.width/2,-MISC.arrow.height/2);X.restore();
}

const botao=$('bDisf');
botao.addEventListener('pointerdown',e=>{e.preventDefault();wake();disfarcar()});
botao.addEventListener('click',e=>{if(!e.detail){wake();disfarcar()}});   // leitor de tela e outros sem ponteiro
botao.addEventListener('contextmenu',e=>e.preventDefault());
