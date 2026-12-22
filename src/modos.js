/* Modos do menu: labirintos ou fases de plataforma, um depois do outro, com uma estrela entre eles.
   Não há partida de pique-esconde por baixo. */
import {$} from './util.js';
import {S,saveS,sfx,speak} from './audio.js';
import {G,VIEW} from './state.js';
import {MISC} from './sprites/misc.js';
import {abrirPainel,stepPainel,dicaPainel} from './mission-panels.js';
import * as M from './missions.js';
import {OBJETIVOS,TEMAS_LAB} from './maze.js';
import {progredir} from './numeros.js';
import {abrirPlataforma} from './platview.js';
import {TEMAS_PLAT} from './platform.js';
import {MODOS,DEMO} from './falas.js';
import {toMenu} from './rounds.js';
import {gostou,terminou} from './ritmo-cena.js';

const DUR_FESTA=1.8;

export function comecarModo(id,char){
  G.modo={id,char,n:0,gen:G.gen,fase:'jogo',t:0,parado:0,ajudou:false,seed:Math.random()*1e6|0,fala:MODOS[id]};
  $('bCasa').hidden=false;
  gostou(id,'i');
  speak(MODOS[id],true);
  proximo();
}
export function limparModo(){
  G.modo=null;$('festa').hidden=$('bCasa').hidden=true;$('festaEstrelas').textContent='';
}
function proximo(){
  const m=G.modo;
  m.fase='jogo';m.t=m.parado=0;m.ajudou=false;$('festa').hidden=true;
  if(m.id==='lab')labirinto(m);else plataforma(m);
}
function labirinto(m){
  const objetivo=OBJETIVOS[m.n%OBJETIVOS.length];
  const mis=M.gerar('labirinto',{seed:m.seed+m.n*131,nivel:S.maze||1,objetivo,tema:TEMAS_LAB[m.n%TEMAS_LAB.length],retrato:VIEW.H>VIEW.W});
  m.mis=mis;m.fala=MODOS[objetivo]||DEMO.labirinto;
  abrirPainel(mis,{progresso:()=>{m.parado=0},fim:()=>{
    S.mazeProg=progredir(S.mazeProg,m.ajudou,5);S.maze=S.mazeProg.nivel;saveS();
    festa();
  }});
  $('mFecha').hidden=true;                                  // quem sai é o botão de casa
  if(objetivo==='fim')speak(DEMO.labirinto,true);
}
// três fases seguidas no nível 3 liberam a mais comprida
function plataforma(m){
  const comprida=m.n>=3&&S.plat?.nivel===3;
  abrirPlataforma({seed:m.seed+m.n*131,char:m.char,tema:TEMAS_PLAT[m.n%TEMAS_PLAT.length],...(comprida?{nivel:4}:{}),
    onExit:terminou=>{if(terminou)festa();else toMenu()}});
}
function festa(){
  const m=G.modo;if(!m)return;
  m.fase='festa';m.t=0;m.n++;
  terminou(m.id);                       // cada desafio vencido conta como uma partida
  const l=$('festaEstrelas'),im=document.createElement('img');im.alt='';im.src=MISC.star;
  if(l.children.length>=10)l.textContent='';
  l.appendChild(im);$('festa').hidden=false;
  sfx.found();speak(MODOS.maisUm,true);
}
export function stepModo(dt){
  const m=G.modo;if(!m||m.gen!==G.gen)return;
  m.t+=dt;
  if(m.id==='lab')stepPainel(dt);
  if(m.fase==='festa'){if(m.t>DUR_FESTA)proximo();return}
  if(m.id!=='lab')return;
  m.parado+=dt;
  if(m.parado>=M.SEM_PROGRESSO){m.parado=0;m.ajudou=true;speak(m.fala,true);dicaPainel()}
}
