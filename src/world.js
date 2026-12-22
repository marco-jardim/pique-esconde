/* Geração do mundo (por semente) e câmera. Sem DOM: roda no Node. */
import {clamp,mulberry,shuffle} from './util.js';

// "Tela" de referência da geração: a mesma semente dá o mesmo mapa em qualquer aparelho e rotação.
export const GEN_W=320,GEN_H=180;
const MIN_H=352;                            // mais alto que a maior tela (340), para a câmera sempre rolar lá fora

export function bounds(a){return a.kind==='fora'?{x0:8,x1:a.w-8,y0:52,y1:a.h-4}:{x0:10,x1:a.w-10,y0:60,y1:a.h-8}}
export const inDoor=(d,x,y)=>Math.abs(x-d.x)<=9&&Math.abs(y-d.y)<=6;
export const footprint=o=>({x0:o.x-o.w/2,x1:o.x+o.w/2,y0:o.y-o.h,y1:o.y});
export const doorZone=d=>({x0:d.x-16,x1:d.x+16,y0:d.y-22,y1:d.y+10});
export const overlap=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0;
const arrivalZone=(x,y)=>({x0:x-10,x1:x+10,y0:y-10,y1:y+4});

// Lugar livre para o objeto o: melhor de N sorteios (o mais afastado) e, se faltar, varredura.
function place(r,o,box,taken,gap){
  const free=(x,y)=>{const f={x0:x-o.w/2-gap,x1:x+o.w/2+gap,y0:y-o.h-gap,y1:y+gap};return!taken.some(t=>overlap(f,t))};
  let best=null,bs=-1;
  for(let k=0;k<60;k++){
    const x=Math.round(box.x0+r()*(box.x1-box.x0)),y=Math.round(box.y0+r()*(box.y1-box.y0));
    if(!free(x,y))continue;
    let md=1e9;for(const t of taken)md=Math.min(md,Math.hypot(x-(t.x0+t.x1)/2,(y-o.h/2-(t.y0+t.y1)/2)*1.5));
    if(md>bs){bs=md;best={x,y}}
  }
  for(let y=Math.ceil(box.y0);y<=box.y1&&!best;y+=3)for(let x=Math.ceil(box.x0);x<=box.x1&&!best;x+=3)if(free(x,y))best={x,y};
  return best;
}

export function makeWorld({seed,biome,night=false,fase=1},{viewW=GEN_W,viewH=GEN_H,sizeOf,outdoor,houses,furniture}){
  const r=mulberry(seed^0x9e3779b9),t=clamp((fase-1)/5,0,1);
  const fora={id:0,kind:'fora',w:Math.round(viewW*(1.5+1.5*t)),h:Math.max(MIN_H,Math.round(viewH*(1.5+t))),spots:[],doors:[],houses:[]};
  const areas=[fora],start={area:0,x:Math.round(fora.w/2),y:Math.round(fora.h/2)+20};
  let id=0;
  const addSpot=(a,type,size,p)=>a.spots.push({i:id++,area:a.id,type,x:p.x,y:p.y,w:size.w,h:size.h});
  const taken=[{x0:start.x-24,x1:start.x+24,y0:start.y-40,y1:start.y+16}];

  const nHouses=fase<2?1:fase<4?2:3;
  for(let n=0;n<nHouses;n++){
    const type=houses[r()*houses.length|0],s=sizeOf(type);
    const p=place(r,s,{x0:s.w/2+12,x1:fora.w-s.w/2-12,y0:52+s.h,y1:fora.h-24},taken,10);
    if(!p)continue;
    const house={x:p.x,y:p.y,w:s.w,h:s.h,type,rooms:[],door:null};
    const door={x:p.x,y:p.y+3,dir:[0,-1],to:0,tx:0,ty:0,house:fora.houses.length};
    house.door=door;fora.houses.push(house);fora.doors.push(door);
    taken.push(footprint(house),doorZone(door),arrivalZone(door.x,door.y+14));
  }

  const types=shuffle(outdoor.slice(),r),nOut=12+3*(clamp(fase,1,6)-1);
  for(let n=0;n<nOut;n++){
    const type=types[n%types.length],s=sizeOf(type);
    const p=place(r,s,{x0:7+s.w/2,x1:fora.w-7-s.w/2,y0:Math.max(52+s.h*.9,66),y1:fora.h-9},taken,4);
    if(!p)continue;
    addSpot(fora,type,s,p);taken.push(footprint(fora.spots[fora.spots.length-1]));
  }

  const moveis=shuffle(furniture.slice(),r);let m=0;
  for(const house of fora.houses){
    const rooms=[],count=fase>=3&&r()<.5?2:1;
    for(let n=0;n<count;n++){
      const a={id:areas.length,kind:'dentro',w:230+(r()*9|0)*10,h:170+(r()*3|0)*10,spots:[],doors:[]};
      areas.push(a);rooms.push(a);house.rooms.push(a.id);
    }
    const first=rooms[0],exit={x:Math.round(first.w/2),y:first.h-10,dir:[0,1],to:0,tx:house.door.x,ty:house.door.y+14};
    first.doors.push(exit);
    Object.assign(house.door,{to:first.id,tx:exit.x,ty:exit.y-20});
    if(rooms[1]){
      const b=rooms[1],ya=Math.round(first.h*.65),yb=Math.round(b.h*.65);
      first.doors.push({x:first.w-12,y:ya,dir:[1,0],to:b.id,tx:30,ty:yb});
      b.doors.push({x:12,y:yb,dir:[-1,0],to:first.id,tx:first.w-30,ty:ya});
    }
    for(const a of rooms){
      const busy=a.doors.map(doorZone);
      for(const o of areas)for(const d of o.doors)if(d.to===a.id)busy.push(arrivalZone(d.tx,d.ty));
      const nFur=3+(r()*3|0);
      for(let n=0;n<nFur;n++){
        const type=moveis[m++%moveis.length],s=sizeOf(type),x0=10+s.w/2,x1=a.w-10-s.w/2;
        const wall={x0,x1,y0:62,y1:70},floor={x0,x1,y0:104,y1:a.h-18},boxes=r()<.6?[wall,floor]:[floor,wall];
        const p=place(r,s,boxes[0],busy,4)||place(r,s,boxes[1],busy,4);
        if(!p)continue;
        addSpot(a,type,s,p);busy.push(footprint(a.spots[a.spots.length-1]));
      }
    }
  }
  return{seed,biome,night,fase,areas,start};
}

// Sequência de portas de uma área até outra (BFS). [] se já está nela; null se não há caminho.
export function pathTo(world,from,to){
  const prev=new Map([[from,null]]),queue=[from];
  while(queue.length){
    const a=queue.shift();
    if(a===to){const path=[];for(let p=prev.get(a);p;p=prev.get(p.from))path.unshift(p.door);return path}
    for(const door of world.areas[a].doors)if(!prev.has(door.to)){prev.set(door.to,{from:a,door});queue.push(door.to)}
  }
  return null;
}

// cam é o canto superior esquerdo da tela no mapa. Sem dt, vai direto ao alvo.
// teto: o que precisa aparecer inteiro abaixo do HUD ({topo,base,margem}), se o mapa deixar
export function camera(cam,alvo,area,viewW,viewH,dt=Infinity,teto=null){
  const k=1-Math.exp(-7*dt);
  const axis=(pos,target,size,view,t)=>{
    if(size<=view)return(size-view)/2;
    let meta=clamp(target-view/2,0,size-view);
    if(t)meta=clamp(Math.min(Math.max(meta,t.base-view),t.topo-t.margem),0,size-view);
    return clamp(pos+(meta-pos)*k,0,size-view);
  };
  cam.x=axis(cam.x,alvo.x,area.w,viewW);
  cam.y=axis(cam.y,alvo.y-10,area.h,viewH,teto);
  return cam;
}

// O robô é atrapalhado: dá de 4 a 6 palpites e, em metade das partidas, desiste sem achar.
export function cpuPlan(ids,hid,r=Math.random){
  const max=4+(r()*3|0),gives=r()<.5,others=shuffle(ids.filter(i=>i!==hid),r);
  if(gives)return{guesses:others.slice(0,max),gives};
  return{guesses:others.slice(0,1+(r()*(max-1)|0)).concat(hid),gives};
}
