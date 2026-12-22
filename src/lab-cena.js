/* Cara dos labirintos: cores, enfeites e som de cada tema, chave, porta, frutinha e vaga-lume.
   Os desenhos são pintados uma vez só. */
import {tone} from './audio.js';
import {Bmp} from './sprites/bmp.js';
import {SPR} from './sprites/chars.js';
import {miss} from './sprites/missions.js';
import {folha,urlTile} from './tiles.js';

const CACHE=new Map();
const uma=(k,fn)=>{let c=CACHE.get(k);if(!c){c=fn().fin().canvas();CACHE.set(k,c)}return c};
const chave=()=>uma('chave',()=>new Bmp(18,12).ell(5,6,4,4,'#ffd23f').ell(5,6,1,1,null).rect(8,5,9,3,'#ffd23f').rect(12,8,2,3,'#ffd23f').rect(15,8,2,2,'#ffd23f'));
const porta=()=>uma('porta',()=>new Bmp(16,18).ell(8,6,7,5,'#8a5a34').rect(1,6,14,12,'#8a5a34').rect(3,7,10,11,'#a86a3d').rect(7,4,1,14,'#6b4226').ell(11,12,1,1,'#ffd23f'));
const fruta=()=>uma('fruta',()=>new Bmp(14,15).ell(5,9,4,4,'#d63a6a').ell(9,9,4,4,'#e8483f').rect(7,2,2,4,'#8a5a34').ell(10,3,3,2,'#3fa34a').ell(8,7,1,1,'#ffffff'));
const vagalume=()=>uma('vagalume',()=>new Bmp(11,9).ell(3,2,2,2,'#eaf6ff').ell(7,2,2,2,'#eaf6ff').ell(5,5,3,2,'#5b4a66').ell(5,7,2,1,'#fff27a'));

const TEMA={
  formigueiro:{chao:'#c89868',parede:'#6b4226',rastro:'#e8c088',som:[196,'triangle',.5],
    enfeite:()=>uma('ovinhos',()=>new Bmp(12,8).ell(4,5,2,2,'#fff6e2').ell(8,5,2,2,'#fff1d6').ell(6,3,2,2,'#fff6e2'))},
  castelo:{chao:'#c3c9d4',parede:'#6a3f8a',rastro:'#e8b8c8',som:[392,'square',1.5],
    enfeite:()=>uma('bandeira',()=>new Bmp(10,12).rect(2,1,1,11,'#8a5a34').rect(3,1,6,3,'#e8483f').rect(3,4,3,2,'#e8483f'))},
  gelo:{chao:'#eaf6ff',parede:'#4a8ac8',rastro:'#b8e0ff',som:[1047,'sine',1.2],
    enfeite:()=>uma('floco',()=>new Bmp(11,11).rect(5,1,1,9,'#8fd0ff').rect(1,5,9,1,'#8fd0ff').rect(3,3,1,1,'#8fd0ff').rect(7,7,1,1,'#8fd0ff').rect(7,3,1,1,'#8fd0ff').rect(3,7,1,1,'#8fd0ff'))},
  jardim:{chao:'#d9e8a0',parede:'#2a6b2e',rastro:'#ffd23f',som:[523,'triangle',1.33],
    enfeite:()=>uma('flor',()=>new Bmp(11,11).rect(5,6,1,4,'#2a7d3b').ell(5,3,2,2,'#f7a8b8').ell(3,5,2,2,'#f7a8b8').ell(7,5,2,2,'#f7a8b8').ell(5,5,1,1,'#ffd23f'))},
  caverna:{chao:'#7a6a98',parede:'#2b1b2e',rastro:'#9a8ac0',som:[131,'sine',2],
    enfeite:()=>uma('gema',()=>new Bmp(10,11).rect(4,2,2,8,'#5ff0ff').rect(2,5,2,5,'#2fb8d8').rect(6,4,2,6,'#8ff8ff'))}
};
const CARGA=[['formiga',()=>folha()],['besouro',()=>miss('florAzul').frames.parada[0]],['dino',()=>miss('ninho').frames.vazio[0]]];
const img=(c,cls)=>{const im=document.createElement('img');im.alt='';im.src=urlTile(c);if(cls)im.className=cls;return im};

export function vestirLab(el,m){
  const T=TEMA[m.tema];
  el.dataset.tema=m.tema;el.dataset.objetivo=m.objetivo;
  el.style.setProperty('--col',m.lab.w);el.style.setProperty('--lin',m.lab.h);
  el.style.setProperty('--chao',T.chao);el.style.setProperty('--parede',T.parede);el.style.setProperty('--rastro',T.rastro);
}
export function somLab(m){const[f,tipo,sobe]=TEMA[m.tema].som;tone(f,.09,tipo,.09,0,sobe)}

export function pintarLab(botoes,m){
  const[bicho,meta]=CARGA[m.carga],T=TEMA[m.tema],escuro=m.objetivo==='escuro';
  for(const b of botoes){
    const k=+b.dataset.k;b.textContent='';
    b.classList.toggle('rastro',m.rastro.includes(k));
    // o vaga-lume ilumina só em volta do bichinho; a saída brilha de longe
    const perto=Math.abs(k%m.lab.w-m.pos%m.lab.w)<=1&&Math.abs((k/m.lab.w|0)-(m.pos/m.lab.w|0))<=1;
    b.classList.toggle('breu',escuro&&!perto&&k!==m.fim);
    if(k===m.pos){b.appendChild(img(SPR[bicho].f[0]));if(escuro)b.appendChild(img(vagalume(),'luz'))}
    else if(k===m.porta&&!m.temChave)b.appendChild(img(porta()));
    else if(k===m.chave&&!m.temChave)b.appendChild(img(chave()));
    else if(m.frutas.includes(k)&&!m.colhidas.includes(k))b.appendChild(img(fruta()));
    else if(k===m.fim)b.appendChild(img(meta()));
    else if((k*7+m.lab.w)%9===0&&!m.rastro.includes(k))b.appendChild(img(T.enfeite(),'enfeite'));
  }
}
