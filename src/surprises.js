/* Surpresas: quais aparecem em cada fase e onde, por semente. Sem DOM: roda no Node. */
import {mulberry,shuffle} from './util.js';
import {footprint,doorZone,overlap} from './world.js';
import {SURPRISES} from './sprites/surprises.js';

export const IDS=Object.keys(SURPRISES);
export const ELEVA=24;                                     // o bloco surpresa flutua
// alvo de toque [largura, altura]: o que se vê com a surpresa parada
export const ALVO={cano:[40,42],blocoSurpresa:[30,50],lagartao:[62,26],caminhao:[66,40],ovo:[30,36],heroi:[34,46]};

// deslocamento horizontal do desenho: base e centro. No herói e no robô acenando, o braço alarga
// só o lado direito, então a âncora é a do corpo.
export function anchorX(id,estado,i=0){
  const f=SURPRISES[id].frames;
  const corpo=id==='heroi'?f.pose[0]:id==='caminhao'&&estado==='robozao'?f.robozao[0]:f[estado][i];
  return-Math.round(corpo.w/2);
}
// espaço que a surpresa ocupa somando todos os quadros
function extent(id){
  if(id==='blocoSurpresa')return{x0:-16,x1:16,h:80};       // bloco no alto e a moeda que sobe
  let x0=0,x1=0,h=0;
  for(const[estado,fr]of Object.entries(SURPRISES[id].frames))fr.forEach((b,i)=>{const dx=anchorX(id,estado,i);x0=Math.min(x0,dx);x1=Math.max(x1,dx+b.w);h=Math.max(h,b.h)});
  return{x0,x1,h};
}
const EXT=Object.fromEntries(IDS.map(id=>[id,extent(id)]));
export const ocupa=it=>{const e=EXT[it.id];return{x0:it.x+e.x0,x1:it.x+e.x1,y0:it.y-e.h,y1:it.y}};
// luz da noite: elipse que cobre a surpresa inteira (na cena, somando todos os quadros)
export function luzDe(it,emCena){
  const b=emCena?ocupa(it):{x0:it.x-it.w/2,x1:it.x+it.w/2,y0:it.y-it.h,y1:it.y};
  return{x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,rx:Math.round((b.x1-b.x0)*.95),ry:Math.round((b.y1-b.y0)*.95)};
}
export const cabe=(id,bioma)=>{const b=SURPRISES[id].bioma;return!b||b.includes(bioma)};

// o que não pode ser tapado: ponto de partida, esconderijos, casas, portas e a chegada de quem sai
export function obstaculos(world){
  const A=world.areas[0],s=world.start;
  return[{x0:s.x-24,x1:s.x+24,y0:s.y-40,y1:s.y+16},...A.spots.map(footprint),...A.houses.map(footprint),
    ...A.doors.flatMap(d=>[doorZone(d),{x0:d.x-10,x1:d.x+10,y0:d.y+4,y1:d.y+18}])];
}
// lugar livre; com "longe", o mais distante desse ponto
function lugar(r,world,id,taken,longe){
  const A=world.areas[0],e=EXT[id],bx0=8-e.x0,bx1=A.w-8-e.x1,by0=52+e.h,by1=A.h-10;
  for(const gap of[8,3]){
    const livre=(x,y)=>{const f={x0:x+e.x0-gap,x1:x+e.x1+gap,y0:y-e.h-gap,y1:y+gap};return!taken.some(t=>overlap(f,t))};
    let best=null,bs=-1;
    const nota=(x,y)=>{const n=longe?Math.hypot(x-longe.x,y-longe.y):r();if(n>bs){bs=n;best={x,y}}};
    for(let k=0;k<80;k++){const x=Math.round(bx0+r()*(bx1-bx0)),y=Math.round(by0+r()*(by1-by0));if(livre(x,y))nota(x,y)}
    if(!best)for(let y=by0;y<=by1;y+=3)for(let x=bx0;x<=bx1;x+=3)if(livre(x,y))nota(x,y);
    if(best)return best;
  }
  return null;
}

/* De 1 a 2 surpresas no lado de fora. As que faltam no álbum vêm primeiro, as mais raras antes.
   "so" força uma surpresa específica (testes). O cano vem em par, ligado pelo índice "par". */
export function placeSurprises(world,achadas=[],so=null){
  const r=mulberry(world.seed^0x51ed270b);
  const ordem=so?[so]:shuffle(IDS.filter(id=>cabe(id,world.biome)),r);
  const peso=id=>achadas.includes(id)?100:SURPRISES[id].bioma?SURPRISES[id].bioma.length:9;
  ordem.sort((a,b)=>peso(a)-peso(b));
  const faltam=ordem.filter(id=>!achadas.includes(id)).length;
  const n=so?1:faltam>1?2:r()<.5?1:2;
  const taken=obstaculos(world),itens=[];let feitas=0;
  for(const id of ordem){
    if(feitas===n)break;
    const p=lugar(r,world,id,taken);if(!p)continue;
    const it={id,sur:true,area:0,x:p.x,y:p.y,w:ALVO[id][0],h:ALVO[id][1]},novos=[it];
    if(id==='cano'){
      const q=lugar(r,world,id,taken.concat(ocupa(it)),p);if(!q)continue;
      novos.push({...it,x:q.x,y:q.y,par:itens.length});it.par=itens.length+1;
    }
    for(const s of novos){itens.push(s);taken.push(ocupa(s))}
    feitas++;
  }
  return itens;
}
