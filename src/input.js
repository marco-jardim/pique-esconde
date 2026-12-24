/* Toque/mouse (com "segurar para andar"), teclado, botões das telas e controle. */
import {$} from './util.js';
import {S,saveS,wake,sfx} from './audio.js';
import {C,G,VIEW,keys,KD,isCpu,toast,usarToque} from './state.js';
import {walkTo} from './actors.js';
import {human,thingAt,nearThing,act,goPoint,toMenu,showPick,newRound,skipCount,activate,nav,setSel,optLabels,toAlbum} from './rounds.js';
import {fit} from './render.js';
import {nextTempo} from './timer.js';
import {showClue} from './aprender.js';
import {aceitar,recusar,desistir,pedirPausa,tocarNarrador} from './narrador.js';
import {virar} from './album.js';
import {platKey,platPad,platBlur} from './platview.js';
import {hop} from './hop.js';
import {padsLocais} from './controle-local.js';
import {speak} from './audio.js';
import {toConfig,fecharConfig} from './rounds.js';
import {direcaoPainel} from './mission-panels.js';
import {pularDemo} from './demo.js';
import {ouvir,mexeu} from './simbolos.js';
import {limparNome} from './letras.js';
import {OPCOES,TEMPO_FALA,TURMA} from './falas.js';
import {pularAbertura} from './turma-cena.js';
import {FORA} from './missions.js';
import {ICONS} from './sprites/icons.js';
import {risadinha} from './robo-cena.js';
import {estourar} from './graca-cena.js';
import {disfarcar,psiu} from './disfarce-cena.js';
import {toqueChefao,teclaChefao,acaoChefao} from './chefao-cena.js';
import {proximoTurno} from './chefao.js';

const screenPt=e=>{const r=C.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*VIEW.W,y:(e.clientY-r.top)/r.height*VIEW.H}};
const toWorld=p=>({x:p.x+Math.round(G.cam.x),y:p.y+Math.round(G.cam.y)});

C.addEventListener('pointerdown',e=>{
  if(e.button>0||G.plat)return;
  wake();G.input='ptr';setSel(null);const a=human(),p=screenPt(e);
  if(G.chefao){e.preventDefault();toqueChefao(p,e.pointerId);return}
  if(pularAbertura()){e.preventDefault();return}   // "Cadê todo mundo?": um toque pula a abertura
  if(tocarNarrador(toWorld(p))){e.preventDefault();return}
  if(estourar(toWorld(p))){e.preventDefault();return}   // bolha de sabão: estoura no dedo
  if(risadinha()){e.preventDefault();return}   // escondido do robô, tocar na tela faz rir
  if(!a){if((G.busy||G.trans)&&G.state==='seeking'&&!isCpu(G.seeker.char))G.pending={...toWorld(p),area:G.view};return}
  e.preventDefault();
  const t=goPoint(a,toWorld(p));
  G.hold={id:e.pointerId,x:p.x,y:p.y,sx:p.x,sy:p.y,t:0,lock:!!t,moving:false};
});
// Segurando: depois de um instante o bicho anda na direção do dedo, mesmo com a tela rolando.
export function holdStep(a,dt){
  const k=G.hold;if(!k||!a)return false;
  k.t+=dt;if(k.t<.25||(k.lock&&Math.hypot(k.x-k.sx,k.y-k.sy)<10))return false;
  k.lock=false;k.moving=true;const p=toWorld(k);walkTo(a,p.x,p.y);
  return true;
}
function release(){G.hold=null}
function drop(){const a=human();if(G.hold&&G.hold.moving&&a){a.tx=null;a.goal=null}G.hold=null}
addEventListener('pointerup',e=>{if(G.hold&&e.pointerId===G.hold.id)release()});
addEventListener('pointercancel',e=>{if(G.hold&&e.pointerId===G.hold.id)drop()});
addEventListener('pointermove',e=>{if(G.hold&&e.pointerId===G.hold.id)Object.assign(G.hold,screenPt(e))});
document.addEventListener('visibilitychange',()=>{if(document.hidden)drop()});
C.addEventListener('contextmenu',e=>e.preventDefault());
C.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){G.hover=null;return}const p=toWorld(screenPt(e));G.hover=thingAt(p.x,p.y)});
C.addEventListener('pointerleave',()=>{G.hover=null});
$('ui').addEventListener('pointerdown',()=>{G.input='ptr';setSel(null)},true);
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.target&&e.target.tagName==='INPUT'&&e.key!=='Escape')return;   // o adulto digitando o nome
  wake();G.input='key';const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(G.plat){if(platKey(k,true,e.repeat))e.preventDefault();return}
  if(G.chefao&&teclaChefao(k,e.repeat)){e.preventDefault();return}
  if(k==='j'){const a=human();if(a&&!e.repeat)hop(a);return}
  if(KD[k]&&noLabirinto()){e.preventDefault();if(!e.repeat)direcaoPainel(...KD[k]);return}
  if(KD[k]){e.preventDefault();if(human())keys[k]=true;else if(!e.repeat)nav(KD[k][0]+KD[k][1]>0?1:-1);return}
  if(k==='Escape'){toMenu();return}
  if(k==='x'){if(!e.repeat)pedirPausa();return}   // desistir da missão
  if(k==='m'){if(!e.repeat)disfarcar();return}    // máscara: virar objeto
  if(k===' '||k==='Enter'){
    e.preventDefault();if(e.repeat)return;
    const a=human();
    if(a&&G.disf)psiu();else if(a){const t=nearThing(a);if(t)act(a,t);else showClue()}else if(!risadinha())activate();
    return;
  }
  if(G.state==='pick'&&'1234567'.includes(k)){const b=$('pickRow').children[+k-1];if(b&&!b.disabled)b.click()}
});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;delete keys[k];platKey(k,false)});
addEventListener('blur',()=>{for(const k in keys)delete keys[k];drop();platBlur()});
const click=(id,fn)=>$(id).addEventListener('click',()=>{wake();sfx.sel();fn()});
click('b2p',()=>{G.mode='2p';G.pickIdx=0;showPick()});
click('bCpu',()=>{G.mode='cpu';G.pickIdx=0;showPick()});
click('bTurma',()=>{G.mode='turma';G.pickIdx=0;speak(TURMA.nome);showPick()});
click('bLab',()=>{G.mode='lab';G.pickIdx=0;showPick()});
click('bPlat',()=>{G.mode='plat';G.pickIdx=0;showPick()});
click('bCasa',toMenu);
// cada toque numa opção diz o novo estado
const opcao=(id,k)=>click(id,()=>{
  const fala=OPCOES[k][S[k]?1:0];
  if(S[k])speak(fala);                                // antes de desligar, para o "som desligado" ser ouvido
  S[k]=!S[k];saveS();optLabels();
  if(S[k])speak(fala);
});
opcao('oHint','hints');opcao('oSnd','sound');opcao('bSnd','sound');
click('oTime',()=>{S.timer=nextTempo(S.timer);saveS();optLabels();speak(TEMPO_FALA[S.timer]||TEMPO_FALA[0])});
opcao('oFruit','fruits');
// sem a missão do nome, o campo não tem para que aparecer
click('bCfg',()=>{$('oNome').value=limparNome(S.nome);$('oNome').parentElement.hidden=FORA.includes('nome');toConfig()});
click('cfgOk',()=>{fecharConfig()});
$('oNome').addEventListener('input',e=>{S.nome=limparNome(e.target.value);saveS()});
click('bOuvir',()=>{ouvir()});
$('banner').addEventListener('click',()=>{wake();showClue()});   // repete a pista ou a missão
click('mSim',aceitar);
click('mNao',recusar);
click('mSair',desistir);
click('mFecha',desistir);
opcao('oMiss','missions');
$('demo').addEventListener('click',()=>{wake();pularDemo()});
click('bPrev',()=>virar(-1));
click('bFwd',()=>virar(1));
click('bHome',toMenu);
click('bMenu',toMenu);
click('bAlbum',toAlbum);
click('bBack',toMenu);
click('bNext',()=>{G.turn=proximoTurno(G.turn,!!G.chefao);newRound()});
click('cvBtn',()=>{const f=G.coverFn;G.coverFn=null;if(f)f()});
$('count').addEventListener('click',()=>{wake();skipCount()});
addEventListener('resize',fit);

/* ---- controle (Gamepad API). O 8BitDo M30 não tem analógico: conforme o modo em que é ligado,
    o direcional chega como botões 12-15 (mapeamento "standard", modo X-input/Switch), como eixos 0/1
    ou como um eixo "hat" único (D-input). Lemos as três formas. Qualquer botão de ação serve. */
export const PAD={seen:false,rest:{},hat:{},pAct:false,pMenu:false,pDir:0,rep:0,x:0,y:0,n:0,segura:-1,seta:''};
// ação segurada por 1 s sem nada por perto abre continuar/desistir; -1 espera um novo aperto
function segurar(a,dt,act){
  if(!act||PAD.segura<0||nearThing(a)){PAD.segura=-1;return}
  PAD.segura+=dt;if(PAD.segura>=1){PAD.segura=-1;if(!disfarcar())pedirPausa()}   // escondendo, segurar vira objeto
}
const HX=[0,1,1,1,0,-1,-1,-1],HY=[-1,-1,0,1,1,1,0,-1];
function readPads(){
  let x=0,y=0,act=false,menu=false,n=0,list;
  try{list=padsLocais()||(navigator.getGamepads?navigator.getGamepads():[])}catch{return null}
  for(const p of list||[]){
    if(!p||p.connected===false)continue;n++;
    const B=p.buttons||[],A=p.axes||[],std=p.mapping==='standard',id=p.index+'|'+p.id;
    const pr=i=>!!B[i]&&(B[i].pressed||B[i].value>.5);
    const rest=PAD.rest[id]||(PAD.rest[id]=[]),hat=PAD.hat[id]||(PAD.hat[id]={});
    const ax=i=>{                                   // eixo comum: só vale se o repouso dele é ~0 (gatilhos repousam em -1)
      if(i>=A.length||hat[i])return 0;const v=A[i];
      if(v>1.1){hat[i]=true;return 0}
      if(rest[i]===undefined||Math.abs(v)<.3)rest[i]=v;
      return Math.abs(rest[i])<.3&&Math.abs(v)>.5?Math.sign(v):0};
    if(std){
      x+=(pr(15)?1:0)-(pr(14)?1:0);y+=(pr(13)?1:0)-(pr(12)?1:0);
      for(const i of[0,1,2,3,4,5,6,7,9,10,11])if(pr(i))act=true;
      if(pr(8))menu=true;
      x+=ax(0)+ax(2);y+=ax(1)+ax(3);
    }else{
      for(let i=0;i<B.length;i++)if(pr(i))act=true;
      for(let i=0;i<A.length;i++){const v=ax(i);if(i%2)y+=v;else x+=v}
      for(const i in hat){const v=A[i];if(v<=1.05&&v>=-1.05){const k=Math.round((v+1)*3.5)%8;x+=HX[k];y+=HY[k]}}
    }
  }
  return{x:Math.sign(x),y:Math.sign(y),act,menu,n};
}
const noLabirinto=()=>direcaoPainel(0,0);
export function pollPad(dt){
  const p=readPads();PAD.x=PAD.y=0;
  if(!p||!p.n){PAD.n=0;PAD.pAct=PAD.pMenu=false;PAD.seta='';platPad(0,false);return}
  if(!PAD.n){toast('CONTROLE CONECTADO',ICONS.seguir);$('padL').hidden=false}
  if(p.x||p.y||p.act||p.menu)mexeu();
  const seta=p.x?p.x+',0':p.y?'0,'+p.y:'',nova=seta!==PAD.seta;PAD.seta=seta;
  PAD.n=p.n;
  const actDown=p.act&&!PAD.pAct,menuDown=p.menu&&!PAD.pMenu;PAD.pAct=p.act;PAD.pMenu=p.menu;
  if(p.x||p.y||p.act||p.menu){G.input='pad';usarToque(false);wake()}
  const naFase=!!G.plat;platPad(p.x,p.act,actDown,menuDown);if(naFase)return;   // lá dentro, o menu é a porta
  if(menuDown&&G.state!=='menu'){toMenu();return}
  if(G.chefao&&G.chefao.fase!=='fim'){PAD.x=p.x;PAD.pDir=0;if(actDown)acaoChefao();return}
  const a=human();
  if(a){PAD.x=p.x;PAD.y=p.y;PAD.pDir=0;
    if(G.disf){PAD.segura=-1;if(actDown)psiu()}
    else if(actDown){const t=nearThing(a);PAD.segura=t?-1:0;if(t)act(a,t);else hop(a)}else segurar(a,dt,p.act);
    return}
  const dir=p.x>0||p.y>0?1:p.x<0||p.y<0?-1:0;
  if(noLabirinto()){                                      // no labirinto, cada aperto anda uma casa
    if(seta&&nova)direcaoPainel(p.x,p.x?0:p.y);
    PAD.pDir=dir;if(actDown)activate();return;
  }
  if(dir&&dir!==PAD.pDir){nav(dir);PAD.rep=.35}
  else if(dir){PAD.rep-=dt;if(PAD.rep<=0){nav(dir);PAD.rep=.22}}
  PAD.pDir=dir;
  if(actDown&&!risadinha())activate();
}
addEventListener('gamepadconnected',()=>{});   // alguns navegadores só expõem o controle depois de haver um ouvinte
