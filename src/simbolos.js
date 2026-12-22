/* Jogo compreensível sem ler: botão de orelha, lembrete depois de 8 s parado e ícone do cenário. */
import {$} from './util.js';
import {speak,falando,S} from './audio.js';
import {G} from './state.js';
import {BIO} from './biomes.js';
import {obj} from './sprites/spots.js';
import {FIXAS,DISFARCE,CHEFAO} from './falas.js';
import {rever} from './narrador.js';
import {urlTile} from './tiles.js';

export const OCIOSO=8;
export const iconeCenario=biome=>urlTile(obj(BIO[biome].objs[0]).c);

// a instrução da tela atual e o botão principal dela
function tela(){
  const on=id=>!$(id).hidden;
  if(G.plat)return[FIXAS.pular,null];
  if(G.modo)return[G.modo.fala,null];
  if(G.chefao&&G.chefao.fase!=='fim')return[CHEFAO.procura,null];
  if(on('config'))return[FIXAS.config,'cfgOk'];
  if(on('menu'))return[FIXAS.menu,'bCpu'];
  if(on('pick'))return[G.pickIdx?FIXAS.outro:FIXAS.escolher,null];
  if(on('cover'))return[$('cvBody').dataset.tipo==='chamar'?FIXAS.chamar:FIXAS.fechar,'cvBtn'];
  if(on('count'))return[FIXAS.contando,null];
  if(on('result'))return[FIXAS.deNovo,'bNext'];
  if(on('album'))return[FIXAS.album,'bBack'];
  if(on('mOferta'))return[null,'mSim'];
  if(G.state==='hiding')return[FIXAS.esconder,null];
  if(G.state==='seeking')return[G.disf?DISFARCE.estatua:FIXAS.procure,null];
  return[null,null];
}
// devolve true se disse ou mostrou algo; não corta fala nem contagem
export function ouvir(){
  if(rever())return true;
  const[txt]=tela();
  if(!txt||falando()||G.state==='count')return false;
  speak(txt,true);return true;
}
let parado=0,avisou=false;
export function mexeu(){parado=0;avisou=false;for(const b of document.querySelectorAll('.balanca'))b.classList.remove('balanca')}
export function stepOcioso(dt){
  $('bOuvir').hidden=!!G.plat||!$('demo').hidden;
  if(avisou||document.hidden||!S.sound)return;
  const[,principal]=tela();
  if(!principal){parado=0;return}
  parado+=dt/(G.turbo||1);
  if(parado<OCIOSO)return;
  avisou=true;$(principal).classList.add('balanca');ouvir();
}
addEventListener('pointerdown',mexeu,true);
addEventListener('keydown',mexeu,true);
