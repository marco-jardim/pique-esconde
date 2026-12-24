/* Quem acompanha o jogador, em tamanho de bichinho, para não tapar o mapa. */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

function besouro(f){
  const b=new Bmp(20,17);
  for(const x of[3,16])b.ell(x,f?9:6,2,3,'#bfe3ff').ell(x,f?8:5,1,1,'#eaf1fb');
  b.rect(5,11,10,5,'#e8483f').rect(13,11,2,5,'#b5352e');                    // capa
  b.ell(9.5,12,3,3,'#7a4fd6').ell(9.5,13,2,2,'#d8c8ff');
  b.ell(9.5,7,5,4,'#7a4fd6').ell(7,4,2,1,'#a988f0').rect(9,1,2,2,'#a988f0');
  for(const x of[7,12])b.ell(x,7,2,2,'#ffd23f').ell(x,7,1,1,'#ffffff').set(x,7,OL);
  return b.fin()}
function filhote(f){
  const b=new Bmp(16,15),m='#7fd05a',l='#c8f08a';
  b.rect(12,9,2,2,m).rect(13,8,2,1,m);                                       // rabinho
  b.ell(9,10,4,2,m).ell(8,11,2,1,l);
  b.rect(f?5:7,12,2,2,m).rect(f?11:9,12,2,2,m);
  b.ell(6,5,5,4,m).ell(5,8,3,1,l).ell(5,2,2,1,l);
  b.rect(3,4,1,2,OL).rect(7,4,1,2,OL).set(1,7,'#f7a8b8').set(9,7,'#f7a8b8').rect(5,7,1,1,OL);
  b.rect(6,0,4,1,'#fff1d6').rect(5,1,5,1,'#fff1d6');                         // casquinha
  return b.fin()}
export const MINI={besouro:[0,1].map(f=>()=>besouro(f)),filhote:[0,1].map(f=>()=>filhote(f))};
const CACHE={};
export const mini=(id,f=0)=>CACHE[id+f]||(CACHE[id+f]=MINI[id][f]().canvas());
