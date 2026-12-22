import {$,clamp,rnd,pick,shuffle,mulberry,mkCanvas} from './util.js';
import {SPR,ANIMALS,buildChars} from './sprites/chars.js';
import {T,obj} from './sprites/spots.js';
import {MISC,buildMisc} from './sprites/misc.js';
import {BIO,fe,mkBG} from './biomes.js';
import {S,saveS,wake,sfx,NUM,speak} from './audio.js';

/* ----------------------------------------------------------------- mundo */
const C=$('c'),X=C.getContext('2d'),stage=$('stage');
let W=0,H=0,U=4,BG=null,NIGHT=null;
const G={state:'menu',mode:'2p',p:['gato','coelho'],turn:0,spots:[],hid:-1,tries:0,busy:false,time:0,gen:0,
  timers:[],tweens:[],parts:[],amb:[],actors:[],hider:null,seeker:null,hintT:0,cnt:null,hover:-1,keyHot:-1,pickIdx:0,stepT:0,
  lvl:null,run:null,input:'ptr',toastT:0};
const L={on:false,a:null,t:0};
const keys={};
const SHADOW='rgba(25,30,60,.24)';

// Posiciona os esconderijos sem sobreposição, espalhando-os o máximo possível (melhor de N candidatos).
function layout(seed,items){
  const r=mulberry(seed^0x9e3779b9),out=[];
  for(const o of items){
    const ymin=Math.max(48+o.h*.9,66),ymax=H-9;
    let best=null,bs=-1,mid=null,ms=-1,loose=null,ls=-1;
    for(let k=0;k<90;k++){
      const x=7+o.w/2+r()*(W-14-o.w),y=ymin+r()*Math.max(1,ymax-ymin);
      let ok=!(Math.abs(x-W/2)<o.w/2+12&&y>H-30),ok2=true,md=1e9;
      for(const p of out){
        const gx=Math.abs(x-p.x)-(o.w+p.w)/2,gy=y>p.y?(y-o.h)-p.y:(p.y-p.h)-y;
        if(gx<6&&gy<22)ok=false;
        if(gx<2&&gy<5)ok2=false;
        md=Math.min(md,Math.hypot(x-p.x,(y-p.y)*1.5));
      }
      if(ok&&md>bs){bs=md;best={x,y}}
      if(ok2&&md>ms){ms=md;mid={x,y}}
      if(md>ls){ls=md;loose={x,y}}
    }
    const q=best||mid||loose;out.push({x:Math.round(q.x),y:Math.round(q.y),w:o.w,h:o.h});
  }
  return out;
}
function loadLevel(Lv){
  G.lvl=Lv;const list=shuffle(BIO[Lv.biome].objs.slice(),mulberry(Lv.seed));
  G.spots=[];
  for(let i=0;i<Lv.n;i++){const type=list[i%list.length];G.spots.push(Object.assign({i,type,checked:false,shake:0,hint:0,x:0,y:0},obj(type)))}
  relayout();
}
function relayout(){
  if(!G.lvl||!W)return;
  const P=layout(G.lvl.seed,G.spots);G.spots.forEach((s,i)=>{s.x=P[i].x;s.y=P[i].y});
  BG=mkBG(G.lvl,W,H);
  const B=BIO[G.lvl.biome];G.amb=[];
  if(B.amb==='snow')for(let i=0;i<46;i++)G.amb.push({k:'snow',x:rnd(0,W),y:rnd(0,H),v:rnd(10,26),ph:rnd(0,9)});
  if(B.amb==='leaf')for(let i=0;i<9;i++)G.amb.push({k:'leaf',x:rnd(0,W),y:rnd(0,H),v:rnd(8,16),ph:rnd(0,9),c:pick(['#e8483f','#f2a03d','#ffd23f'])});
  if(G.lvl.night)for(let i=0;i<12;i++)G.amb.push({k:'fire',x:rnd(0,W),y:rnd(56,H),v:0,ph:rnd(0,9)});
  for(const a of G.actors){a.x=clamp(a.x,8,W-8);a.y=clamp(a.y,52,H-4);a.tx=null;a.goal=null}
}
function fit(){
  const vw=innerWidth,vh=innerHeight,land=vw>=vh;let w,h;
  if(land){h=180;w=clamp(Math.round(180*vw/vh),280,400)}else{w=180;h=clamp(Math.round(180*vh/vw),260,340)}
  let u=Math.min(vw/w,vh/h);const ui=Math.floor(u);if(ui>=2&&ui/u>.88)u=ui;
  U=u;stage.style.setProperty('--u',u+'px');stage.style.width=w*u+'px';stage.style.height=h*u+'px';
  if(w!==W||h!==H){W=w;H=h;C.width=W;C.height=H;NIGHT=mkCanvas(W,H);relayout()}
}
// "Roguelike": cada partida tem uma semente; cada fase sorteia bioma, hora do dia e mais esconderijos.
function startRun(){G.run={seed:1000+(Math.random()*9000|0),fase:0,stars:0,last:null}}
function nextLevel(){
  const R=G.run;R.fase++;const r=mulberry(R.seed*131+R.fase*977),ks=Object.keys(BIO);
  let b;do{b=ks[r()*ks.length|0]}while(b===R.last);R.last=b;
  return{seed:R.seed*100+R.fase,biome:b,night:R.fase>1&&r()<.28,n:Math.min(9,4+(R.fase>>1))};
}
function lvlName(){const Lv=G.lvl;return'FASE '+G.run.fase+' · '+BIO[Lv.biome].nome+(Lv.night?' · NOITE':'')}

/* --------------------------------------------------------------- atores */
const SPD=62;
function mkActor(ch,x,y){return{char:ch,x,y,tx:null,ty:null,goal:null,vis:true,t:0,moving:false,z:0,joy:false,cover:false,ph:Math.random()*9}}
function stepActor(a,dt,kx,ky){
  let vx=0,vy=0;
  if(kx||ky){a.tx=null;a.goal=null;const l=Math.hypot(kx,ky);vx=kx/l*SPD;vy=ky/l*SPD}
  else if(a.tx!=null){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(d<=SPD*dt+.5){a.x=a.tx;a.y=a.ty;a.tx=null;const g=a.goal;a.goal=null;if(g)g()}
    else{vx=dx/d*SPD;vy=dy/d*SPD}}
  a.x=clamp(a.x+vx*dt,8,W-8);a.y=clamp(a.y+vy*dt,52,H-4);
  a.moving=!!(vx||vy);if(a.moving)a.t+=dt;else a.t=0;
}
function walkTo(a,x,y,goal){a.tx=clamp(x,8,W-8);a.ty=clamp(y,52,H-4);a.goal=goal||null}
function after(s,fn){G.timers.push({t:s,fn,gen:G.gen})}
function tween(d,fn,done){G.tweens.push({t:0,d,fn,done,gen:G.gen})}
function say(txt,a,dur){L.on=true;L.a=a;L.t=dur||1e9;const e=$('say');e.textContent=txt;e.hidden=false;posSay()}
function hush(){L.on=false;$('say').hidden=true}
function posSay(){if(!L.on)return;const a=L.a,e=$('say');e.style.left=a.x*U+'px';e.style.top=(a.y-25-(a.z||0))*U+'px'}
function toast(txt,dur=2.4){const e=$('toast');e.textContent=txt;e.hidden=false;G.toastT=dur}

/* ---------------------------------------------------------------- telas */
const SCR=['menu','pick','cover','count','result'];
let SEL=null;
function curScreen(){for(const s of SCR)if(!$(s).hidden)return $(s);return null}
function focusables(){const s=curScreen();return s?[...s.querySelectorAll('button:not(:disabled)')]:[]}
function setSel(el){if(SEL)SEL.classList.remove('sel');SEL=el||null;if(SEL)SEL.classList.add('sel')}
function nav(d){const f=focusables();if(!f.length)return;let i=f.indexOf(SEL);i=i<0?0:(i+d+f.length)%f.length;setSel(f[i]);sfx.step()}
function activate(){
  const s=curScreen();if(!s)return;
  if(s.id==='count'){skipCount();return}
  const f=focusables();if(f.length)(f.includes(SEL)?SEL:f[0]).click();
}
function show(name){
  for(const s of SCR)$(s).hidden=s!==name;
  $('hud').hidden=!['hiding','hidden','seeking','found'].includes(G.state);
  setSel(null);if(G.input!=='ptr'){const f=focusables();if(f.length)setSel(f[0])}
}
function banner(ch,txt){$('bIcon').src=SPR[ch].url;$('bTxt').textContent=txt}
function optLabels(){$('oHint').textContent='DICAS: '+(S.hints?'SIM':'NÃO');
  $('oSnd').textContent='SOM: '+(S.sound?'SIM':'NÃO');$('bSnd').textContent=S.sound?'SOM':'MUDO'}
function reset(){G.gen++;G.timers=[];G.tweens=[];G.parts=[];G.busy=false;G.hid=-1;G.tries=0;G.cnt=null;G.hover=-1;G.pending=null;hush();
  try{speechSynthesis.cancel()}catch{/* recurso opcional indisponível */}}

function toMenu(){
  reset();G.state='menu';G.run=null;
  loadLevel({seed:Math.random()*1e6|0,biome:pick(Object.keys(BIO)),night:false,n:6});
  G.actors=ANIMALS.map((c,i)=>{const a=mkActor(c,W*(.2+.2*i),H*.6+rnd(-10,20));a.wander=rnd(.3,2);return a});
  G.hider=G.seeker=null;optLabels();show('menu');
}
function showPick(){
  G.state='pick';
  $('pickT').textContent=G.mode==='2p'?'JOGADOR '+(G.pickIdx+1)+': ESCOLHA SEU BICHO':'ESCOLHA SEU BICHO';
  const row=$('pickRow');row.textContent='';
  ANIMALS.forEach(c=>{const b=document.createElement('button');b.type='button';b.className='card';b.setAttribute('aria-label',SPR[c].nome);
    const im=document.createElement('img');im.src=SPR[c].url;im.alt='';b.appendChild(im);
    if(G.mode==='2p'&&G.pickIdx===1&&c===G.p[0])b.disabled=true;
    b.addEventListener('click',()=>{wake();sfx.sel();picked(c)});row.appendChild(b)});
  show('pick');
}
function picked(c){
  if(G.mode==='2p'){if(G.pickIdx===0){G.p[0]=c;G.pickIdx=1;showPick();return}G.p[1]=c}
  else G.p=[c,'robo'];
  G.turn=0;startRun();newRound();
}
function showCover(lines,btn,fn){
  const body=$('cvBody');body.textContent='';
  lines.forEach(l=>{const d=document.createElement('div');d.className=l.img?'line':'line head';
    if(l.img){const im=document.createElement('img');im.src=l.img;im.alt='';d.appendChild(im)}
    const sp=document.createElement('span');sp.textContent=l.txt;d.appendChild(sp);body.appendChild(d)});
  $('cvBtn').textContent=btn;G.coverFn=fn;show('cover');
}

/* -------------------------------------------------------------- rodadas */
const isCpu=ch=>ch==='robo';
function newRound(){
  reset();loadLevel(nextLevel());
  const hc=G.p[G.turn%2],sc=G.p[(G.turn+1)%2];
  G.hider=mkActor(hc,W/2,H-22);G.seeker=mkActor(sc,W/2,H-14);G.hider.vis=G.seeker.vis=false;
  G.actors=[G.hider,G.seeker];
  if(isCpu(hc)){G.hid=Math.random()*G.spots.length|0;startCount()}
  else if(isCpu(sc)){beginHiding();toast(lvlName())}
  else{G.state='cover';showCover([{txt:lvlName()},{img:SPR[sc].coverUrl,txt:'FECHA OS OLHOS!'},{img:SPR[hc].url,txt:'VAI SE ESCONDER!'}],'COMEÇAR',beginHiding)}
}
function beginHiding(){
  G.state='hiding';G.hider.vis=true;banner(G.hider.char,'ESCONDA-SE!');show(null);
  if(isCpu(G.seeker.char)){const r=G.seeker;r.vis=true;r.cover=true;r.x=W/2;r.y=60;G.cnt={n:0,t:.5}}
}
function hideAt(s){
  if(G.busy)return;G.busy=true;const a=G.hider,x0=a.x,y0=a.y;sfx.hide();
  tween(.28,p=>{a.x=x0+(s.x-x0)*p;a.y=y0+(s.y-1-y0)*p;a.z=Math.sin(p*Math.PI)*6},()=>{
    a.vis=false;a.z=0;s.shake=.35;G.hid=s.i;G.state='hidden';G.cnt=null;
    after(.9,()=>{G.busy=false;
      if(isCpu(G.seeker.char)){const r=G.seeker;r.cover=false;say('LÁ VOU EU!',r,1.2);sfx.go();speak('Lá vou eu!');
        G.state='seeking';banner(r.char,'PROCURANDO...');after(1.3,cpuSeek)}
      else{G.state='cover';showCover([{img:SPR[G.seeker.char].url,txt:'PRONTO! CHAMA QUEM VAI PROCURAR'}],'CHEGUEI!',startCount)}
    })});
}
function startCount(){
  G.state='count';const el=$('num');el.className='shadow';$('cntL').textContent=lvlName();show('count');
  const gen=G.gen;let n=0;
  const tick=()=>{if(gen!==G.gen||G.state!=='count')return;n++;
    if(n<=10){el.textContent=n;sfx.count(n);speak(NUM[n-1]);after(.85,tick)}
    else{el.className='shadow go';el.textContent='LÁ VOU EU!';sfx.go();speak('Lá vou eu!');after(1.1,beginSeeking)}};
  tick();
}
function beginSeeking(){
  if(G.state==='seeking')return;
  G.state='seeking';G.busy=false;G.hintT=0;const a=G.seeker;a.vis=true;a.cover=false;a.x=W/2;a.y=H-14;
  banner(a.char,'PROCURE!');show(null);
}
function check(s,cb){
  if(G.busy)return;G.busy=true;s.shake=.5;sfx.shake();
  after(.55,()=>{
    if(s.checked){G.busy=false;if(cb)cb();return}
    G.tries++;
    if(s.i===G.hid){found(s);return}
    s.checked=true;sfx.empty();
    G.parts.push({kind:pick(BIO[G.lvl.biome].crit),x:s.x,y:s.y-s.h*.6,t:0,dir:Math.random()<.5?-1:1});
    if(isCpu(G.seeker.char))say('?',G.seeker,.7);
    G.hintT=Math.min(G.hintT,6);
    after(.35,()=>{G.busy=false;if(cb)cb()});
  });
}
function found(s){
  G.state='found';const h=G.hider,k=G.seeker;h.vis=true;h.x=s.x;h.y=s.y-1;
  const dir=s.x<W/2?1:-1,x1=clamp(s.x+dir*24,10,W-10),y1=s.y+6,x0=h.x,y0=h.y;
  sfx.found();speak(isCpu(k.char)?'Achei você!':'Achou!');say(isCpu(k.char)?'ACHEI!':'ACHOU!',k,2.2);
  tween(.4,p=>{h.x=x0+(x1-x0)*p;h.y=y0+(y1-y0)*p;h.z=Math.sin(p*Math.PI)*10},()=>{h.z=0;h.joy=k.joy=true});
  const cols=['#ffd23f','#ff5a5a','#5ff0ff','#f7a8b8','#ffffff','#9be07a'];
  for(let i=0;i<70;i++)G.parts.push({kind:'conf',x:rnd(0,W),y:rnd(-40,0),vx:rnd(-12,12),vy:rnd(40,90),c:pick(cols),t:0});
  after(2.4,showResult);
}
function showResult(){
  hush();const cpuFound=isCpu(G.seeker.char);
  $('resT').textContent=cpuFound?'O ROBÔ ACHOU!':'ACHOU!';
  const st=$('stars');st.textContent='';const n=G.tries<=2?3:G.tries<=4?2:1;
  if(!cpuFound){G.run.stars+=n;for(let i=0;i<3;i++){const im=document.createElement('img');im.src=MISC.star;im.alt='';if(i>=n)im.className='off';st.appendChild(im)}}
  $('resS').textContent='FASE '+G.run.fase+' · TENTATIVAS: '+G.tries+' · ESTRELAS: '+G.run.stars;
  show('result');$('hud').hidden=true;
}
function cpuSeek(){
  const others=shuffle(G.spots.filter(s=>s.i!==G.hid)),wrong=Math.min(others.length,1+(Math.random()*3|0));
  const order=others.slice(0,wrong).concat(G.spots[G.hid]);let i=0;
  const next=()=>{if(G.state!=='seeking')return;const s=order[i++];if(!s)return;walkTo(G.seeker,s.x,s.y+5,()=>check(s,()=>after(.4,next)))};
  next();
}

/* --------------------------------------------------------------- entrada */
function human(){
  if(G.busy)return null;
  if(G.state==='hiding')return G.hider;
  if(G.state==='seeking'&&!isCpu(G.seeker.char))return G.seeker;
  return null;
}
function spotAt(x,y){
  let best=null;
  for(const s of G.spots)if(x>=s.x-s.w/2-4&&x<=s.x+s.w/2+4&&y>=s.y-s.h-4&&y<=s.y+5&&(!best||s.y>best.y))best=s;
  return best;
}
function spotNear(a){
  let best=null,bd=1e9;
  for(const s of G.spots){const dx=Math.max(0,Math.abs(a.x-s.x)-s.w/2),dy=a.y-(s.y+5),d=Math.hypot(dx,dy*1.2);if(d<16&&d<bd){bd=d;best=s}}
  return best;
}
function act(a,s){
  if(!a||!s)return;
  const fn=G.state==='hiding'?()=>hideAt(s):()=>check(s);
  walkTo(a,s.x,s.y+5,fn);
}
function world(e){const r=C.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}}
C.addEventListener('pointerdown',e=>{
  wake();G.input='ptr';setSel(null);const a=human(),p=world(e);
  if(!a){if(G.busy&&G.state==='seeking'&&!isCpu(G.seeker.char))G.pending=p;return}
  e.preventDefault();goPoint(a,p);
});
function goPoint(a,p){const s=spotAt(p.x,p.y);if(s)act(a,s);else walkTo(a,p.x,p.y)}
C.addEventListener('pointermove',e=>{if(e.pointerType==='touch'){G.hover=-1;return}const p=world(e),s=spotAt(p.x,p.y);G.hover=s?s.i:-1});
C.addEventListener('pointerleave',()=>{G.hover=-1});
$('ui').addEventListener('pointerdown',()=>{G.input='ptr';setSel(null)},true);
const KD={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  wake();G.input='key';const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(KD[k]){e.preventDefault();if(human())keys[k]=true;else if(!e.repeat)nav(KD[k][0]+KD[k][1]>0?1:-1);return}
  if(k==='Escape'){toMenu();return}
  if(k===' '||k==='Enter'){
    e.preventDefault();if(e.repeat)return;
    const a=human();
    if(a){const s=spotNear(a);if(s)act(a,s)}else activate();
    return;
  }
  if(G.state==='pick'&&'1234'.includes(k)){const b=$('pickRow').children[+k-1];if(b&&!b.disabled)b.click()}
});
addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;delete keys[k]});
addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
function skipCount(){if(G.state!=='count')return;G.gen++;G.timers=[];try{speechSynthesis.cancel()}catch{/* recurso opcional indisponível */}beginSeeking()}
const click=(id,fn)=>$(id).addEventListener('click',()=>{wake();sfx.sel();fn()});
click('b2p',()=>{G.mode='2p';G.pickIdx=0;showPick()});
click('bCpu',()=>{G.mode='cpu';G.pickIdx=0;showPick()});
click('oHint',()=>{S.hints=!S.hints;saveS();optLabels()});
click('oSnd',()=>{S.sound=!S.sound;saveS();optLabels();sfx.sel()});
click('bSnd',()=>{S.sound=!S.sound;saveS();optLabels();sfx.sel()});
click('bHome',toMenu);
click('bMenu',toMenu);
click('bNext',()=>{G.turn++;newRound()});
click('cvBtn',()=>{const f=G.coverFn;G.coverFn=null;if(f)f()});
$('count').addEventListener('click',()=>{wake();skipCount()});
addEventListener('resize',fit);

/* ---- controle (Gamepad API). O 8BitDo M30 não tem analógico: conforme o modo em que é ligado,
   o direcional chega como botões 12-15 (mapeamento "standard", modo X-input/Switch), como eixos 0/1
   ou como um eixo "hat" único (D-input). Lemos as três formas. Qualquer botão de ação serve. */
const PAD={seen:false,rest:{},hat:{},pAct:false,pMenu:false,pDir:0,rep:0,x:0,y:0,n:0};
const HX=[0,1,1,1,0,-1,-1,-1],HY=[-1,-1,0,1,1,1,0,-1];
function readPads(){
  let x=0,y=0,act=false,menu=false,n=0,list;
  try{list=navigator.getGamepads?navigator.getGamepads():[]}catch{return null}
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
function pollPad(dt){
  const p=readPads();PAD.x=PAD.y=0;
  if(!p||!p.n){PAD.n=0;PAD.pAct=PAD.pMenu=false;return}
  if(!PAD.n){toast('CONTROLE CONECTADO');$('padL').hidden=false}
  PAD.n=p.n;
  const actDown=p.act&&!PAD.pAct,menuDown=p.menu&&!PAD.pMenu;PAD.pAct=p.act;PAD.pMenu=p.menu;
  if(p.x||p.y||p.act||p.menu){G.input='pad';wake()}
  if(menuDown&&G.state!=='menu'){toMenu();return}
  const a=human();
  if(a){PAD.x=p.x;PAD.y=p.y;PAD.pDir=0;if(actDown){const s=spotNear(a);if(s)act(a,s)}return}
  const dir=p.x>0||p.y>0?1:p.x<0||p.y<0?-1:0;
  if(dir&&dir!==PAD.pDir){nav(dir);PAD.rep=.35}
  else if(dir){PAD.rep-=dt;if(PAD.rep<=0){nav(dir);PAD.rep=.22}}
  PAD.pDir=dir;
  if(actDown)activate();
}
addEventListener('gamepadconnected',()=>{});   // alguns navegadores só expõem o controle depois de haver um ouvinte

/* ------------------------------------------------------------- atualizar */
function update(dt){
  G.time+=dt;
  pollPad(dt);
  for(let i=G.timers.length-1;i>=0;i--){const t=G.timers[i];t.t-=dt;if(t.t<=0){G.timers.splice(i,1);if(t.gen===G.gen)t.fn()}}
  for(let i=G.tweens.length-1;i>=0;i--){const t=G.tweens[i];if(t.gen!==G.gen){G.tweens.splice(i,1);continue}
    t.t+=dt;const p=Math.min(1,t.t/t.d);t.fn(p);if(p>=1){G.tweens.splice(i,1);if(t.done)t.done()}}
  const h=human();
  if(h&&G.pending){const p=G.pending;G.pending=null;goPoint(h,p)}
  let kx=PAD.x,ky=PAD.y;for(const k in keys){kx+=KD[k][0];ky+=KD[k][1]}
  if(!h)for(const k in keys)delete keys[k];
  for(const a of G.actors){
    if(G.state==='menu'||G.state==='pick'){a.wander-=dt;if(a.wander<=0){a.wander=rnd(1.5,4);walkTo(a,rnd(16,W-16),rnd(60,H-10))}}
    stepActor(a,dt,a===h?kx:0,a===h?ky:0);
    if(a.joy)a.z=Math.abs(Math.sin(G.time*9+a.ph))*5;
  }
  G.keyHot=-1;
  if(h){const s=spotNear(h);if(s)G.keyHot=s.i;
    if(h.moving){G.stepT-=dt;if(G.stepT<=0){G.stepT=.24;sfx.step()}}}
  for(const s of G.spots){if(s.shake>0)s.shake-=dt;if(s.hint>0)s.hint-=dt}
  if(G.state==='hiding'&&G.cnt){const c=G.cnt;c.t-=dt;
    if(c.t<=0){if(c.n<10){c.n++;c.t=1;say(String(c.n),G.seeker);sfx.count(c.n);speak(NUM[c.n-1])}else{c.t=1e9;say('...',G.seeker)}}}
  if(G.state==='seeking'&&S.hints&&!isCpu(G.seeker.char)&&G.hid>=0){
    G.hintT+=dt;if(G.hintT>13){G.hintT=6;G.spots[G.hid].hint=1.4;sfx.hint()}}
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.t+=dt;
    if(p.kind==='conf'){p.x+=p.vx*dt+Math.sin(p.t*6+p.vy)*.3;p.y+=p.vy*dt;if(p.y>H+4)G.parts.splice(i,1)}
    else if(p.t>2.2)G.parts.splice(i,1)}
  for(const p of G.amb){if(p.k==='fire')continue;p.y+=p.v*dt;p.x+=Math.sin(G.time*1.3+p.ph)*8*dt;if(p.y>H+2){p.y=-2;p.x=rnd(0,W)}}
  if(L.on){L.t-=dt;if(L.t<=0)hush();else posSay()}
  if(G.toastT>0){G.toastT-=dt;if(G.toastT<=0)$('toast').hidden=true}
}

/* --------------------------------------------------------------- desenhar */
function shadow(x,y,rx,ry){fe(X,x,y,rx,ry,SHADOW)}
function drawActor(a){
  const s=SPR[a.char];let img=s.f[0],bob=0;
  if(a.cover)img=s.cover;
  else if(a.moving){const k=(a.t*9|0)%4;img=s.f[[0,1,0,2][k]];bob=k%2}
  else if(((G.time+a.ph)%3.2)<.13)img=s.blink;
  shadow(a.x,a.y,6,2);
  X.drawImage(img,Math.round(a.x-8),Math.round(a.y-20-(a.z||0)-bob));
}
function drawSpot(s){
  const ox=s.shake>0||s.hint>0?(Math.sin(G.time*42)>0?1:-1):0;
  shadow(s.x,s.y,s.w/2-1,3);
  if(s.hint>0&&G.hider){const k=Math.sin(Math.min(1,s.hint/1.4)*Math.PI),side=s.x<W/2?1:-1;   // o bichinho espia pelo lado
    const hx=Math.round(s.x+side*(s.w/2-9+k*9)-8),hy=Math.round(s.y-21);
    X.drawImage(SPR[G.hider.char].f[0],0,0,16,13,hx,hy,16,13);
    if(k>.5)X.drawImage(MISC.note,hx+(side>0?14:-7),hy-9)}
  X.drawImage(s.checked?s.d:s.c,Math.round(s.x-s.w/2)+ox,Math.round(s.y-s.h+1));
  if(s.checked)X.drawImage(MISC.x,Math.round(s.x-3),Math.round(s.y-s.h-8));
}
function drawPart(p){
  if(p.kind==='conf'){X.fillStyle=p.c;X.fillRect(Math.round(p.x),Math.round(p.y),2,2);return}
  const f=(p.t*10|0)%2;let x=p.x,y=p.y;
  if(p.kind==='bird'||p.kind==='gull'){x+=p.dir*p.t*46;y-=p.t*34+Math.sin(p.t*12)*2}
  else if(p.kind==='fly'){x+=p.dir*p.t*14+Math.sin(p.t*9)*6;y-=p.t*22}
  else{const hop=p.t%.5;x+=p.dir*p.t*38;y+=10+Math.min(18,p.t*30)-Math.sin(hop/.5*Math.PI)*8}
  X.drawImage(MISC[p.kind][f],Math.round(x-4),Math.round(y-3));
}
function drawNight(){
  const n=NIGHT.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,W,H);
  n.fillStyle='rgba(12,16,56,.62)';n.fillRect(0,0,W,H);n.globalCompositeOperation='destination-out';
  const light=(x,y,R)=>{fe(n,x,y,R,R*.8|0,'rgba(0,0,0,.3)');fe(n,x,y,R*.76|0,R*.6|0,'rgba(0,0,0,.45)');fe(n,x,y,R*.52|0,R*.4|0,'rgba(0,0,0,1)')};
  for(const a of G.actors)if(a.vis)light(a.x,a.y-9-(a.z||0),a.cover?16:40);
  for(const s of G.spots)if(s.hint>0)light(s.x,s.y-10,24);
  X.drawImage(NIGHT,0,0);
}
function draw(){
  if(!BG)return;
  X.drawImage(BG,0,0);
  const list=[];
  for(const s of G.spots)list.push([s.y,0,s]);
  for(const a of G.actors)if(a.vis)list.push([a.y,1,a]);
  list.sort((p,q)=>p[0]-q[0]);
  for(const e of list)e[1]?drawActor(e[2]):drawSpot(e[2]);
  if(G.lvl.night)drawNight();
  for(const p of G.amb){
    if(p.k==='snow'){X.fillStyle='#ffffff';X.fillRect(p.x|0,p.y|0,p.v>20?2:1,p.v>20?2:1)}
    else if(p.k==='leaf'){X.fillStyle=p.c;X.fillRect(p.x|0,p.y|0,2,1);X.fillRect((p.x|0)+((G.time*4+p.ph|0)%2),(p.y|0)+1,1,1)}
    else if(Math.sin(G.time*2+p.ph)>.2){X.fillStyle='#fff7a0';X.fillRect(p.x+Math.sin(G.time*.7+p.ph)*6|0,p.y+Math.cos(G.time*.5+p.ph)*4|0,1,1)}}
  if(human()){const i=G.keyHot>=0?G.keyHot:G.hover;const s=G.spots[i];
    if(s)X.drawImage(MISC.arrow,Math.round(s.x-4),Math.round(s.y-s.h-(s.checked?16:9)+Math.sin(G.time*7)*1.5))}
  for(const p of G.parts)drawPart(p);
}
let last=0;
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;update(dt);draw();requestAnimationFrame(frame)}

/* ------------------------------------------------------------------ boot */
buildChars();buildMisc();fit();toMenu();requestAnimationFrame(frame);
window.PE={G,S,T,BIO,obj,loadLevel,PAD};
