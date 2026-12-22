/* Missão das frutas: geração por semente e concordância. Sem DOM: roda no Node. */
import {mulberry,shuffle} from './util.js';
import {footprint,doorZone,overlap} from './world.js';

export const FRUTAS={
  maca:{um:'maçã',varios:'maçãs',fem:true},
  banana:{um:'banana',varios:'bananas',fem:true},
  morango:{um:'morango',varios:'morangos',fem:false},
  uva:{um:'uva',varios:'uvas',fem:true}
};
const NUMS=['um','dois','três','quatro','cinco'];
export function parabens(kind,n){
  const f=FRUTAS[kind],num=f.fem&&n<3?['uma','duas'][n-1]:NUMS[n-1];
  return'Muito bem! '+num[0].toUpperCase()+num.slice(1)+' '+(n===1?f.um:f.varios)+'!';
}
// x,y é a base da fruta
export const fruitBox=f=>({x0:f.x-7,x1:f.x+7,y0:f.y-12,y1:f.y+2});
// área que o esconderijo ou a casa ocupa, com a folga do toque
const solidZone=o=>{const f=footprint(o);return{x0:f.x0-5,x1:f.x1+5,y0:f.y0-5,y1:f.y1+9}};

// ocupados: outras zonas a evitar (surpresas)
export function makeFruits(world,seed,ocupados=[]){
  const r=mulberry(seed^0x51f17),a=world.areas[0],s=world.start;
  const kinds=Object.keys(FRUTAS),kind=kinds[r()*kinds.length|0],n=2+(r()*4|0);
  const busy=[...ocupados,...a.spots.map(solidZone),...a.houses.map(solidZone),...a.doors.map(doorZone),{x0:s.x-26,x1:s.x+26,y0:s.y-30,y1:s.y+22}];
  const livres=[];
  for(let y=72;y<=a.h-10;y+=6)for(let x=16;x<=a.w-16;x+=6){const box=fruitBox({x,y});if(!busy.some(z=>overlap(box,z)))livres.push({x,y})}
  shuffle(livres,r);
  const items=[];
  // espalhadas; num mapa apertado a distância mínima vai diminuindo
  for(let gap=80;items.length<n&&gap>=16;gap/=2)for(const p of livres){
    if(items.length>=n)break;
    if(items.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>=gap))items.push({...p,got:false});
  }
  return{kind,items,n:0,done:false};
}
