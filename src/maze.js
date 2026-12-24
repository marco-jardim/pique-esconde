/* Labirinto por semente: árvore geradora (busca em profundidade), então há um único caminho entre
   duas casas quaisquer. Sem DOM: roda no Node. Cada casa guarda as passagens abertas em bits. */
import {mulberry} from './util.js';

export const N=1,L=2,S_=4,O=8;
export const DIRS=[{bit:N,dx:0,dy:-1,volta:S_},{bit:L,dx:1,dy:0,volta:O},{bit:S_,dx:0,dy:1,volta:N},{bit:O,dx:-1,dy:0,volta:L}];
export const TAMANHOS_LAB=[[4,4],[5,5],[6,5],[7,5],[8,6]];
// em retrato o labirinto deita: menos colunas, para cada casa continuar grande
export const tamanhoLab=(nivel,retrato)=>{
  const[w,h]=TAMANHOS_LAB[Math.min(TAMANHOS_LAB.length,Math.max(1,nivel|0))-1];
  return retrato===true&&w>h?[h,w]:[w,h];
};
export const OBJETIVOS=['fim','chave','frutas','escuro'];
export const TEMAS_LAB=['formigueiro','castelo','gelo','jardim','caverna'];

// onde ficam a porta, a chave e as frutinhas; a saída é sempre a última casa
export function planejar(lab,seed,objetivo='fim',nivel=1){
  const r=mulberry(seed^0x6f626a),fim=lab.w*lab.h-1,p={objetivo,porta:null,chave:null,frutas:[]};
  const casas=Array.from({length:fim-1},(_,i)=>i+1);
  for(let i=casas.length-1;i>0;i--){const j=r()*(i+1)|0;[casas[i],casas[j]]=[casas[j],casas[i]]}
  if(objetivo==='chave'){
    const rota=caminho(lab,0,fim);p.porta=rota[Math.max(2,Math.round((rota.length-1)*.7))];
    // a chave fica antes da porta, no desvio mais comprido
    let maior=-1;
    for(const c of casas){
      const l=caminho(lab,0,c);if(l.includes(p.porta))continue;
      const desvio=l.filter(x=>!rota.includes(x)).length;
      if(desvio>maior){maior=desvio;p.chave=c}
    }
  }else if(objetivo==='frutas'){
    const n=Math.min(4,2+(Math.max(0,nivel-1)>>1)),beco=c=>DIRS.filter(d=>lab.abertas[c]&d.bit).length===1;
    p.frutas=casas.sort((a,b)=>beco(b)-beco(a)).slice(0,n);                 // becos primeiro
  }
  return p;
}

export function vizinho(lab,c,d){
  const x=c%lab.w+d.dx,y=(c/lab.w|0)+d.dy;
  return x<0||y<0||x>=lab.w||y>=lab.h?-1:y*lab.w+x;
}
export function gerarLab(seed,w,h){
  const r=mulberry(seed^0x6c616269),lab={w,h,abertas:new Array(w*h).fill(0)},visto=new Set([0]),pilha=[0],fim=w*h-1;
  while(pilha.length){
    const c=pilha[pilha.length-1],l=DIRS.map(d=>[d,vizinho(lab,c,d)]).filter(([,v])=>v>=0&&!visto.has(v));
    if(!l.length){pilha.pop();continue}
    const[d,v]=l[r()*l.length|0];
    lab.abertas[c]|=d.bit;lab.abertas[v]|=d.volta;visto.add(v);
    if(v!==fim)pilha.push(v);                             // a saída é sempre um beco: nada fica depois dela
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
