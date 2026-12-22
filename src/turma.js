/* "Cadê todo mundo?": quem se esconde, onde e o roteiro da abertura. Sem DOM: roda no Node. */
import {clamp,mulberry,shuffle} from './util.js';
import {bounds,pathTo} from './world.js';

export const MIN=3,MAX=6,MAIOR=1.3;              // MAIOR: quanto o mapa passa do de uma fase comum
export const DIST_FORA=80,DIST_DENTRO=50;        // entre esconderijos com alguém, na mesma área
export const LONGE=90;                           // de onde cada um some até qualquer esconderijo com alguém
export const JA=2.2,CORRE=2.8,IRIS=4.9,FIM=5.8;  // segundos da abertura

/* ---- quantos e quem */
export const quantos=salvo=>clamp(Math.round(salvo)||MIN,MIN,MAX);
export const muitaAjuda=(ajudas,acabou,n)=>!!acabou||ajudas>=n+3;
export const proxima=(n,muita)=>quantos(n+(muita?-1:1));
export const sorteados=(bichos,meu,n,seed)=>shuffle(bichos.filter(b=>b!==meu),mulberry(seed^0x51f15e)).slice(0,n);
// a fase do mapa acompanha o tamanho da turma
export const faseDaTurma=n=>Math.max(1,n-2);

/* ---- onde */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const minimo=s=>s.area===0?DIST_FORA:DIST_DENTRO;
const folga=(s,l)=>Math.min(Infinity,...l.filter(o=>o.area===s.area).map(o=>dist(s,o)));
// k esconderijos bem separados: tenta várias ordens; se nenhuma servir, pega sempre o mais afastado
function separados(lista,k,r){
  for(let t=0;t<60;t++){
    const l=[];for(const s of shuffle(lista.slice(),r)){if(l.length<k&&folga(s,l)>=minimo(s))l.push(s)}
    if(l.length===k)return l;
  }
  const resto=shuffle(lista.slice(),r),l=resto.splice(0,Math.min(1,k));
  while(l.length<k&&resto.length){
    let m=0;for(let i=1;i<resto.length;i++)if(folga(resto[i],l)>folga(resto[m],l))m=i;
    l.push(resto.splice(m,1)[0]);
  }
  return l;
}
// índices dos esconderijos: no máximo um bichinho em cada; com casa, 1 ou 2 lá dentro
export function esconderijos(world,n,seed){
  const r=mulberry(seed^0x2c1b3c6d),todos=world.areas.flatMap(a=>a.spots);
  const fora=todos.filter(s=>s.area===0),dentro=todos.filter(s=>s.area!==0);
  let k=Math.min(dentro.length,r()<(n>3?.6:.3)?2:1,n),d=separados(dentro,k,r);
  if(d.length>1&&d[0].area===d[1].area&&dist(d[0],d[1])<DIST_DENTRO)d=d.slice(0,1);
  return shuffle([...d,...separados(fora,n-d.length,r)],r).map(s=>s.i);
}

/* ---- distâncias e direções entre áreas */
// onde o ponto fica do lado de fora: dentro de casa vale a porta dela
export function deFora(world,p){
  if(p.area===0)return{x:p.x,y:p.y};
  const h=world.areas[0].houses.find(h=>h.rooms.includes(p.area));
  return{x:h.door.x,y:h.door.y};
}
const caminho=(world,de,p)=>p.area===de.area?dist(de,p):dist(deFora(world,de),deFora(world,p))+120;
// o escondido "da vez": o mais perto de quem procura
export function maisPertoDe(world,de,lista){
  let best=null,bd=Infinity;
  for(const p of lista){const d=caminho(world,de,p);if(d<bd){bd=d;best=p}}
  return best;
}
// direção verdadeira (vetor de tamanho 1); em outra área, aponta para a porta que leva lá
export function rumo(world,de,alvo){
  const t=alvo.area===de.area?alvo:pathTo(world,de.area,alvo.area)[0];
  const dx=t.x-de.x,dy=t.y-de.y,l=Math.hypot(dx,dy)||1;
  return{dx:dx/l,dy:dy/l};
}

/* ---- abertura */
const PASSOS=[130,150,110,170,95,190,75,210,230,60,250];
// Cada um corre numa direção sorteada sem olhar o destino; só a distância se ajusta para sumir longe.
export function abertura(world,onde,seed){
  const r=mulberry(seed^0x6a09e667),n=onde.length,c=world.start,b=bounds(world.areas[0]);
  const spots=world.areas.flatMap(a=>a.spots),marcas=onde.map(i=>deFora(world,spots.find(s=>s.i===i)));
  const folgaDe=p=>Math.min(...marcas.map(m=>dist(p,m)));
  const base=r()*Math.PI*2,vez=shuffle([...Array(n).keys()],r);
  return onde.map((_,i)=>{
    const a=base+vez[i]*Math.PI*2/n,de={x:Math.round(c.x+Math.cos(a)*26),y:Math.round(c.y+Math.sin(a)*16)};
    let ang=a+(r()-.5)*.8,some=null;
    for(let t=0;t<30&&!some;t++){
      for(const d of PASSOS){
        const p={x:de.x+Math.cos(ang)*d,y:de.y+Math.sin(ang)*d};
        if(p.x>=b.x0&&p.x<=b.x1&&p.y>=b.y0&&p.y<=b.y1&&folgaDe(p)>=LONGE){some=p;break}
      }
      if(!some)ang=r()*Math.PI*2;
    }
    if(!some){                                                  // último recurso: o ponto mais livre do mapa
      let bf=-1;for(let y=b.y0;y<=b.y1;y+=8)for(let x=b.x0;x<=b.x1;x+=8){const f=folgaDe({x,y});if(f>bf){bf=f;some={x,y}}}
      ang=Math.atan2(some.y-de.y,some.x-de.x);
    }
    return{de,some,ang,sai:CORRE+r()*.3,dura:1.4+r()*.4,tropeca:i===vez[0]||r()<.2};
  });
}
