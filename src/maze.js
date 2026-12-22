/* Labirinto por semente: árvore geradora (busca em profundidade), então há um único caminho entre
   duas casas quaisquer. Sem DOM: roda no Node. Cada casa guarda as passagens abertas em bits. */
import {mulberry} from './util.js';

export const N=1,L=2,S_=4,O=8;
export const DIRS=[{bit:N,dx:0,dy:-1,volta:S_},{bit:L,dx:1,dy:0,volta:O},{bit:S_,dx:0,dy:1,volta:N},{bit:O,dx:-1,dy:0,volta:L}];
export const TAMANHOS_LAB=[[4,4],[5,5],[6,5]];
export const tamanhoLab=nivel=>TAMANHOS_LAB[Math.min(3,Math.max(1,nivel|0))-1];

export function vizinho(lab,c,d){
  const x=c%lab.w+d.dx,y=(c/lab.w|0)+d.dy;
  return x<0||y<0||x>=lab.w||y>=lab.h?-1:y*lab.w+x;
}
export function gerarLab(seed,w,h){
  const r=mulberry(seed^0x6c616269),lab={w,h,abertas:new Array(w*h).fill(0)},visto=new Set([0]),pilha=[0];
  while(pilha.length){
    const c=pilha[pilha.length-1],l=DIRS.map(d=>[d,vizinho(lab,c,d)]).filter(([,v])=>v>=0&&!visto.has(v));
    if(!l.length){pilha.pop();continue}
    const[d,v]=l[r()*l.length|0];
    lab.abertas[c]|=d.bit;lab.abertas[v]|=d.volta;visto.add(v);pilha.push(v);
  }
  return lab;
}
// casas de "de" até "ate", incluindo as duas pontas
export function caminho(lab,de,ate){
  const veio=new Map([[de,null]]),fila=[de];
  while(fila.length){
    const c=fila.shift();
    if(c===ate){const l=[];for(let p=c;p!==null;p=veio.get(p))l.unshift(p);return l}
    for(const d of DIRS){if(!(lab.abertas[c]&d.bit))continue;const v=vizinho(lab,c,d);if(!veio.has(v)){veio.set(v,c);fila.push(v)}}
  }
  return null;
}
// corredor reto e aberto de "de" até "ate": as casas percorridas, ou null se não dá para ver
export function visivel(lab,de,ate){
  for(const d of DIRS){
    const l=[];
    for(let c=de;lab.abertas[c]&d.bit;){c=vizinho(lab,c,d);l.push(c);if(c===ate)return l}
  }
  return null;
}
