/* Missões de números (quantos, pedras, traço) e a progressão de dificuldade. Sem DOM: roda no Node. */
import {shuffle} from './util.js';

export function gerarQuantos(r,nivel=1){
  const max=nivel>1?10:5,usados=new Set(),l=[];
  while(l.length<2){
    const alvo=1+(r()*max|0);if(usados.has(alvo))continue;usados.add(alvo);
    const outros=shuffle(Array.from({length:max},(_,i)=>i+1).filter(n=>n!==alvo),r).slice(0,2);
    l.push({alvo,opcoes:shuffle([alvo,...outros],r),fora:[]});
  }
  return l;
}
export function gerarPedras(r,nivel=1){
  const total=nivel>1?10:5;
  return{total,ordem:shuffle(Array.from({length:total},(_,i)=>i+1),r),n:0};
}
// pontos em 0..100, afastados o bastante para cada um ser um alvo de toque
export const GLIFOS={
  I:[[50,0],[50,25],[50,50],[50,75],[50,100]],
  L:[[20,0],[20,33],[20,66],[20,100],[52,100],[84,100]],
  1:[[22,30],[55,0],[55,33],[55,66],[55,100]],
  7:[[10,0],[45,0],[80,0],[66,33],[52,66],[38,100]],
  V:[[5,0],[20,33],[35,66],[50,100],[65,66],[80,33],[95,0]],
  C:[[86,14],[55,0],[22,16],[10,50],[22,84],[55,100],[86,86]],
  O:[[50,0],[16,16],[6,50],[16,84],[50,100],[84,84],[94,50],[84,16]],
  4:[[60,0],[35,33],[10,66],[42,66],[74,66],[74,33],[74,100]]
};
export function gerarTraco(r,nivel=1){
  const l=nivel>2?['V','C','O','4']:nivel>1?['L','7','V','C']:['I','L','1','7'],glifo=l[r()*l.length|0];
  return{glifo,pontos:GLIFOS[glifo],n:0};
}
// sobe depois de 2 acertos sem ajuda e desce depois de 2 ajudas
export function progredir(p,ajudou,max=3){
  let{nivel=1,ok=0,aj=0}=p||{};
  if(ajudou){aj++;ok=0}else{ok++;aj=0}
  if(ok>=2){nivel=Math.min(max,nivel+1);ok=0}
  if(aj>=2){nivel=Math.max(1,nivel-1);aj=0}
  return{nivel,ok,aj};
}
