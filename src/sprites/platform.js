/* Sprites originais da fase de plataforma: moeda, bloco de estrela, cogumelo, caracol, bolha e a mãozinha. */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

const coin=rx=>new Bmp(11,11).ell(5,5,rx,5,'#e8a02e').ell(5,5,Math.max(0,rx-1),4,'#ffd23f').rect(5-(rx>2?2:0),3,1,4,'#fff6e2').fin();

function block(usado){
  const[m,l,d]=usado?['#9aa1b0','#c3c9d4','#7d8394']:['#ffc27a','#fff1d6','#d9863a'],b=new Bmp(14,14);
  b.rect(0,0,14,14,m).rect(0,0,14,2,l).rect(0,0,2,14,l).rect(0,12,14,2,d).rect(12,0,2,14,d);
  if(usado)b.rect(5,5,4,4,d);
  else['...y...','..yyy..','yyyyyyy','.yyyyy.','..yyy..','.yy.yy.','.y...y.'].forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='y')b.set(3+i,3+j,'#ffffff')});
  return b.fin()}

function shroom(baixo){
  const b=new Bmp(24,12),y=baixo?3:0;
  b.rect(8,6,8,6,'#fff1d6').rect(14,6,2,6,'#e8c9a0').ell(12,4+y,11,4,'#e8483f').ell(9,2+y,4,1,'#ff9a85');
  for(const x of[5,12,19])b.ell(x,4+y,1,1,'#fff6e2');
  return b.fin()}

// olha para a esquerda; casca = recolhido
function snail(passo,casca){
  const b=new Bmp(22,14);
  if(!casca){b.rect(1,10,19+passo,3,'#c8f08a').ell(4,8,3,3,'#c8f08a').rect(2,2+passo,1,4,'#c8f08a').rect(6,2+passo,1,4,'#c8f08a');
    for(const x of[2,6])b.rect(x-1,1+passo,2,2,OL);b.rect(3,8,1,2,OL).rect(5,10,1,1,'#f7a8b8')}
  b.ell(13,7,6,6,'#d65a80').ell(13,7,4,4,'#f7a8b8').ell(13,7,2,2,'#d65a80').set(13,7,'#f7a8b8').ell(11,4,1,1,'#ffffff');
  return b.fin()}

function bubble(){
  const b=new Bmp(28,28);b.ell(14,14,13,13,'#8fd0ff').ell(14,14,11,11,null).ell(8,8,2,2,'#ffffff').rect(19,20,2,2,'#bfe3ff');
  return b.trim()}

// mãozinha com o dedo apontando para baixo
const MAO=[
  '..sssssss....','.sssssssss...','.sssssssssss.','.ssssssssssss','.ssssssssssss','..sssssssssss',
  '..ssdssdssdss','..sssss.ss.ss','..ssss.......','..ssss.......','..ssss.......','...ss........'];

let CACHE=null;
export function platSprites(){
  if(CACHE)return CACHE;
  const c=b=>b.canvas();
  CACHE={moeda:[c(coin(5)),c(coin(3)),c(coin(1)),c(coin(3))],bloco:c(block(false)),usado:c(block(true)),
    cogumelo:c(shroom(false)),amassado:c(shroom(true)),caracol:[c(snail(0)),c(snail(1))],casca:c(snail(0,true)),
    bolha:c(bubble()),mao:c(Bmp.from(MAO,{s:'#fff1d6',d:'#e8c9a0'}).fin())};
  return CACHE;
}
