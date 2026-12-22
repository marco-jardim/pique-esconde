/* Desenhos pequenos das missões novas e das demonstrações, pintados uma vez só. */
import {OL,mkCanvas} from './util.js';
import {Bmp} from './sprites/bmp.js';

const CACHE=new Map();
const uma=(k,fn)=>{let c=CACHE.get(k);if(!c){c=fn();CACHE.set(k,c)}return c};
// cartão com uma letra ou número
export const cartao=(txt,cor='#fff6e2')=>uma('c'+txt+cor,()=>{
  const c=mkCanvas(20,22),x=c.getContext('2d');
  x.fillStyle=OL;x.fillRect(0,0,20,22);x.fillStyle=cor;x.fillRect(1,1,18,20);
  x.fillStyle=OL;x.font='bold 16px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(String(txt),10,12);
  return c;
});
export const barra=(w,h,cor)=>uma('b'+w+'x'+h+cor,()=>{
  const c=mkCanvas(w,h),x=c.getContext('2d');x.fillStyle=cor;x.fillRect(0,0,w,h);return c});
export const folha=()=>uma('folha',()=>new Bmp(20,16).ell(9,8,8,5,'#3fa34a').ell(7,6,3,2,'#9be07a').rect(2,8,15,1,'#2a7d3b').rect(16,9,3,2,'#8a5a34').fin().canvas());
export const ponto=cor=>uma('p'+cor,()=>new Bmp(9,9).ell(4,4,3,3,cor).fin().canvas());
export const lupa=()=>uma('lupa',()=>new Bmp(16,16).ell(6,6,5,5,OL).ell(6,6,3,3,'#8fd0ff').rect(9,9,3,3,'#a86a3d').rect(11,11,3,3,'#a86a3d').fin().canvas());
export const certo=()=>uma('certo',()=>{
  const b=new Bmp(24,24).ell(11,11,11,11,'#3fa34a');
  for(let i=0;i<5;i++)b.rect(5+i,11+i,3,3,'#ffffff');
  for(let i=0;i<9;i++)b.rect(10+i,15-i,3,3,'#ffffff');
  return b.fin().canvas();
});
export const urlTile=c=>{let u=CACHE.get(c);if(!u){u=c.toDataURL();CACHE.set(c,u)}return u};
