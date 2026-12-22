import {$,rnd} from './util.js';
import {buildChars} from './sprites/chars.js';
import {T,obj} from './sprites/spots.js';
import {buildMisc} from './sprites/misc.js';
import {BIO} from './biomes.js';
import {S,sfx,speakNum,falando,FOLGA} from './audio.js';
import {buildFruits} from './sprites/fruits.js';
import {buildIcons} from './sprites/icons.js';
import {stepAprender,giveHint} from './aprender.js';
import {G,L,VIEW,keys,KD,isCpu,follow,say,hush,posSay} from './state.js';
import {stepActor,walkTo,stepTransition} from './actors.js';
import {loadLevel,human,nearThing,goPoint,newRound,toMenu} from './rounds.js';
import {fit,draw} from './render.js';
import {PAD,pollPad,holdStep} from './input.js';
import {stepSurprises,plantSurprise} from './scenes.js';
import {stepAlbum} from './album.js';
import {ligarOffline} from './offline.js';
import {stepMissao,pausado,iniciarMissao} from './narrador.js';
import {alvo} from './missions.js';
import {stepPlat,abrirPlataforma} from './platview.js';
import {stepHop} from './hop.js';
import {stepOcioso} from './simbolos.js';
import {stepRobo} from './robo-cena.js';
import {disparar,resumo} from './graca-cena.js';
import {stepDisfarce,disfarcar,psiu} from './disfarce-cena.js';
import {stepTurma,quemEsta,daVez,pularAbertura,apontar} from './turma-cena.js';
import {stepModo} from './modos.js';
import {stepRitmo} from './ritmo-cena.js';
import {stepChefao} from './chefao-cena.js';
import {irAoChefao} from './rounds.js';

/* ------------------------------------------------------------- atualizar */
const wrap=(v,from,size)=>from+((v-from)%size+size)%size;
function update(dt){
  G.time+=dt;
  pollPad(dt);
  for(let i=G.timers.length-1;i>=0;i--){const t=G.timers[i];if(!t)continue;t.t-=dt;if(t.t<=0){G.timers.splice(i,1);if(t.gen===G.gen)t.fn()}}
  for(let i=G.tweens.length-1;i>=0;i--){const t=G.tweens[i];if(t.gen!==G.gen){G.tweens.splice(i,1);continue}
    t.t+=dt;const p=Math.min(1,t.t/t.d);t.fn(p);if(p>=1){G.tweens.splice(i,1);if(t.done)t.done()}}
  if(stepPlat(dt))return;                   // na fase de plataforma, o mapa, o timer e a contagem esperam
  if(stepChefao(dt,PAD.x))return;           // o chefão tem cenário e câmera próprios
  stepModo(dt);
  stepTransition(dt);stepHop(dt);stepRobo(dt);
  stepSurprises(dt);stepAlbum(dt);
  const h=human();stepOcioso(dt);
  if(h&&G.pending){const p=G.pending;G.pending=null;if(p.area===h.area)goPoint(h,p)}
  const holding=holdStep(h,dt);
  let kx=PAD.x,ky=PAD.y;for(const k in keys){kx+=KD[k][0];ky+=KD[k][1]}
  if(!h)for(const k in keys)delete keys[k];
  for(const a of G.actors){
    if((G.trans&&a===G.trans.a)||a.amigo)continue;           // a turma é movida pelo stepTurma
    if(G.state==='menu'||G.state==='pick'){a.wander-=dt;if(a.wander<=0){const s=G.world.start;a.wander=rnd(1.5,4);walkTo(a,s.x+rnd(-70,70),s.y+rnd(-40,40))}}
    const mine=a===h;
    stepActor(a,dt,mine?kx:0,mine?ky:0,mine&&!a.disf&&!!(holding||kx||ky));   // disfarçada não entra em casa
    if(a.joy)a.z=Math.abs(Math.sin(G.time*9+a.ph))*5;
  }
  stepDisfarce(dt);
  stepTurma(dt);
  stepRitmo(dt,PAD.pAct);
  const me=human();
  G.keyHot=me?nearThing(me):null;
  if(me&&me.moving){G.stepT-=dt;if(G.stepT<=0){G.stepT=.24;sfx.step()}}
  for(const s of G.spots){if(s.shake>0)s.shake-=dt;if(s.hint>0)s.hint-=dt}
  if(G.arrowT>0)G.arrowT-=dt;
  if(G.state==='hiding'&&G.cnt&&!G.sur.cena){const c=G.cnt;c.t-=dt;    // a contagem espera a surpresa
    if(c.t<=0&&(c.t<=-FOLGA||!falando())){if(c.n<10){c.n++;c.t=1;say(String(c.n),G.seeker);sfx.count(c.n);speakNum(c.n)}else{c.t=1e9;say('...',G.seeker)}}}
  if(G.state==='seeking'&&!G.sur.cena&&!pausado()&&S.hints&&!isCpu(G.seeker.char)&&G.hid>=0){
    G.hintT+=dt;if(G.hintT>G.dicaEm){G.hintT=G.dicaEm-7;giveHint()}}   // a primeira pista vem conforme o ritmo; as outras, a cada 7 s
  stepAprender(dt);
  stepMissao(dt);
  follow(dt);
  for(let i=G.parts.length-1;i>=0;i--){const p=G.parts[i];p.t+=dt;
    if(p.kind==='conf'){p.x+=p.vx*dt+Math.sin(p.t*6+p.vy)*.3;p.y+=p.vy*dt;if(p.y>G.cam.y+VIEW.H+4)G.parts.splice(i,1)}
    else if(p.t>2.2)G.parts.splice(i,1)}
  // o ambiente dá a volta na tela, acompanhando a câmera
  if(G.view===0)for(const p of G.amb){
    if(p.k!=='fire'){p.y+=p.v*dt;p.x+=Math.sin(G.time*1.3+p.ph)*8*dt}
    p.x=wrap(p.x,G.cam.x,VIEW.W);p.y=wrap(p.y,G.cam.y-2,VIEW.H+4)}
  if(L.on){L.t-=dt;if(L.t<=0)hush();else posSay()}
  if(G.toastT>0){G.toastT-=dt;if(G.toastT<=0)$('toast').hidden=true}
}

let last=0;
// G.turbo acelera o relógio do jogo (usado pelos testes)
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;for(let i=0;i<G.turbo;i++)update(dt);draw();requestAnimationFrame(frame)}

/* ------------------------------------------------------------------ boot */
buildChars();buildMisc();buildFruits();buildIcons();fit();toMenu();requestAnimationFrame(frame);ligarOffline();
window.PE={G,S,T,BIO,obj,loadLevel,PAD,VIEW,newRound,toMenu};
window.PE.plantSurprise=plantSurprise;
window.PE.missao=iniciarMissao;                                      // começa uma missão específica
window.PE.alvo=()=>{const m=G.modo?.mis||G.mis.m;return m?alvo(m,G.seeker):null};   // o próximo passo dela ou do modo labirinto
window.PE.abrirPlataforma=abrirPlataforma;
window.PE.graca=disparar;window.PE.gracas=resumo;                    // graça de um tipo e as que estão em cena
window.PE.disfarcar=disfarcar;window.PE.psiu=psiu;
window.PE.chefao=irAoChefao;
window.PE.turma={quemEsta,daVez,pular:pularAbertura,apontar};
