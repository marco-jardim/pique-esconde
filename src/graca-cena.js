/* A graça em cena: o esconderijo se mexe, os bichos saem e as partículas voam. Estado próprio, que
   morre junto com a fase (G.gen), sem atrasar o jogo: nada aqui mexe em G.busy. */
import {OL,clamp} from './util.js';
import {X,G,VIEW,tween} from './state.js';
import {tone,sfx,S} from './audio.js';
import {ligado} from './ritmo.js';
import {fe,px} from './biomes.js';
import {obj} from './sprites/spots.js';
import {GRACAS,CURTA,variante} from './gracas.js';
import {spr} from './sprites/gracas.js';

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const ATIVAS=new Map();                  // índice do esconderijo -> graça
const VEZES=new WeakMap();               // quantas vezes cada um já fez graça (os esconderijos são novos a cada fase)

export function gracaDe(s){const g=ATIVAS.get(s.i);return g&&g.s===s&&g.gen===G.gen?g:null}
function ativas(){
  for(const[i,g]of ATIVAS)if(g.gen!==G.gen)ATIVAS.delete(i);
  return[...ATIVAS.values()];
}
export function graca(s,{curta=false}={}){
  const d=GRACAS[s.type];if(!d)return null;
  if(!ligado(S.ritmo,'gracas')){sfx.empty();return null}   // ainda não apresentadas: só o "vazio"
  const vez=VEZES.get(s)||0;VEZES.set(s,vez+1);
  const g={s,d,gen:G.gen,p:0,curta,dur:curta?Math.min(CURTA,d.dur):d.dur,v:variante(G.lvl.seed,s.i,vez),estouradas:new Set()};
  ativas();ATIVAS.set(s.i,g);
  for(const[freq,quando,dur=.1,desliza=0,timbre='triangle']of d.som){
    if(quando>=g.dur)continue;
    const volume=timbre==='square'?.05:timbre==='sawtooth'?.04:.11;
    tone(freq*(g.v?1.122:1),Math.min(dur,g.dur-quando),timbre,curta?volume*.6:volume,quando,desliza);
  }
  tween(g.dur,p=>{g.p=p},()=>{if(ATIVAS.get(s.i)===g)ATIVAS.delete(s.i)});
  return g;
}
// tocar de novo num esconderijo já procurado: a mesma graça, na outra variante
export function repetirGraca(s){
  const g=gracaDe(s);
  if(g&&g.p*g.dur<.5)return;             // dedo repetido não recomeça a todo instante
  s.shake=.25;graca(s);
}

/* ---------------------------------------------------------------- o esconderijo */
const PARADO={dx:0,dy:0,sx:1,sy:1,rot:0};
function mexe(g,p){
  const m={...PARADO},env=Math.sin(p*Math.PI),dir=g.v?1:-1;
  switch(g.d.mexe){
    case'treme':m.dx=Math.sin(p*44)*2.5*(1-p);break;
    case'pula':{const h=Math.abs(Math.sin(p*Math.PI*3))*(1-p);m.dy=-h*10;m.sy=1+h*.12;m.sx=1-h*.08;break}
    case'estica':{const k=Math.sin(p*Math.PI*5)*(1-p);m.sy=1+k*.2;m.sx=1-k*.15;break}
    case'danca':{const k=Math.sin(p*Math.PI*6);m.dx=k*3*env;m.sy=1-Math.abs(k)*.12*env;m.sx=1+Math.abs(k)*.08*env;break}
    case'rola':m.dx=dir*26*env;m.rot=(Math.round(Math.abs(m.dx)/7)%4)*(p<.5?dir:-dir);break;
    case'gira':m.rot=p<.6?(p/.15|0)*dir:0;m.dy=p<.6?-Math.sin(p/.6*Math.PI)*9:0;break;
    case'soluco':{const h=Math.max(0,Math.sin(p*Math.PI*6));m.dy=-h*5;m.sy=1+h*.1;m.sx=1-h*.06;break}
    case'levanta':m.dy=-Math.min(1,env*2.5)*5;break;
  }
  return m;
}
// desenha o esconderijo aceso e em movimento; devolve false quando ele não está fazendo graça
export function desenharCorpo(s,ox){
  const g=gracaDe(s);if(!g)return false;
  const m=calmo()?PARADO:mexe(g,g.p),img=s.c,w=img.width,h=img.height;
  // o boneco de neve troca o chapéu: o desenho original sai sem o de cima
  const corte=g.d.bichos.some(b=>b[0]==='chapeu')?9:0;
  X.save();X.translate(Math.round(s.x+m.dx)+ox,Math.round(s.y+1+m.dy));
  if(m.rot){X.translate(0,-h/2);X.rotate(m.rot*Math.PI/2);X.translate(0,h/2)}
  X.scale(m.sx,m.sy);X.drawImage(img,0,corte,w,h-corte,-Math.round(w/2),corte-h,w,h-corte);
  X.restore();
  return true;
}

/* ------------------------------------------------------------------- os bichos */
// posição do bicho i (de n) no instante q, relativa à base do esconderijo (x no meio)
const JEITO={
  mola(q,{h}){const e=(q<.2?q*5.5:1+Math.sin((q-.2)*28)*.18*(1-q))*Math.min(1,(1-q)*7);
    return{x:Math.sin(q*14)*2,y:-h*.75-e*13,mola:-h*.75}},
  salta:(q,{h,w,dir})=>({x:dir*(w*.2+q*24),y:-h*.7*(1-q)-Math.sin(q*Math.PI)*22,flip:dir>0}),
  espia(q,{h,c,dir}){const e=Math.min(1,q*4,(1-q)*5),corta=-h+6;
    return{x:dir*Math.sin(q*9)*2,y:corta+(1-e)*c.height,corta}},
  flutua(q,{h}){const e=Math.min(1,q*3,(1-q)*5);return{x:Math.sin(q*7)*5,y:-h+8-e*(10+Math.sin(q*11)*2),k:Math.min(1,.4+e)}},
  escorrega(q,{w,dir}){const a=Math.max(0,1-q*4);
    return{x:dir*(w*.2+q*(2-q)*36),y:-a*12+2,rot:dir*(q>.25?.35:0),flip:dir<0}},
  voa:(q,{h,i,n,dir})=>({x:(i-(n-1)/2)*10*(.3+q)+dir*q*14+Math.sin(q*14+i*2)*4,y:-h*.7-q*28-(i%2)*7,flip:i%2>0,sx:1-Math.abs(Math.sin(q*26+i))*.35}),
  circula(q,{h,dir}){const a=q*Math.PI*2*dir,r=Math.min(1,q*5,(1-q)*5);
    return{x:Math.sin(a)*20*r,y:-h*(1-r*.3)-r*(8+(1-Math.cos(a))*7),flip:Math.cos(a)*dir>0}},
  anda:(q,{i,dir})=>({x:dir*(-28+q*64-i*11),y:7-Math.abs(Math.sin(q*24+i))*2,flip:dir>0}),
  quica:(q,{h,dir})=>({x:Math.sin(q*Math.PI*2)*9*dir,y:-h*.6-Math.abs(Math.sin(q*Math.PI*3))*19,sy:1+Math.cos(q*Math.PI*6)*.1}),
  cai(q,{h,w,i,n}){const x=(i-(n-1)/2)*(w+14)/n+Math.sin(i*7)*3;
    return{x:x*(.5+q*.7),y:q<.5?-h*.85+(q*2)**2*(h*.85+4):4-Math.abs(Math.sin((q-.5)*Math.PI*4))*14*(1-q),rot:q<.5?Math.sin(i*3+q*9)*.6:0}},
  chafariz:(q,{h,dir})=>({x:dir*Math.sin(q*Math.PI)*8,y:-h*.45-Math.sin(q*Math.PI)*34,rot:dir*(q-.5)*1.6,flip:dir<0}),
  bandeira(q,{h}){const e=Math.min(1,q*2.2);return{x:5,y:-h+2-e*14+Math.sin(q*22)*1.2,mastro:-h+4}},
  janelas(q,{h,w,i}){const e=Math.min(1,q*4,(1-q)*5),corta=-h+19;
    return{x:-w/2+10+i*11,y:corta+(1-e)*12-Math.max(0,Math.sin(q*16+i*1.7))*2,corta,flip:i%2>0}},
  teclas(q,{h,i}){const t=Math.max(0,1-Math.abs(q*7-i-1));return{x:(i-2)*9,y:-h-1-t*9,sy:1+t*.2}},
  chapeu(q,{h,dir}){const e=Math.min(1,q*1.6);return{x:dir*e*5,y:-h+11-Math.sin(e*Math.PI)*17,rot:e<1?dir*e*Math.PI*2.3:dir*.35}},
  tartaruga(q,{w,dir}){const e=Math.min(1,q*4,(1-q)*4);return{x:dir*(w/2-7+e*10),y:-3-Math.sin(q*14)*1.2,flip:dir<0,k:.5+e/2}},
  pes(q,{w,i}){const e=Math.min(1,q*4,(1-q)*4);return{x:(i?1:-1)*w*.27,y:-2+e*5-Math.max(0,Math.sin(q*18+i*3.14))*2}},
  encaixa(q,{h,ordem}){const e=clamp((q-ordem*.22)*5,0,1);
    return e?{x:0,y:-h+5-[0,13,22][ordem]-Math.sin(e*Math.PI)*7,k:.4+e*.6}:null}
};

// não deixa nada sair da tela nem entrar debaixo do placar
const naTela=(x,y,meia,alto)=>[clamp(x,G.cam.x+meia,G.cam.x+VIEW.W-meia),Math.max(y,G.cam.y+alto+G.hudH)];
function linha(x0,y0,x1,y1,zig){
  const n=Math.max(1,Math.round(Math.abs(y1-y0)/2));
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n+(zig?(i%2?2:-2):0),y=y0+(y1-y0)*i/n;px(X,OL,x-1,y,4,2);px(X,'#c3c9d4',x,y,2,1)}
}
function bicho(g,[jeito,a,b,n=1],ordem,p){
  const s=g.s,c=spr(g.v?b:a),dir=g.v?1:-1;
  for(let i=0;i<n;i++){
    const atraso=jeito==='cai'||jeito==='voa'?i*.07:0,q=calmo()?.5:clamp((p-atraso)/(1-atraso),0,1);
    const o=JEITO[jeito](q,{s,c,h:s.h,w:s.w,i,n,dir,ordem});if(!o)continue;
    const[x,y]=naTela(s.x+o.x,s.y+o.y,c.width/2,c.height);
    if(o.mola!==undefined)linha(s.x,s.y+o.mola,x,y-2,true);
    if(o.mastro!==undefined)linha(s.x-2,s.y+o.mastro,s.x-2,y-c.height,false);
    X.save();
    if(o.corta!==undefined){X.beginPath();X.rect(x-c.width,s.y+o.corta-120,c.width*2,120);X.clip()}
    X.translate(Math.round(x),Math.round(y-c.height/2));
    if(o.rot)X.rotate(o.rot);
    X.scale((o.flip?-1:1)*(o.k||1)*(o.sx||1),(o.k||1)*(o.sy||1));
    X.drawImage(c,-Math.round(c.width/2),-Math.round(c.height/2));
    X.restore();
  }
}

/* ---------------------------------------------------------------- partículas */
function posBolha(g,i,n,p){
  const ini=i/n*.4,q=(p-ini)/(1-ini),s=g.s;
  if(q<=0)return null;
  return{q,r:2+i%3,x:s.x+(((i*5)%n)/n-.45)*(s.w+16)+Math.sin(q*9+i)*3,y:s.y-s.h*.7-q*(12+(i*13)%26)};
}
const cruz=(x,y,c)=>{px(X,c,x-1,y,3,1);px(X,c,x,y-1,1,3)};
const PARTE={
  bolha(g,cores,n,p){
    for(let i=0;i<n;i++){
      const b=posBolha(g,i,n,p);if(!b||g.estouradas.has(i))continue;
      const[x,y]=naTela(b.x,b.y,b.r+1,b.r*2);
      if(b.q>.88){for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]])px(X,cores[0],x+dx*(b.r+1),y+dy*(b.r+1));continue}
      fe(X,x,y,b.r+1,b.r+1,cores[0]);fe(X,x,y,b.r,b.r,cores[1%cores.length]);px(X,'#ffffff',x-b.r+1,y-b.r+1,2,1);
    }
  },
  brilho(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const a=i*2.399,r=Math.min(1,p*1.8)*(9+(i*7)%19);
      if(p>.55&&(i+(p*20|0))%3===0)continue;
      const[x,y]=naTela(s.x+Math.cos(a)*r*1.2,s.y-s.h*.75+Math.sin(a)*r*.8+p*p*9,2,2);cruz(x,y,cores[i%cores.length])}
  },
  gota(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const q=(p*2.2+i*.37)%1,lado=i%2?1:-1;
      px(X,cores[i%cores.length],s.x+lado*(4+q*(6+i*2)),s.y-4-Math.sin(q*Math.PI)*(10+i%4*3),2,3)}
  },
  fumaca(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const q=p*1.7-i*.7/n;if(q<=0||q>=1)continue;
      const r=2+q*3|0,[x,y]=naTela(s.x+Math.sin(q*6+i)*5+(i%3-1)*5,s.y-s.h-q*24,r,r*2);
      fe(X,x,y,r,r,cores[0]);fe(X,x-1,y-1,Math.max(1,r-2),Math.max(1,r-2),cores[1%cores.length])}
  },
  nota(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const q=p*1.5-i*.5/n;if(q<=0||q>=1)continue;
      const[x,y]=naTela(s.x+(i%2?1:-1)*(s.w/2+2+Math.sin(q*9+i)*3),s.y-s.h*.6-q*22-i*2,5,9);
      px(X,'#ffffff',x-3,y-8,8,10);px(X,cores[1%cores.length],x-2,y-2,3,3);px(X,cores[0],x,y-7,1,6);px(X,cores[0],x+1,y-7,2,2)}
  },
  arcoiris(g,cores,n,p){
    const s=g.s,ate=Math.min(1,p*2),[cx,cy]=naTela(s.x,s.y-s.h+4,28,28);
    cores.forEach((c,k)=>{const r=26-k*2;for(let a=0;a<=ate;a+=.025){const t=Math.PI*(1+a);px(X,c,cx+Math.cos(t)*r,cy+Math.sin(t)*r,2,2)}});
    // nuvem e chuvinha
    const[nx,ny]=naTela(s.x+(g.v?14:-14),s.y-s.h-14,10,8);
    fe(X,nx-4,ny,6,4,'#eaf1fb');fe(X,nx+3,ny-2,6,5,'#ffffff');fe(X,nx+7,ny+1,4,3,'#eaf1fb');
    for(let i=0;i<6;i++){const q=(p*4+i*.29)%1;px(X,'#4aa3ff',nx-8+i*3,ny+4+q*16,1,3)}
  },
  farol(g,cores,n,p){
    const s=g.s;if((p*9|0)%2&&!calmo())return;
    for(const d of[-1,1]){const x=s.x+d*(s.w/2-2),y=s.y-s.h*.38;fe(X,x,y,3,3,cores[0]);
      for(const k of[-1,0,1])px(X,cores[0],x+d*6-(d<0?3:0),y+k*5,4,1)}
  },
  estrela(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const a=p*7+i*Math.PI*2/n,[x,y]=naTela(s.x+Math.cos(a)*(s.w/2+4),s.y-s.h*.8+Math.sin(a)*6,3,3);
      px(X,OL,x-2,y-1,5,3);px(X,OL,x-1,y-2,3,5);cruz(x,y,cores[0]);px(X,cores[1%cores.length],x,y)}
  },
  folha(g,cores,n,p){
    const s=g.s;
    for(let i=0;i<n;i++){const q=p*1.4-(i%4)*.1;if(q<=0||q>=1)continue;
      const x=s.x+(((i*7)%n)/n-.5)*(s.w+12)+Math.sin(q*10+i)*4,y=s.y-s.h*.85+q*s.h*.9;
      px(X,cores[i%cores.length],x,y,3,2);px(X,cores[i%cores.length],x+((q*8|0)%2?3:-1),y+1)}
  }
};
// bolhas estouram com o dedo; devolve true quando o toque foi numa delas
export function estourar(pt){
  for(const g of ativas()){
    const parte=g.d.parte;if(!parte||parte[0]!=='bolha'||g.s.area!==G.view||calmo())continue;
    for(let i=0;i<parte[3];i++){
      const b=posBolha(g,i,parte[3],g.p);
      if(!b||b.q>.88||g.estouradas.has(i)||Math.hypot(pt.x-b.x,pt.y-b.y)>b.r+5)continue;
      g.estouradas.add(i);tone(700+i*60,.09,'sine',.14,0,2.4);
      return true;
    }
  }
  return false;
}

function desenharExtras(g){
  const p=calmo()?.5:g.p,parte=g.d.parte;
  if(parte){const[tipo,a,b,n]=parte;PARTE[tipo](g,g.v?b:a,n,p)}
  g.d.bichos.forEach((b,ordem)=>bicho(g,b,ordem,p));
}
// entra na lista ordenada por altura do desenho do mundo, na frente de quem procurou
export function gracaList(list,A){
  for(const g of ativas())if(g.s.area===A.id)list.push([g.s.y+24,desenharExtras,g]);
}
export function gracaLights(light){
  for(const g of ativas())if(g.s.area===0)light(g.s.x,g.s.y-g.s.h*.7,Math.max(44,g.s.w+14),44);
}

/* ------------------------------------------------------------------- testes */
// dispara a graça de um tipo, no esconderijo i (ou num da área na tela)
export function disparar(tipo,{i,curta}={}){
  const s=G.spots[i]||G.spots.find(s=>s.area===G.view&&s.type===tipo)||G.spots.find(s=>s.area===G.view);
  if(!s)return null;
  if(s.type!==tipo)Object.assign(s,obj(tipo),{type:tipo});
  const g=graca(s,{curta});
  return g&&{i:s.i,id:g.d.id,dur:g.dur,v:g.v};
}
export const resumo=()=>ativas().map(g=>({i:g.s.i,tipo:g.s.type,id:g.d.id,p:g.p,dur:g.dur,curta:g.curta,v:g.v}));
