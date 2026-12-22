/* Painéis das missões (luzes, rodas e sombra) e os ícones do balão do narrador. */
import {$} from './util.js';
import {sfx,tone,speak} from './audio.js';
import {G} from './state.js';
import {setSel} from './rounds.js';
import {SPR} from './sprites/chars.js';
import {surprise} from './sprites/surprises.js';
import {miss} from './sprites/missions.js';
import {alvo,apertar} from './missions.js';
import {MONTA_NOVOS,DEPOIS_NOVOS,falarToque,contarJunto,stepNovos,direcaoLab} from './learn-panels.js';
import {FIXAS} from './falas.js';
import {caminho} from './maze.js';
import {cartao,folha,ponto} from './tiles.js';

export const direcaoPainel=(dx,dy)=>!!P&&!P.festa&&!$('mPainel').hidden&&direcaoLab(P,dx,dy);
// o botão certo já começa pulsando, com a seta
export function marcarAlvo(){
  if(!P||P.festa||['labirinto','traco'].includes(P.m.id))return;
  const k=String(alvo(P.m));
  for(const b of $('mBotoes').children)b.classList.toggle('dica',b.dataset.k===k);
}

const URLS=new WeakMap();
export const urlDe=c=>{let u=URLS.get(c);if(!u){u=c.toDataURL();URLS.set(c,u)}return u};
export const quadro=(id,estado,i=0)=>{const l=miss(id).frames[estado];return l[i%l.length]};
// imagem ampliada em "pixels do jogo"
export function imagem(canvas,k=1,src=urlDe(canvas)){
  const im=document.createElement('img');im.alt='';im.src=src;
  im.style.width=`calc(var(--u)*${canvas.width*k})`;im.style.height=`calc(var(--u)*${canvas.height*k})`;
  return im;
}
const cabe=(canvas,w,h)=>Math.min(1.5,w/canvas.width,h/canvas.height);
const surpresa=(id,estado,i=0)=>surprise(id).frames[estado][i].c;
const figura=id=>SPR[id]?SPR[id].f[0]:surpresa(...{cano:['cano','espiando',2],lagartao:['lagartao','acenando',0],
  caminhao:['caminhao','caminhao',0],ovo:['ovo','inteiro',0],heroi:['heroi','pose',0]}[id]);
const NOME_FIG={cano:'CANO',lagartao:'LAGARTÃO',caminhao:'CAMINHÃO',ovo:'OVO',heroi:'HERÓI'};

// balão do que fazer, só com desenhos
export function balao(id){
  const s=(i,e)=>quadro(i,e),BAL={
    formigas:[s('formiga','parada'),null,s('formigueiro','parado')],
    besouros:[s('besouroAzul','parado'),null,s('florAzul','parada')],
    tatu:[s('tatu','parado'),null,s('argola','girando')],
    robozinho:[s('luzVermelha','acesa'),s('luzAzul','acesa'),s('luzAmarela','acesa')],
    rodas:[s('rodaP','parada'),null,s('rodaM','parada'),null,s('rodaG','parada')],
    sombra:[surpresa('lagartao','acenando'),null,surpresa('lagartao','acenando')],
    pegadas:[s('pegada','parada'),s('pegada','parada'),null,s('ninho','vazio')],
    cristais:[s('cristal','apagado'),null,s('cristal','aceso')],
    labirinto:[SPR.formiga.f[0],null,folha()],
    letra:[SPR.gato.f[0],null,cartao('G')],
    nome:[cartao('A'),cartao('B'),cartao('C')],
    quantos:[SPR.gato.f[0],SPR.gato.f[0],null,cartao(2)],
    pedras:[cartao(1,'#c3c9d4'),cartao(2,'#c3c9d4'),cartao(3,'#c3c9d4')],
    traco:[ponto('#ffd23f'),ponto('#ffd23f'),null,cartao('L')]
  };
  const el=$('mBalao');el.textContent='';
  BAL[id].forEach((c,i)=>{
    if(!c){const b=document.createElement('b');el.appendChild(b);return}
    const im=imagem(c,cabe(c,24,24));if(id==='sombra'&&i===0)im.className='escuro';el.appendChild(im);
  });
}

/* ------------------------------------------------------------------ painéis */
const LUZES=[
  {id:'luzVermelha',nome:'VERMELHA',nota:392,simbolo:'<circle cx="6" cy="6" r="5"/>'},
  {id:'luzAzul',nome:'AZUL',nota:523,simbolo:'<path d="M1 1h10v10H1z"/>'},
  {id:'luzAmarela',nome:'AMARELA',nota:659,simbolo:'<path d="M6 0l6 11H0z"/>'}
];
let P=null;   // {m,fim,progresso,mostra,t}

function botao(k,rotulo,fn){
  const b=document.createElement('button');b.type='button';b.className='btn alt mop';b.dataset.k=k;b.setAttribute('aria-label',rotulo);
  b.addEventListener('click',()=>fn(k,b));$('mBotoes').appendChild(b);return b;
}
function treme(b){b.classList.remove('tremer');void b.offsetWidth;b.classList.add('tremer')}
function limparDica(){for(const b of $('mBotoes').children)b.classList.remove('dica')}

export function abrirPainel(m,{progresso,fim}){
  P={m,progresso,fim,mostra:null,t:0,festa:false};
  $('mPainel').dataset.id=m.id;$('mBotoes').className='row';$('mBotoes').textContent='';$('mCena').textContent='';$('mFecha').hidden=false;$('mPainel').hidden=false;
  if(MONTA_NOVOS[m.id]){
    setSel(null);MONTA_NOVOS[m.id]({P,botao,apertou:(k,b)=>apertou(k,b||[...$('mBotoes').children].find(x=>x.dataset.k===String(k)))});
    if(G.input!=='ptr'&&!['labirinto','traco'].includes(m.id))setSel($('mBotoes').querySelector('button'));
    return;
  }
  MONTA[m.id]();
  setSel(G.input!=='ptr'?$('mBotoes').querySelector('button'):null);
}
export function fecharPainel(){if(!P&&$('mPainel').hidden)return;P=null;$('mPainel').hidden=true;$('mBotoes').textContent='';$('mCena').textContent='';setSel(null)}

function apertou(k,b){
  if(!P||P.festa)return;
  const m=P.m;
  if(m.id==='robozinho'){
    if(P.mostra)return;
    acender(k,.3);
  }
  if(P.conta)return;                                   // está contando junto
  limparDica();
  falarToque(m,k);
  const res=apertar(m,k);
  if(res==='errado'){
    if(m.id==='robozinho'){speak(FIXAS.quase,true);mostrar(true,.9)}
    else if(m.id==='quantos'){sfx.shake();treme(b);contarJunto(P)}
    else if(m.id!=='labirinto'&&m.id!=='traco'){sfx.shake();treme(b);if(m.id==='sombra'||m.id==='letra'){b.classList.add('clara');b.disabled=true;if(G.input!=='ptr')setSel($('mBotoes').querySelector('button:not(:disabled)'))}}
    return;
  }
  P.progresso();
  (DEPOIS_NOVOS[m.id]||DEPOIS[m.id])(res,k,b);
  if(res==='fim'){P.festa=true;P.t=0;$('mFecha').hidden=true;P.fim()}
}

/* robozinho: a sequência toca sozinha e depois a criança repete */
function acender(k,dur){
  const b=$('mBotoes').children[k];if(!b)return;
  b.classList.add('on');b.firstChild.src=urlDe(quadro(LUZES[k].id,'acesa'));b.dataset.apaga=dur;
  tone(LUZES[k].nota,dur,'triangle',.13);
}
function mostrar(devagar=false,pausa=.6){P.mostra={i:0,t:pausa,passo:devagar?1.1:.7};$('mBotoes').classList.add('esperando')}
function robo(estado,i=0){const c=quadro('robozinho',estado,i),e=$('mCena');e.textContent='';e.appendChild(imagem(c,cabe(c,70,58)*1.2))}

function rodasNoCaminhao(){
  const e=$('mCena'),m=P.m;e.textContent='';
  const c=surpresa('caminhao','caminhao');e.appendChild(imagem(c,.8));
  const fila=document.createElement('span');fila.className='vagas';
  ['P','M','G'].forEach((t,i)=>{const s=document.createElement('i'),q=quadro('roda'+t,'parada');
    if(i<m.postas)s.appendChild(imagem(q,.6));else s.className='vazia';
    s.style.width=s.style.height=`calc(var(--u)*${q.width*.6})`;fila.appendChild(s)});
  e.appendChild(fila);
}
function sombraDaVez(){
  const m=P.m,q=m.rodadas[m.rodada],e=$('mCena');e.textContent='';$('mBotoes').textContent='';
  const c=figura(q.alvo),im=imagem(c,cabe(c,70,56));im.className='escuro';im.id='mSombra';e.appendChild(im);
  for(const id of q.opcoes){const b=botao(id,NOME_FIG[id]||SPR[id].nome,apertou),f=figura(id);b.appendChild(imagem(f,cabe(f,38,38)))}
}

const MONTA={
  robozinho(){
    robo('triste');
    LUZES.forEach((l,k)=>{
      const b=botao(k,'LUZ '+l.nome,(_,el)=>apertou(k,el)),c=quadro(l.id,'apagada');
      b.appendChild(imagem(c,cabe(c,34,34)));
      b.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 12 12" aria-hidden="true">${l.simbolo}</svg>`);
    });
    mostrar(false,2);
  },
  rodas(){
    rodasNoCaminhao();
    for(const t of P.m.ordem){const c=quadro('roda'+t,'parada');botao(t,'RODA '+t,apertou).appendChild(imagem(c,Math.min(1,40/c.width)))}
  },
  sombra(){sombraDaVez()}
};
const DEPOIS={
  robozinho(res){
    if(res==='rodada'){robo('feliz');speak('Isso!',true);mostrar(false,1.2)}
    if(res==='fim')robo('feliz');
  },
  rodas(res,k,b){b.disabled=true;b.classList.add('clara');sfx.count(P.m.postas*3);rodasNoCaminhao();
    if(G.input!=='ptr')setSel($('mBotoes').querySelector('button:not(:disabled)'))},
  sombra(res){
    sfx.found();
    if(res==='rodada'){speak('Isso!',true);sombraDaVez();if(G.input!=='ptr')setSel($('mBotoes').querySelector('button'))}
    else $('mSombra').classList.remove('escuro');
  }
};

export function stepPainel(dt){
  if(!P)return;
  P.t+=dt;stepNovos(P,dt);
  for(const b of $('mBotoes').children){
    if(!b.dataset.apaga)continue;
    b.dataset.apaga-=dt;
    if(+b.dataset.apaga<=0){delete b.dataset.apaga;b.classList.remove('on');b.firstChild.src=urlDe(quadro(LUZES[+b.dataset.k].id,'apagada'))}
  }
  const s=P.mostra,m=P.m;
  if(s){s.t-=dt;
    if(s.t<=0){
      const seq=m.seqs[m.rodada];
      if(s.i<seq.length){acender(seq[s.i++],s.passo*.7);s.t=s.passo}
      else{P.mostra=null;$('mBotoes').classList.remove('esperando')}
    }}
  if(P.festa&&m.id==='rodas'){
    // o caminhão com rodas vira robô
    const i=Math.max(0,(P.t-.5)/.3|0),c=P.t<.5?null:i<4?surpresa('caminhao','transformando',i):surpresa('caminhao','robozao',i%2);
    if(c&&P.quadro!==c){P.quadro=c;$('mCena').textContent='';$('mCena').appendChild(imagem(c,.85))}
  }
  if(P.festa&&m.id==='robozinho'){const c=quadro('robozinho','feliz',P.t*4|0);const im=$('mCena').firstChild;if(im)im.src=urlDe(c)}
}
// ajuda: a seta aponta o botão certo; no robozinho a sequência toca de novo
export function dicaPainel(){
  if(!P||P.festa)return;
  if(P.m.id==='robozinho'){P.m.pos=0;mostrar(true,2)}
  limparDica();
  const m=P.m;                                            // no labirinto, acendem os próximos três passos
  const l=(m.id==='labirinto'?caminho(m.lab,m.pos,m.fim).slice(1,4):[alvo(m)]).map(String);
  for(const b of $('mBotoes').children)if(l.includes(b.dataset.k))b.classList.add('dica');
}
export const mostrando=()=>!!(P&&P.mostra);
