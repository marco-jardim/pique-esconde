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

// ajuste (ritmo.js): tamanho e número de esconderijos (fatores), casas a mais ou a menos e os limites da fase
export function makeWorld({seed,biome,night=false,fase=1},{viewW=GEN_W,viewH=GEN_H,sizeOf,outdoor,houses,furniture,maior=1,ajuste={}}){
  const{tamanho=1,esconderijos=1,casas=0,faseMin=1,faseMax=Infinity}=ajuste,f=clamp(fase,faseMin,faseMax);
  const r=mulberry(seed^0x9e3779b9),t=clamp((f-1)/5,0,1);   // maior: amplia o lado de fora (1 = mapa comum)
  const lado=(v,min)=>Math.round(Math.max(min,Math.round(v*maior)*tamanho));
  const fora={id:0,kind:'fora',w:lado(viewW*(1.5+1.5*t),0),h:lado(Math.max(MIN_H,viewH*(1.5+t)),MIN_H),spots:[],doors:[],houses:[]};
  const areas=[fora],start={area:0,x:Math.round(fora.w/2),y:Math.round(fora.h/2)+20};
  let id=0;
  const addSpot=(a,type,size,p)=>a.spots.push({i:id++,area:a.id,type,x:p.x,y:p.y,w:size.w,h:size.h});
  const taken=[{x0:start.x-24,x1:start.x+24,y0:start.y-40,y1:start.y+16}];

  const nHouses=clamp((f<2?1:f<4?2:3)+casas,1,3);
  for(let n=0;n<nHouses;n++){
    const type=houses[r()*houses.length|0],s=sizeOf(type);
    const p=place(r,s,{x0:s.w/2+12,x1:fora.w-s.w/2-12,y0:52+s.h,y1:fora.h-24},taken,10);
    if(!p)continue;
    const house={x:p.x,y:p.y,w:s.w,h:s.h,type,rooms:[],door:null};
    const door={x:p.x,y:p.y+3,dir:[0,-1],to:0,tx:0,ty:0,house:fora.houses.length};
    house.door=door;fora.houses.push(house);fora.doors.push(door);
    taken.push(footprint(house),doorZone(door),arrivalZone(door.x,door.y+14));
  }

  const types=shuffle(outdoor.slice(),r),nOut=Math.round((12+3*(clamp(f,1,6)-1))*maior*esconderijos);
  for(let n=0;n<nOut;n++){
    const type=types[n%types.length],s=sizeOf(type);
    const p=place(r,s,{x0:7+s.w/2,x1:fora.w-7-s.w/2,y0:Math.max(52+s.h*.9,66),y1:fora.h-9},taken,4);
    if(!p)continue;
    addSpot(fora,type,s,p);taken.push(footprint(fora.spots[fora.spots.length-1]));
  }

  const moveis=shuffle(furniture.slice(),r);let m=0;
  for(const house of fora.houses){
    const rooms=[],count=f>=3&&r()<.5?2:1;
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
// margem (bordas.js): quanto pode passar de cada borda, para nada ficar preso atrás de botão
export function camera(cam,alvo,area,viewW,viewH,dt=Infinity,teto=null,margem=null){
  const k=1-Math.exp(-7*dt),{e=0,d=0,c=0,b=0}=margem||{};
  const axis=(pos,target,size,view,antes,depois,t)=>{
    const min=antes?-antes:0,max=size-view+depois;
    if(max<=min)return(size-view)/2;
    const livre=target-view/2;
    let meta=clamp(antes&&livre<0?livre*1.25:livre,min,max);   // com margem, chega a ela mesmo sem o bicho encostar na borda
    if(t)meta=clamp(Math.min(Math.max(meta,t.base-view),t.topo-t.margem),min,max);
    return clamp(pos+(meta-pos)*k,min,max);
  };
  cam.x=axis(cam.x,alvo.x,area.w,viewW,e,d);
  cam.y=axis(cam.y,alvo.y-10,area.h,viewH,c,b,teto);
  return cam;
}
