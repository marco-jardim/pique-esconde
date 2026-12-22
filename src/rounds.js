/* Telas, fases, rodadas e o que dá para tocar no mundo. */
import {$,clamp,rnd,pick,mulberry} from './util.js';
import {SPR,ANIMALS} from './sprites/chars.js';
import {obj} from './sprites/spots.js';
import {MISC} from './sprites/misc.js';
import {BIO,mkBG} from './biomes.js';
import {S,sfx,speak,calar,prepararNumeros,speakNum,falando,FOLGA,wake} from './audio.js';
import {G,VIEW,isCpu,follow,after,tween,say,hush,toast} from './state.js';
import {mkActor,walkTo,enter,lookAt} from './actors.js';
import {makeWorld,bounds,GEN_W,GEN_H} from './world.js';
import {iniciarBusca} from './robo-cena.js';
import {CONTENT} from './content.js';
import {paintRoom} from './rooms.js';
import {mkTimer} from './timer.js';
import {makeFruits} from './fruits.js';
import {ICONS} from './sprites/icons.js';
import {calmo,timerHead} from './hud.js';
import {setBtn,iconLabels,dezQuadro,hideClue} from './aprender.js';
import {setupSurprises,surprisesIn,goSurprise} from './scenes.js';
import {ocupa} from './surprises.js';
import {itensDe} from './missions.js';
import {caixa,encosta,maisPerto,pertoDoToque} from './alcance.js';
import {renderAlbum} from './album.js';
import {novaRodada,modal,palpiteErrado} from './narrador.js';
import {pularDemo} from './demo.js';
import {iconeCenario} from './simbolos.js';
import {lupa,urlTile} from './tiles.js';
import {NOME_BICHO} from './letras.js';
import {FIXAS} from './falas.js';
import {graca,repetirGraca} from './graca-cena.js';
import {comecarTurma,quemEsta,achar,tempoDaTurma,pularAbertura} from './turma-cena.js';
import {comecarModo,limparModo} from './modos.js';
import {ligado,dosar} from './ritmo.js';
import {novoRitmo,gostou,terminou,abandonou} from './ritmo-cena.js';
import {comecarChefao,limparChefao} from './chefao-cena.js';
import {eHora} from './chefao.js';

/* ----------------------------------------------------------------- fases */
const sizeOf=type=>{const o=obj(type);return{w:o.w,h:o.h}};
export function loadLevel(Lv,maior){
  G.lvl=Lv;const B=BIO[Lv.biome],K=CONTENT[Lv.biome];
  G.world=makeWorld(Lv,{viewW:GEN_W,viewH:GEN_H,sizeOf,outdoor:B.objs,houses:K.houses,furniture:K.furniture,maior,ajuste:Lv.ajuste});
  G.spots=[];G.bgs=new Map();
  for(const a of G.world.areas){
    for(const s of a.spots)G.spots[s.i]=Object.assign(s,obj(s.type),{checked:false,shake:0,hint:0});
    G.bgs.set(a.id,a.kind==='fora'?mkBG(Lv,a.w,a.h):paintRoom(Lv.seed*13+a.id,a.w,a.h));
  }
  G.amb=[];const at=()=>({x:rnd(0,400),y:rnd(0,340)});
  if(B.amb==='snow')for(let i=0;i<46;i++)G.amb.push({k:'snow',...at(),v:rnd(10,26),ph:rnd(0,9)});
  if(B.amb==='leaf')for(let i=0;i<9;i++)G.amb.push({k:'leaf',...at(),v:rnd(8,16),ph:rnd(0,9),c:pick(['#e8483f','#f2a03d','#ffd23f'])});
  if(Lv.night)for(let i=0;i<12;i++)G.amb.push({k:'fire',...at(),v:0,ph:rnd(0,9)});
  G.focus=null;G.view=0;G.cam.x=G.cam.y=0;follow(Infinity);
  setupSurprises();
}
// "Roguelike": cada partida tem uma semente; cada fase sorteia bioma, hora do dia e um mapa maior.
function startRun(){G.run={seed:1000+(Math.random()*9000|0),fase:0,stars:0,last:null}}
function nextLevel(){
  const R=G.run;R.fase++;const r=mulberry(R.seed*131+R.fase*977),ks=Object.keys(BIO);
  let b;do{b=ks[r()*ks.length|0]}while(b===R.last);R.last=b;
  return{seed:R.seed*100+R.fase,biome:b,night:R.fase>1&&r()<.28,fase:R.fase};
}
function lvlName(){const Lv=G.lvl;return'FASE '+G.run.fase+' · '+BIO[Lv.biome].nome+(Lv.night?' · NOITE':'')}

/* ---------------------------------------------------------------- telas */
const SCR=['menu','config','pick','cover','count','result','album'];
let SEL=null;
function curScreen(){for(const s of SCR.concat('demo','mOferta','mPainel'))if(!$(s).hidden)return $(s);return null}
function focusables(){const s=curScreen();return s?[...s.querySelectorAll('button:not(:disabled):not([hidden])')]:[]}
export function setSel(el){if(SEL)SEL.classList.remove('sel');SEL=el||null;if(SEL)SEL.classList.add('sel')}
export function nav(d){const f=focusables();if(!f.length)return;let i=f.indexOf(SEL);i=i<0?0:(i+d+f.length)%f.length;setSel(f[i]);sfx.step()}
export function activate(){
  if(pularAbertura())return;
  const s=curScreen();if(!s)return;
  if(s.id==='count'){skipCount();return}
  if(s.id==='demo'){pularDemo();return}
  if(s.id==='mPainel'&&G.modo)return;   // no modo labirinto só as direções andam
  const f=focusables();if(f.length)(f.includes(SEL)?SEL:f[0]).click();
}
export function show(name){
  for(const s of SCR)$(s).hidden=s!==name;
  $('hud').hidden=!['hiding','hidden','seeking','found'].includes(G.state);
  setSel(null);if(G.input!=='ptr'){const f=focusables();if(f.length)setSel(f[0])}
}
export function banner(ch,txt){$('bIcon').src=SPR[ch].url;$('bTxt').textContent=txt;$('bAcao').src=txt.startsWith('PROCUR')?urlTile(lupa()):ICONS.casa}
export function toConfig(){show('config')}
export function fecharConfig(){show('menu')}
export function optLabels(){iconLabels()}
function reset(){G.gen++;G.timers=[];G.tweens=[];G.parts=[];G.busy=false;G.hid=-1;G.tries=0;G.cnt=null;G.hover=G.keyHot=null;
  G.pending=G.trans=G.hold=null;G.arrowT=0;hush();
  G.timer=G.fruits=G.fly=G.clue=G.disf=G.turma=null;G.clueN=G.hudH=0;hideClue();novaRodada();limparModo();limparChefao();$('duo').classList.remove('turma');
  calar();novoRitmo();}

export function toMenu(){
  abandonou();                       // antes do reset, que apaga o que estava em andamento
  reset();G.state='menu';G.run=null;
  loadLevel({seed:Math.random()*1e6|0,biome:pick(Object.keys(BIO)),night:false,fase:1});
  const s=G.world.start;
  G.actors=ANIMALS.map((c,i)=>{const a=mkActor(c,s.x+(i-(ANIMALS.length-1)/2)*Math.min(40,(VIEW.W-24)/ANIMALS.length),s.y+rnd(-10,20));a.wander=rnd(.3,2);return a});
  G.hider=G.seeker=null;optLabels();show('menu');
}
export function toAlbum(){G.state='album';renderAlbum(0);show('album')}
export function showPick(){
  G.state='pick';
  // de quem é a vez: um bichinho para o primeiro, dois para o segundo
  const vez=$('pickT');vez.textContent='';vez.setAttribute('aria-label',G.pickIdx?'Vez do segundo jogador':'Vez do primeiro jogador');
  for(let i=0;i<=G.pickIdx;i++){const im=document.createElement('img');im.alt='';im.src=SPR[i<G.pickIdx?G.p[0]:'robo'].url;vez.appendChild(im)}
  const row=$('pickRow');row.textContent='';
  ANIMALS.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='card';b.setAttribute('aria-label',SPR[c].nome);
    const im=document.createElement('img');im.src=SPR[c].url;im.alt='';b.appendChild(im);
    if(G.mode==='2p'&&G.pickIdx===1&&c===G.p[0])b.disabled=true;
    // o cartão tocado pula e diz o nome; os outros esperam
    b.addEventListener('click',()=>{if(row.dataset.escolhido)return;row.dataset.escolhido=c;wake();sfx.sel();b.classList.add('pula');speak(NOME_BICHO[c],true);
      const segue=n=>{if(falando()&&n<10)after(.1,()=>segue(n+1));else picked(c)};after(.6,()=>segue(0))});row.appendChild(b)});   // o nome não é cortado
  delete row.dataset.escolhido;
  show('pick');prepararNumeros();speak(G.pickIdx?FIXAS.outro:FIXAS.escolher,true);
}
function picked(c){
  if(G.mode==='lab'||G.mode==='plat'){G.state='modo';G.actors=[];show(null);comecarModo(G.mode,c);return}
  if(G.mode==='2p'){if(G.pickIdx===0){G.p[0]=c;G.pickIdx=1;showPick();return}G.p[1]=c}
  else G.p=[c,'robo'];
  G.turn=0;startRun();newRound();
}
function showCover(lines,btn,fn){
  const body=$('cvBody');body.textContent='';body.dataset.tipo=btn==='CHEGUEI!'?'chamar':'fechar';
  lines.forEach(l=>{const im=document.createElement('img');im.src=l.img;im.alt=l.txt;if(l.cls)im.className=l.cls;body.appendChild(im)});
  setBtn('cvBtn',ICONS.seguir,btn);G.coverFn=fn;show('cover');
}

/* -------------------------------------------------------------- rodadas */
export function newRound(){
  reset();
  if(G.run&&eHora({modo:G.mode,fase:G.run.fase,feito:G.run.chefe})){comecarChefao();return}
  gostou(G.mode,'i');
  if(G.mode==='turma'){comecarTurma(nextLevel());return}
  loadLevel(dosar(S.ritmo,nextLevel()));
  G.dicaEm=G.lvl.ajuste.dica;
  const hc=G.p[G.turn%2],sc=G.p[(G.turn+1)%2],s=G.world.start;
  G.hider=mkActor(hc,s.x,s.y);G.seeker=mkActor(sc,s.x,s.y+8);G.hider.vis=G.seeker.vis=false;
  G.actors=[G.hider,G.seeker];
  if(S.fruits&&ligado(S.ritmo,'frutas')&&!isCpu(sc))G.fruits=makeFruits(G.world,G.lvl.seed,G.sur.itens.map(ocupa));
  if(isCpu(hc)){G.hid=Math.random()*G.spots.length|0;startCount()}
  else if(isCpu(sc)){beginHiding();toast(lvlName(),iconeCenario(G.lvl.biome))}
  else{G.state='cover';showCover([{img:iconeCenario(G.lvl.biome),txt:lvlName(),cls:'cenario'},{img:SPR[sc].coverUrl,txt:'FECHA OS OLHOS!'},{img:SPR[hc].url,txt:'VAI SE ESCONDER!',cls:'anda'}],'COMEÇAR',beginHiding);speak('Feche os olhos!')}
}
// direto para o chefão, sem passar pelas cinco fases (usado pelos testes)
export function irAoChefao(){
  if(G.mode!=='cpu')G.mode='2p';
  if(G.mode==='cpu')G.p=[G.p[0],'robo'];
  reset();if(!G.run){startRun();G.run.fase=5;G.turn=0}
  comecarChefao();
}
function beginHiding(){
  G.state='hiding';G.hider.vis=true;G.focus=G.hider;follow(Infinity);banner(G.hider.char,'ESCONDA-SE!');show(null);
  if(isCpu(G.seeker.char)){const r=G.seeker,s=G.world.start;r.vis=true;r.cover=true;r.x=s.x;r.y=s.y-28;G.cnt={n:0,t:.5}}
}
function hideAt(s){
  if(G.busy)return;G.busy=true;const a=G.hider,x0=a.x,y0=a.y;sfx.hide();
  tween(.28,p=>{a.x=x0+(s.x-x0)*p;a.y=y0+(s.y-1-y0)*p;a.z=Math.sin(p*Math.PI)*6},()=>{
    a.vis=false;a.z=0;s.shake=.35;G.hid=s.i;G.state='hidden';G.cnt=null;hush();
    after(.9,()=>{G.busy=false;
      if(isCpu(G.seeker.char)){const r=G.seeker;r.cover=false;say('LÁ VOU EU!',r,1.2);sfx.go();speak('Lá vou eu!',true);
        G.state='seeking';banner(r.char,'PROCURANDO...');lookAt(r);after(1.3,iniciarBusca)}
      else{G.state='cover';showCover([{img:SPR[G.seeker.char].url,txt:'PRONTO! CHAMA QUEM VAI PROCURAR',cls:'chama'}],'CHEGUEI!',startCount);speak('Chama quem vai procurar!')}
    })});
}
export function startCount(){
  G.state='count';const el=$('num');el.className='shadow';
  const cena=document.createElement('img');cena.src=iconeCenario(G.lvl.biome);cena.alt=lvlName();$('cntL').textContent='';$('cntL').appendChild(cena);show('count');
  const gen=G.gen;let n=0;dezQuadro(0);
  const tick=(espera=0)=>{if(gen!==G.gen||G.state!=='count')return;
    if(espera<FOLGA&&falando()){after(.1,()=>tick(espera+.1));return}
    n++;
    if(n<=10){el.textContent=n;dezQuadro(n);sfx.count(n);speakNum(n);after(1,tick)}
    else{el.className='shadow go';const im=document.createElement('img');im.src=urlTile(lupa());im.alt='LÁ VOU EU!';el.textContent='';el.appendChild(im);sfx.go();speak('Lá vou eu!',true);after(1.1,beginSeeking)}};
  tick();
}
function beginSeeking(){
  if(G.state==='seeking')return;
  G.state='seeking';G.busy=false;G.hintT=0;const a=G.seeker,s=G.world.start;a.vis=true;a.cover=false;a.area=0;a.x=s.x;a.y=s.y;
  G.focus=a;follow(Infinity);banner(a.char,'PROCURE!');show(null);
  G.timer=mkTimer(S.timer);speak('Agora procure!',true);
}
export function skipCount(){if(G.state!=='count')return;G.gen++;G.timers=[];calar();beginSeeking()}
function check(s,cb){
  if(G.busy)return;
  if(s.checked){repetirGraca(s);if(cb)cb();return}   // de novo! sem contar tentativa nem parar o jogo
  G.busy=true;s.shake=.5;sfx.shake();
  after(.55,()=>{
    if(s.checked){G.busy=false;if(cb)cb();return}
    G.tries++;
    if(quemEsta(s)){if(G.turma)achar(s);else found(s);return}
    s.checked=true;palpiteErrado();graca(s);
    if(isCpu(G.seeker.char))say('?',G.seeker,.7);
    G.hintT=Math.min(G.hintT,6);
    after(.25,()=>{G.busy=false;if(cb)cb()});   // .55 + .25: livre antes de 0,9 s mesmo com quadro lento; a graça segue em cena
  });
}
export function confetti(area){
  const cols=['#ffd23f','#ff5a5a','#5ff0ff','#f7a8b8','#ffffff','#9be07a'];
  for(let i=0;i<70;i++)G.parts.push({kind:'conf',area,x:G.cam.x+rnd(0,VIEW.W),y:G.cam.y+rnd(-40,0),vx:rnd(-12,12),vy:rnd(40,90),c:pick(cols),t:0});
}
// o bichinho pula para fora do esconderijo
export function popOut(s,done){
  const h=G.hider,A=G.world.areas[s.area],b=bounds(A);h.area=s.area;h.vis=true;h.x=s.x;h.y=s.y-1;
  const dir=s.x<A.w/2?1:-1,x1=clamp(s.x+dir*24,b.x0,b.x1),y1=Math.min(s.y+6,b.y1),x0=h.x,y0=h.y;
  tween(.4,p=>{h.x=x0+(x1-x0)*p;h.y=y0+(y1-y0)*p;h.z=Math.sin(p*Math.PI)*10},()=>{h.z=0;done()});
}
function found(s){
  G.state='found';const h=G.hider,k=G.seeker;hideClue();
  sfx.found();speak(isCpu(k.char)?'Achei você!':'Achou!');say(isCpu(k.char)?'ACHEI!':'ACHOU!',k,2.2);
  popOut(s,()=>{h.joy=k.joy=true});
  confetti(s.area);
  after(2.4,()=>showResult(false));
}
// acabou o tempo: a lagarta vira borboleta, voa até o esconderijo e todo mundo comemora
export function timeUp(){
  if(G.state!=='seeking')return;
  if(G.turma){tempoDaTurma();return}
  const h=G.hider,k=G.seeker,s=G.spots[G.hid],from=timerHead(),calm=calmo();
  G.state='found';G.hold=G.pending=null;G.arrowT=0;hideClue();hush();
  k.tx=k.goal=null;k.moving=false;
  const corta=s.area!==G.view;h.area=s.area;h.x=s.x;h.y=s.y-1;G.focus=h;if(corta)follow(Infinity);
  const x0=G.cam.x+from.x,y0=G.cam.y+from.y,y1=s.y-s.h-2;
  const voa=p=>{G.fly={area:s.area,x:x0+(s.x-x0)*p+(calm?0:Math.sin(p*Math.PI*4)*8*(1-p)),y:y0+(y1-y0)*p}};
  voa(0);
  tween(calm?.6:1.8,voa,()=>{
    sfx.found();speak('Acabou o tempo! Olha eu aqui!',true);popOut(s,()=>{h.joy=k.joy=true});confetti(s.area);
    after(3.2,()=>showResult(false,true));
  });
}
export function addStar(cls){const im=document.createElement('img');im.src=MISC.star;im.alt='';if(cls)im.className=cls;$('stars').appendChild(im)}
export function showResult(gaveUp,acabou){
  terminou(null,acabou);
  hush();hideClue();const cpuFound=isCpu(G.seeker.char)&&!gaveUp&&!acabou;
  $('resT').textContent=acabou?'QUE FESTA!':gaveUp?'VOCÊ GANHOU!':cpuFound?'O ROBÔ ACHOU!':'ACHOU!';
  $('stars').textContent='';const q=G.tries/G.spots.length,n=acabou?1:cpuFound||gaveUp||q<=.35?3:q<=.7?2:1;
  G.run.stars+=n;for(let i=0;i<(acabou?1:3);i++)addStar(i>=n?'off':'');   // ser achado pelo robô também vale
  if(G.fruits&&G.fruits.done)addStar('extra');   // já somada quando pegou a última fruta
  for(let i=0;i<(G.disf?.pegas||0);i++)addStar('extra');   // estrelas pegas de fininho, já somadas
  const duo=$('duo');duo.textContent='';
  if(acabou||cpuFound)for(const c of[G.hider.char,G.seeker.char]){const im=document.createElement('img');im.src=SPR[c].url;im.alt='';duo.appendChild(im)}
  $('resS').textContent='FASE '+G.run.fase+(acabou?'':' · TENTATIVAS: '+G.tries)+' · ESTRELAS: '+G.run.stars;
  show('result');$('hud').hidden=true;speak('Vamos brincar de novo?',true);
}
/* ---------------------------------------------------------- o que tocar */
export function human(){
  if(G.busy||G.trans||modal())return null;
  if(G.state==='hiding')return G.hider;
  if(G.state==='seeking'&&!isCpu(G.seeker.char))return G.seeker;
  if(G.state==='seeking'&&G.disf?.jogando&&!G.disf.investigando)return G.hider;   // disfarçada, a criança controla
  return null;
}
// esconderijo, casa ou porta sob o ponto (coordenadas do mapa); o da frente ganha
export function thingAt(x,y){
  const A=G.world.areas[G.view];let best=null,by=-1;
  const hit=(t,x0,x1,y0,y1,depth)=>{if(x>=x0&&x<=x1&&y>=y0&&y<=y1&&depth>by){by=depth;best=t}};
  for(const s of A.spots)hit(s,s.x-s.w/2-4,s.x+s.w/2+4,s.y-s.h-4,s.y+5,s.y);
  if(A.houses)for(const h of A.houses)hit(h.door,h.x-h.w/2,h.x+h.w/2,h.y-h.h,h.y+8,h.y);
  else for(const d of A.doors)hit(d,d.x-20,d.x+20,d.y-26,d.y+12,d.y);
  for(const s of surprisesIn(A.id))hit(s,s.x-s.w/2,s.x+s.w/2,s.y-s.h,s.y+5,s.y);
  return best||(noItem(x,y)?null:pertoDoToque(x,y,interativos(A)));
}
// o toque foi numa fruta ou num item de missão: é para andar até lá, não para procurar ao lado
const noItem=(x,y)=>G.view===0&&[...(G.fruits?G.fruits.items.filter(f=>!f.got):[]),...(G.mis&&G.mis.m?itensDe(G.mis.m):[])].some(o=>encosta({x,y},o,12));
// tudo com que dá para interagir numa área, com o espaço que ocupa na tela
function interativos(A){
  const l=A.spots.map(s=>({t:s,caixa:caixa(s),x:s.x,y:s.y,pena:s.checked&&G.state==='seeking'?14:0}));
  if(A.houses)for(const h of A.houses)l.push({t:h.door,caixa:caixa(h),x:h.door.x,y:h.door.y});
  else for(const d of A.doors)l.push({t:d,caixa:{x0:d.x-14,x1:d.x+14,y0:d.y-20,y1:d.y+8},x:d.x,y:d.y,alcance:14});
  for(const s of surprisesIn(A.id))l.push({t:s,caixa:caixa(s),x:s.x,y:s.y});
  return l;
}
export const nearThing=a=>G.disf?null:maisPerto(a,interativos(G.world.areas[a.area]));   // disfarçada, só anda
export function act(a,t){
  if(!a||!t)return;
  if(t.sur){goSurprise(a,t);return}
  if(t.to!==undefined){walkTo(a,t.x,t.y,()=>enter(a,t));return}
  const fn=G.state==='hiding'?()=>hideAt(t):()=>check(t);
  walkTo(a,t.x,t.y+5,fn);
}
export function goPoint(a,p){
  const t=G.disf?null:thingAt(p.x,p.y);if(t)act(a,t);else walkTo(a,p.x,p.y);
  return t;
}
