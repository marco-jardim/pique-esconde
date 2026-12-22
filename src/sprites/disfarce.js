/* Sprites do disfarce: olhinhos, pezinhos, nuvem, máscara com estrela, olho do robô e estrelinha.
   Cada desenho é pintado uma vez só. Sem DOM até pedir o canvas. */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

// dois olhinhos; dx é para onde a pupila olha
function olhos(dx){
  const b=new Bmp(15,8).rect(0,0,15,8,null);
  for(const x of[1,9]){b.rect(x,0,5,7,'#ffffff').rect(x+1+dx,2,3,3,OL).set(x+1+dx,2,'#ffffff')}
  return b.fin()}
function fechados(){
  const b=new Bmp(15,6);
  for(const x of[1,9])b.set(x,1,OL).rect(x+1,2,3,1,OL).set(x+4,1,OL).rect(x,4,2,1,'#f7a8b8');
  return b.fin()}
// pezinhos: dois quadros, um pé de cada vez levantado
function pes(f){
  const b=new Bmp(18,7);
  [[2,f?1:0],[11,f?0:1]].forEach(([x,up])=>{b.rect(x+1,0,3,4-up,'#ffc27a').rect(x,3-up,5,2,'#e8483f').set(x,3-up,'#ff9a85')});
  return b.fin()}
function nuvem(f){
  const b=new Bmp(44,36),r=6+f*2,d=8+f*4;
  for(const[x,y]of[[-1,0],[1,0],[0,-1],[-.7,.6],[.7,.6],[.7,-.7],[-.7,-.7]])b.ell(22+x*d,18+y*d*.8,r-f,r-f,'#ffffff');
  if(f<2)b.ell(22,18,12-f*3,10-f*3,'#fff6e2');
  return b.fin()}
// máscara de festa com uma estrela
const MASCARA=[
  '.........y.........',
  '........yyy........',
  '......yyyyyyy......',
  '........yyy........',
  '.......y...y.......',
  '.bbbbbbbbbbbbbbbbb.',
  'bbbbbbbbbbbbbbbbbbb',
  'bbwwwwbbbbbbbwwwwbb',
  'bbwookbbbbbbbkoowbb',
  'bbwwwwbbbbbbbwwwwbb',
  '.bbbbbbbb.bbbbbbbb.',
  '..bbbbbb...bbbbbb..'];
function olhoRobo(abre){
  const b=new Bmp(17,13).ell(8,6,8,6,'#9aa1b0').ell(8,6,6,4,'#c3c9d4');
  if(!abre)b.rect(3,7,11,1,OL).set(2,6,OL).set(14,6,OL);
  else{const h=abre>1?4:2;b.ell(8,6,6,h,'#ffffff').ell(8,6,2,Math.min(2,h),OL).set(7,5,'#ffffff')}
  return b.fin()}
const estrela=()=>Bmp.from(['....y....','...yyy...','...ywy...','yyywyyyyy','.yyyyyyy.','..yyyyy..','.yyy.yyy.','.yy...yy.'],{y:'#ffd23f',w:'#ffffff'}).fin();

export const DESENHOS={
  olhos:()=>olhos(0),olhosE:()=>olhos(-1),olhosD:()=>olhos(1),fechados,
  pes0:()=>pes(0),pes1:()=>pes(1),
  nuvem0:()=>nuvem(0),nuvem1:()=>nuvem(1),nuvem2:()=>nuvem(2),
  mascara:()=>Bmp.from(MASCARA,{y:'#ffd23f',b:'#8a5ad6',w:'#ffffff',o:OL,k:'#8a5ad6'}).fin(),
  olhoFechado:()=>olhoRobo(0),olhoMeio:()=>olhoRobo(1),olhoAberto:()=>olhoRobo(2),
  estrela
};
const CACHE=new Map();
export function pix(nome){let c=CACHE.get(nome);if(!c){c=DESENHOS[nome]().canvas();CACHE.set(nome,c)}return c}
