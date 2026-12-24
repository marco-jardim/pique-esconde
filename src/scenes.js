/* Surpresas em jogo: tocar, cena de cada uma, filhote que segue e desenho. */
import {C,X,G,VIEW,tween,isCpu} from './state.js';
import {SPD,walkTo,enter} from './actors.js';
import {fe} from './biomes.js';
import {sfx,speak,S} from './audio.js';
import {ligado} from './ritmo.js';
import {gostou} from './ritmo-cena.js';
import {MISC} from './sprites/misc.js';
import {mini} from './sprites/mini.js';
import {surprise,SURPRISES} from './sprites/surprises.js';
import {placeSurprises,anchorX,ocupa,luzDe,ELEVA} from './surprises.js';
import {achadas,guardar,colar} from './album.js';
import {jingle} from './jingles.js';
import {abrirPlataforma} from './platview.js';
import {hideClue} from './aprender.js';
import {confetti} from './rounds.js';

const DUR={cano:3,blocoSurpresa:3.6,lagartao:4.8,caminhao:4.6,ovo:3.4,heroi:4.4};
const BATIDAS=[.4,1.4,2.4];                                // instantes em que o bloco solta moeda
const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

export function setupSurprises(){G.sur={itens:ligado(S.ritmo,'surpresas')?placeSurprises(G.world,achadas()):[],cena:null,filhote:null};G.quadro=null;tremor(null)}
// durante a cena a câmera abre espaço para a surpresa inteira ficar abaixo do HUD
function enquadrar(c){
  if(!c||c.curta){G.quadro=null;return}
  const b=ocupa(c.foco||c.it);G.quadro={topo:b.y0,base:b.y1+4,margem:Math.max(26,G.hudH+3)};
}
// usado pelos testes: troca as surpresas da fase por uma específica
export function plantSurprise(id){G.sur.itens=placeSurprises(G.world,[],id);G.sur.cena=null;return G.sur.itens}
export const surprisesIn=area=>G.sur.itens.filter(it=>it.area===area&&!it.nascido);

export function goSurprise(a,it){walkTo(a,it.x,it.y+(it.id==='blocoSurpresa'?2:6),()=>play(a,it))}
function play(a,it){
  if(G.busy||G.trans)return;
  G.busy=true;
  if(it.vazio){sfx.empty();G.sur.cena={it,a,t:0,d:.5,curta:true};return}
  G.sur.cena={it,a,t:0,d:DUR[it.id],nova:guardar(it.id),moedas:0};
  jingle(it.id);speak(SURPRISES[it.id].fala,true);gostou(it.id,'i');
}
function fim(c){
  const U=G.sur,it=c.it;U.cena=null;G.busy=false;c.a.z=0;
  if(!c.largou)gostou(it.id,'t');
  if(it.id==='ovo'){it.nascido=true;U.filhote={x:it.x,y:it.y,area:0,segue:G.state==='seeking',t:0,moving:false,face:-1}}
  if(c.nova)colar(it.id,c.a.x-G.cam.x,c.a.y-24-G.cam.y);       // sai de perto do bicho, que está na tela
}
// entra num cano e sai no outro, com a transição em círculo das portas
function viajar(c){
  const{a,it}=c,b=G.sur.itens[it.par],x0=a.x,y0=a.y;c.viaja=true;sfx.hide();
  tween(.35,p=>{a.x=x0+(it.x-x0)*p;a.y=y0+(it.y+1-y0)*p;a.z=Math.sin(p*Math.PI/2)*38},()=>{
    a.vis=false;a.z=0;
    const sair=terminou=>enter(a,{to:b.area,tx:b.x,ty:b.y+6},()=>{
      a.vis=true;a.y=b.y+1;a.z=38;c.foco=b;
      if(terminou){G.run.stars++;confetti(b.area)}
      tween(.35,p=>{a.y=b.y+1+5*p;a.z=38*(1-p)},()=>fim(c));
    });
    // quem procura passa por uma fase de plataforma no caminho; quem se esconde vai direto
    if(G.state!=='seeking'||a!==G.seeker||isCpu(a.char)){sair(false);return}
    hideClue();G.platVisitas=(G.platVisitas||0)+1;
    abrirPlataforma({seed:G.lvl.seed*31+G.platVisitas,char:a.char,onExit:ok=>{if(!ok){c.largou=true;gostou(it.id,'a',true)}sair(ok)}});
  });
}
// o bichinho pula e bate no bloco por baixo
function bloco(c){
  const{a,it}=c;
  if(c.curta){a.z=Math.sin(Math.min(1,c.t/c.d)*Math.PI)*8;return}
  a.z=0;
  for(const h of BATIDAS){const p=(c.t-h+.2)/.4;if(p>0&&p<1)a.z=Math.sin(p*Math.PI)*8}
  if(c.moedas<3&&c.t>=BATIDAS[c.moedas]){c.moedas++;jingle('moeda');if(c.moedas===3)it.vazio=true}
}
// só o lagartão treme a tela, ao sair e ao voltar para a terra
let tremendo='';
function tremor(c){
  const forte=c&&c.it.id==='lagartao'&&(c.t<1.5||c.t>3.9);
  const v=forte&&!calmo()&&Math.sin(G.time*38)>0?`translateY(${VIEW.U}px)`:'';
  if(v!==tremendo){tremendo=v;C.style.transform=v}
}
// o filhote segue quem procura; quem nasceu durante o esconde-esconde espera a procura começar
function seguir(dt){
  const f=G.sur.filhote,a=G.seeker;if(!f)return;
  if(!a||(G.state!=='seeking'&&G.state!=='found')){f.moving=false;return}
  if(!f.segue||f.area!==a.area){f.segue=true;f.area=a.area;f.x=a.x-12;f.y=a.y-1}
  const dx=a.x-f.x,dy=a.y-f.y,d=Math.hypot(dx,dy);
  f.moving=d>18;
  if(f.moving){const s=Math.min(d-18,Math.min(SPD*2.2,(d-12)*4)*dt);f.x+=dx/d*s;f.y+=dy/d*s;f.t+=dt;if(Math.abs(dx)>2)f.face=dx>0?1:-1}
}
export function stepSurprises(dt){
  const c=G.sur.cena;
  if(c&&!c.viaja){
    c.t+=dt;
    if(c.it.id==='blocoSurpresa')bloco(c);
    if(c.t>=c.d){if(c.it.id==='cano')viajar(c);else if(c.curta){G.sur.cena=null;G.busy=false;c.a.z=0}else fim(c)}
  }
  tremor(G.sur.cena);
  enquadrar(G.sur.cena);
  seguir(dt);
}

/* ------------------------------------------------------------- desenho */
const SHADOW='rgba(25,30,60,.24)';
function img(id,estado,i,x,y){
  const f=surprise(id).frames[estado][i];
  X.drawImage(f.c,Math.round(x+anchorX(id,estado,i)),Math.round(y-f.h+1));
}
const passo=(t,de,cada,n)=>Math.min(n-1,Math.max(0,(t-de)/cada|0));
function brilho(x,y,r){
  x=Math.round(x);y=Math.round(y);r=Math.round(r);if(r<1)return;
  X.fillStyle='#5ff0ff';X.fillRect(x-r,y-1,r*2+1,3);X.fillRect(x-1,y-r,3,r*2+1);
  X.fillStyle='#ffffff';X.fillRect(x-r+1,y,r*2-1,1);X.fillRect(x,y-r+1,1,r*2-1);X.fillRect(x-1,y-1,3,3);
}
function monte(x,y,mexe){
  fe(X,x+mexe,y-4,27,5,'#8a5a34');fe(X,x-9-mexe,y-8,10,4,'#a86a3d');fe(X,x+11+mexe,y-8,8,3,'#6b4226');
}
const DESENHO={
  cano(it,t){
    fe(X,it.x,it.y,18,3,SHADOW);
    if(t===null||t>=3){img('cano','parado',0,it.x,it.y);return}
    const i=t<.3?0:t<.6?1:t<2.4?((t>1.2&&t<1.5)||(t>1.8&&t<2.1)?1:2):t<2.7?1:0;
    img('cano','espiando',i,it.x,it.y);
  },
  blocoSurpresa(it,t,c){
    const y=it.y-ELEVA;fe(X,it.x,it.y,10,2,SHADOW);
    const bate=c&&!c.curta&&BATIDAS.some(h=>t>=h&&t<h+.15),toc=c&&c.curta&&t>.15&&t<.35;
    if(bate)img('blocoSurpresa','batido',0,it.x,y-3);
    else if(it.vazio)img('blocoSurpresa','vazio',0,it.x,y-(toc?3:0));
    else img('blocoSurpresa','cheio',(G.time*2|0)%2,it.x,y);
    if(c&&!c.curta)for(const h of BATIDAS){const q=t-h;
      if(q>=0&&q<.8)img('blocoSurpresa','moeda',(q*12|0)%4,it.x,y-24-Math.sin(q/.8*Math.PI/2)*12)}
  },
  lagartao(it,t){
    const{x,y}=it;
    if(t===null){monte(x,y,(G.time%2)<.8?Math.sin(G.time*14)*1.5:0);return}
    if(t<.6)monte(x,y,Math.sin(t*40)*2);
    else if(t<1.5)img('lagartao','subindo',passo(t,.6,.3,3),x,y);
    else if(t<2.7)img('lagartao','acenando',(t*4|0)%2,x,y);
    else if(t<3.9)img('lagartao','soprando',passo(t,2.7,.4,3),x,y);
    else img('lagartao','subindo',2-passo(t,3.9,.3,3),x,y);
    if(t>3)for(let i=0;i<5;i++){const q=t-3-i*.12;
      if(q>0&&q<1.4)fe(X,x-22+i*6+Math.sin(q*7+i)*3,y-34-q*30,2,2,['#f7a8b8','#8fd0ff','#ffd23f','#9be07a','#f46a5c'][i])}
  },
  caminhao(it,t){
    const{x,y}=it;fe(X,x,y,30,4,SHADOW);
    if(t===null||t<.3||t>=4.3)img('caminhao','caminhao',0,x,y);
    else if(t<1.3)img('caminhao','transformando',passo(t,.3,.25,4),x,y);
    else if(t<3.3)img('caminhao','robozao',(t*3|0)%2,x,y);
    else img('caminhao','transformando',3-passo(t,3.3,.25,4),x,y);
  },
  ovo(it,t){
    const{x,y}=it;fe(X,x,y,11,3,SHADOW);
    const treme=t===null?(G.time%3)<.5:t<.8;
    if(t===null||t<.8)img('ovo','inteiro',0,x+(treme?(Math.sin(G.time*30)>0?1:-1):0),y);
    else img('ovo','rachando',passo(t,.8,.7,3),x,y);
  },
  heroi(it,t){
    const{x,y}=it;
    if(t===null){if((G.time*1.6%1)<.7)brilho(x,y-24,3+Math.sin(G.time*5)*2);return}
    fe(X,x,y,14,3,SHADOW);
    if(t<.6)brilho(x,y-24,4+t*30);
    else if(t<1.4)img('heroi','pose',0,x,y);
    else if(t<2.8)img('heroi','espada',(t*6|0)%2,x,y);
    else if(t<3.8)img('heroi','tchau',(t*5|0)%2,x,y);
    else brilho(x,y-24,(4.4-t)*36);
  }
};
function drawItem(it){
  const c=G.sur.cena&&G.sur.cena.it===it?G.sur.cena:null;
  DESENHO[it.id](it,c?c.t:null,c);
  if((G.state==='hiding'||G.state==='seeking')&&!G.busy&&(G.keyHot||G.hover)===it)
    X.drawImage(MISC.arrow,Math.round(it.x-4),Math.round(it.y-it.h-9+Math.sin(G.time*7)*1.5));
}
function drawChick(f){
  const c=mini('filhote',f.moving?(f.t*8|0)%2:0),x=Math.round(f.x),hop=f.moving?0:(G.time%2.5)<.3?2:0;
  fe(X,x,f.y,5,2,SHADOW);
  X.save();X.translate(x,Math.round(f.y-c.height+1-hop));if(f.face>0)X.scale(-1,1);       // o desenho olha para a esquerda
  X.drawImage(c,-Math.round(c.width/2),0);X.restore();
}
// entra na lista ordenada por altura do desenho do mundo
export function surpriseList(list,A,seen){
  for(const it of surprisesIn(A.id))if(seen(it.x-45,it.x+45,it.y-95,it.y+8))list.push([it.y,drawItem,it]);
  const f=G.sur.filhote;if(f&&f.area===A.id)list.push([f.y,drawChick,f]);
}
export function surpriseLights(light){
  const{itens,cena,filhote}=G.sur;
  for(const it of itens)if(!it.nascido){const l=luzDe(it,!!cena&&(cena.it===it||cena.foco===it));light(l.x,l.y,l.rx,l.ry)}
  if(filhote&&filhote.area===0)light(filhote.x,filhote.y-9,18);
}
