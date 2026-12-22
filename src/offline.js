/* Jogo sem internet: registra o service worker (só existe no site montado pelo build). */
import {G} from './state.js';

// uma versão nova só entra na abertura do jogo, com o menu na tela; no meio da partida ela espera
function trocar(reg){
  if(!reg.waiting||!navigator.serviceWorker.controller)return;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(G.state==='menu')location.reload()},{once:true});
  reg.waiting.postMessage('assumir');
}
export function ligarOffline(){
  if(!('serviceWorker' in navigator))return;
  navigator.serviceWorker.register('sw.js').then(trocar).catch(()=>{/* sem offline: o jogo segue pela rede */});
}
