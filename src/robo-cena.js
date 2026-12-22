/* O robô trapalhão em cena: segue o roteiro de robo.js, faz as trapalhadas, o suspense e os finais. */
import {$,OL,clamp} from './util.js';
import {sfx,tone,speak,falando,wake} from './audio.js';
import {X,G,VIEW,isCpu,after,tween} from './state.js';
import {walkTo,enter} from './actors.js';
import {pathTo,bounds} from './world.js';
import {BIO} from './biomes.js';
import {MISC} from './sprites/misc.js';
import {POSES,PROPS,icone} from './sprites/robot.js';
import {popOut,confetti,showResult} from './rounds.js';
import {roteiro,desvio,GAGS,V_ANDA,V_CORRE,CORRE_D,CORTE,ESPIAR,MIN_ERROS,MIN_PASSADAS,MAX_RISADAS} from './robo.js';
import {FALA_RISO,FALA_QUASE,FALA_PORTA,FALA_PEDRA,FALA_ATCHIM,FALA_SONO,FALA_BATERIA,FALA_DESISTO,FALA_GANHOU,FALA_ACHEI,FALA_ABRACO} from './robo-falas.js';

// falas fixas: serão pré-gravadas em áudio

const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const NOTAS=[110,117,110,139,104,117,147,131];
const cache=new Map();
function tela(chave,fazer){let c=cache.get(chave);if(!c){c=fazer().canvas();cache.set(chave,c)}return c}
const fala=t=>speak(t,true);
const comenta=t=>{if(!falando())fala(t)};

// disf: a busca da criança disfarçada (disfarce-cena.js), com roteiro, passadas, finais e relógio próprios
export function iniciarBusca(disf){
  if(G.state!=='seeking')return;
  const seed=G.roboSeed??(Math.random()*4294967296>>>0),a=G.seeker;
  const plano=disf?disf.plano:roteiro({world:G.world,hid:G.hid,seed,acha:G.roboForca,de:{area:a.area,x:a.x,y:a.y}});
  G.robo={gen:G.gen,plano,i:0,tk:0,t:0,erros:0,passadas:0,risos:0,desviando:false,desvioId:null,viu:false,final:null,fimT:0,feitas:[],
    balao:null,prop:null,olhos:null,riso:null,foco:null,poeira:0,disf:disf||null,fila:[]};
  proxima();
}

/* ---- uma cena: tudo que ela agenda morre quando outra começa (ou quando o jogo volta ao menu) */
function cena(){
  const R=G.robo,r=G.seeker,tk=++R.tk,vivo=()=>G.robo===R&&R.gen===G.gen&&R.tk===tk;
  const c={R,r,vivo,
    esp:(s,fn)=>(R.disf?(d,f)=>R.disf.agenda(d,null,f):after)(s,()=>{if(vivo())fn()}),
    anim:(s,fn,fim)=>(R.disf?R.disf.agenda:tween)(s,p=>{if(vivo())fn(p,p*s)},()=>{if(vivo()&&fim)fim()}),
    anda(x,y,fim,v){
      r.pose=null;
      r.speed=v||(Math.hypot(x-r.x,y-r.y)>CORRE_D?V_CORRE:V_ANDA);
      walkTo(r,x,y,()=>{if(vivo())fim()});
    },
    // até um ponto de qualquer área, porta por porta
    ir(area,x,y,fim,v){
      const door=pathTo(G.world,r.area,area)[0];
      if(!door){c.anda(x,y,fim,v);return}
      c.anda(door.x,door.y,()=>c.porta(door,()=>c.ir(area,x,y,fim,v)),v);
    },
    porta(door,fim){
      if(G.trans){c.esp(.1,()=>c.porta(door,fim));return}
      R.foco=null;if(!R.disf)G.focus=r;enter(r,door,()=>{if(vivo())fim()});   // disfarçada, a câmera fica nela
    }
  };
  return c;
}
function limpar(){
  const R=G.robo,r=G.seeker;
  r.pose=null;r.z=0;r.tx=r.goal=null;r.moving=false;
  R.balao=R.prop=R.olhos=R.foco=null;G.focus=R.disf?G.hider:r;
}
const balao=(ic,s=1.6)=>{G.robo.balao={ic,t:s}};

/* ---- batidas */
function proxima(){
  const R=G.robo;if(G.state!=='seeking')return;
  const b=R.plano.batidas[R.i];
  limpar();R.viu=false;
  if(b.tipo==='achar'||b.tipo==='desistir'){if(R.disf)R.disf.fim();else finalizar(b.tipo);return}
  const c=cena(),segue=()=>{if(b.tipo==='gag')R.feitas.push(b.gag);R.i++;proxima()};
  if(b.tipo==='andar'){const s=G.spots[b.id];if(s.checked)segue();else c.ir(s.area,s.x,s.y+5,segue)}
  else if(b.tipo==='checar')checar(c,G.spots[b.id],segue);
  else if(b.tipo==='passar')(R.disf?R.disf.passar:passar)(c,G.spots[b.id],segue);
  else if(b.id!==undefined){const s=G.spots[b.id];re(c,s,segue)}
  else TRAPALHADAS[b.gag](c,segue);
}
// palpite errado: sai um bichinho e o esconderijo ganha a marca
function checar(c,s,fim){
  if(s.checked){fim();return}
  c.ir(s.area,s.x,s.y+5,()=>{
    c.r.pose='espiaE';
    c.esp(.45,()=>{
      s.shake=.5;sfx.shake();c.r.pose='espiaD';
      c.esp(.55,()=>{
        s.checked=true;G.tries++;c.R.erros++;sfx.empty();
        const crit=BIO[G.lvl.biome].crit;
        G.parts.push({kind:crit[Math.random()*crit.length|0],area:s.area,x:s.x,y:s.y-s.h*.6,t:0,dir:Math.random()<.5?-1:1});
        c.r.pose=null;balao('duvida',.8);c.esp(.9,fim);
      });
    });
  });
}
function musica(c,estado,n=0){
  if(!estado.toca)return;
  tone(NOTAS[n%NOTAS.length],.09,'triangle',.14);
  if(n%4===3)tone(NOTAS[n%NOTAS.length]*4,.04,'square',.02,.12);
  c.esp(n<8?.48:.3,()=>musica(c,estado,n+1));
}
// suspense: passa em frente ao esconderijo certo, quase toca e se distrai
function passar(c,s,fim){
  const{r,R}=c,b=bounds(G.world.areas[s.area]),lado=s.x<(b.x0+b.x1)/2?1:-1,estado={toca:false};
  const tremer=()=>{if(!estado.toca)return;if(!calmo())s.shake=.16;c.esp(1.1,tremer)};
  const chegar=()=>c.anda(s.x+lado*30,s.y+16,()=>{
    R.foco={area:s.area,spot:s};G.focus={area:s.area,x:(r.x+s.x)/2,y:(r.y+s.y)/2};
    R.olhos=s.i;estado.toca=true;musica(c,estado);tremer();
    c.anda(s.x+lado*6,s.y+16,()=>{
      if(!R.viu){R.viu=true;R.passadas++}
      r.pose='olhaE';
      c.esp(.6,()=>{r.pose='olhaD';
        c.esp(.6,()=>c.anda(s.x+lado*(s.w/2+5),s.y+6,()=>{
          r.pose=lado>0?'espiaE':'espiaD';balao('duvida',1);
          c.esp(1.3,()=>{                            // quase!
            estado.toca=false;r.pose=lado>0?'olhaD':'olhaE';balao(R.passadas%2?'borboleta':'nota',1);
            tone(880,.08,'triangle',.1);tone(1320,.14,'triangle',.1,.1);comenta(FALA_QUASE);
            c.esp(.9,()=>{R.olhos=null;c.anda(s.x+lado*52,s.y+18,fim)});
          });
        },V_ANDA*.8));
      });
    },V_ANDA*.8);
  });
  if(r.area===s.area){chegar();return}
  // de fora da casa (ou do outro cômodo), espia pela porta antes de entrar
  const portas=pathTo(G.world,r.area,s.area),door=portas[portas.length-1];
  c.ir(portas.length>1?portas[portas.length-2].to:r.area,door.x,door.y+6,()=>{
    r.pose='espiaD';balao('duvida',ESPIAR);comenta(FALA_PORTA);sfx.step();
    c.esp(ESPIAR/2,()=>{r.pose='espiaE';c.esp(ESPIAR/2,()=>c.ir(s.area,s.x+lado*30,s.y+16,chegar))});
  });
}

/* ---- trapalhadas */
const lado=c=>{const a=G.world.areas[c.r.area];return c.r.x<a.w/2?1:-1};
const quadro=(t,por,lista)=>lista[(t/por|0)%lista.length];
const pulo=(c,s,alto,fim)=>c.anim(s,p=>{c.r.z=calmo()?0:Math.sin(p*Math.PI)*alto},()=>{c.r.z=0;fim()});
function desliza(c,s,dx,fn,fim){
  const{r}=c,x0=r.x,b=bounds(G.world.areas[r.area]);
  c.anim(s,(p,t)=>{r.x=clamp(x0+dx*p,b.x0,b.x1);fn(p,t)},fim);
}
// anda de ré e bate num esconderijo errado, que balança
function re(c,s,fim){
  balao('nota',1);
  c.ir(s.area,s.x,s.y+5,()=>{
    s.shake=.6;sfx.shake();tone(120,.18,'square',.09,0,.6);balao('estrela',1.2);
    pulo(c,.4,8,()=>{c.r.pose='tontoA';c.esp(.5,()=>{c.r.pose='tontoB';c.esp(.5,fim)})});
  },V_ANDA*.9);
}
const TRAPALHADAS={
  re(c,fim){c.r.pose='tontoA';balao('estrela',1);c.esp(GAGS.re,fim)},
  tropeca(c,fim){
    balao('susto',.6);tone(500,.25,'square',.07,0,.4);
    pulo(c,.35,9,()=>{
      const d=lado(c);
      desliza(c,1.1,d*36,(p,t)=>{c.r.pose=calmo()?'caido':quadro(t,.11,d>0?['rola1','rola2','rola3','rola0']:['rola3','rola2','rola1','rola0'])},()=>{
        sfx.empty();c.r.pose='tontoA';balao('estrela',1);c.esp(.5,()=>{c.r.pose='tontoB';c.esp(.6,fim)});
      });
    });
  },
  banana(c,fim){
    const{r,R}=c,d=lado(c),b=bounds(G.world.areas[r.area]);
    R.prop={tipo:'banana',area:r.area,x:clamp(r.x+d*20,b.x0,b.x1),y:r.y};balao('banana',1);
    c.esp(.6,()=>c.anda(R.prop.x,R.prop.y,()=>{
      tone(300,.5,'sine',.12,0,3);
      desliza(c,.6,d*34,p=>{r.pose='caido';r.z=calmo()?0:Math.sin(p*Math.PI)*10},()=>{
        r.z=0;sfx.empty();balao('estrela',1);c.esp(1,fim);
      });
    }));
  },
  danca(c,fim){
    balao('nota',3);
    [392,494,440,587,523,659,587,784,659,587,494,392].forEach((f,i)=>tone(f,.11,'triangle',.09,i*.23));
    c.anim(GAGS.danca,(p,t)=>{c.r.pose=quadro(t,.25,['dancaA','dancaB']);c.r.z=calmo()?0:Math.abs(Math.sin(t*12))*3},()=>{c.r.z=0;fim()});
  },
  espirro(c,fim){
    const{r,R}=c;balao('atchim',.9);
    [330,370,415].forEach((f,i)=>tone(f,.2,'sine',.09,i*.26,1.3));
    c.esp(.9,()=>{
      fala(FALA_ATCHIM);tone(900,.18,'square',.09,0,.2);r.pose='atchim';
      c.anim(1.4,p=>{
        R.prop={tipo:'antena',area:r.area,x:r.x+Math.sin(p*Math.PI*2)*(calmo()?0:6),y:r.y-17-Math.sin(p*Math.PI)*28};
      },()=>{R.prop=null;r.pose=null;tone(200,.25,'square',.08,0,3);balao('susto',.6);c.esp(.5,fim)});
    });
  },
  pedra(c,fim){
    const{r,R}=c,d=lado(c),b=bounds(G.world.areas[r.area]);
    R.prop={tipo:'pedra',area:r.area,x:clamp(r.x+d*24,b.x0,b.x1),y:r.y};balao('susto',.7);
    c.esp(.5,()=>c.anda(R.prop.x-d*7,R.prop.y+1,()=>{
      r.pose='abraco';balao('coracao',1.5);[523,659,784].forEach((f,i)=>tone(f,.18,'triangle',.1,i*.14));
      c.esp(1.5,()=>{r.pose='olhaD';balao('duvida',.9);comenta(FALA_PEDRA);c.esp(.8,fim)});
    }));
  },
  borboleta(c,fim){
    const{r,R}=c,d=lado(c),x0=r.x,y0=r.y;balao('borboleta',1.2);
    c.anim(GAGS.borboleta,(p,t)=>{
      const x=x0+d*(14+Math.sin(p*Math.PI)*34),y=y0-24+(calmo()?0:Math.sin(t*6)*6);
      R.prop={tipo:'borboleta',area:r.area,x,y};
      r.speed=V_ANDA;walkTo(r,x-d*8,y0);
    },fim);
  },
  tonto(c,fim){
    balao('estrela',2.6);
    for(let i=0;i<10;i++)tone(440+(i%2)*180,.1,'sine',.08,i*.2);
    c.anim(GAGS.tonto,(p,t)=>{c.r.pose=quadro(t,calmo()?.6:.15,['olhaE','tontoA','olhaD','tontoB'])},fim);
  },
  cochilo(c,fim){
    c.r.pose='dorme';balao('sono',2.2);
    for(let i=0;i<3;i++)tone(130,.45,'sine',.09,i*.7,.7);
    c.esp(2.2,()=>{
      c.r.pose=null;balao('susto',.8);fala(FALA_SONO);tone(660,.2,'square',.08,0,1.8);
      pulo(c,.5,11,()=>c.esp(.3,fim));
    });
  },
  pe(c,fim){
    balao('pe',2.4);
    for(let i=0;i<4;i++)tone(i%2?262:330,.1,'triangle',.1,i*.55);
    c.anim(GAGS.pe,(p,t)=>{c.r.pose=quadro(t,.65,['peA','peB'])},fim);
  },
  arbusto(c,fim){
    const{r}=c,d=lado(c),x0=r.x;balao('folha',1.2);sfx.shake();r.pose='arbusto';
    c.esp(1,()=>desliza(c,1.3,d*20,(p,t)=>{r.pose='arbusto';r.z=calmo()?0:Math.abs(Math.sin(t*9))*2},()=>{
      r.z=0;r.x=clamp(x0+d*20,0,G.world.areas[r.area].w);balao('duvida',.7);c.esp(.7,fim);
    }));
  },
  corda(c,fim){
    const{r,R}=c;r.pose='dorme';balao('bateria',1.4);comenta(FALA_BATERIA);tone(400,.9,'sawtooth',.05,0,.2);
    c.esp(1.3,()=>{
      for(let i=0;i<7;i++)tone(220+i*60,.07,'square',.06,i*.22);
      c.anim(1.6,(p,t)=>{
        r.pose=quadro(t,.3,['olhaE','olhaD']);
        R.prop={tipo:'chave',area:r.area,x:r.x+11,y:r.y-4,vira:(t*6|0)%2};
      },()=>{R.prop=null;r.pose=null;balao('susto',.5);pulo(c,.5,10,fim)});
    });
  }
};

// peças da cena que a busca do disfarce reaproveita
export const oficina={cena,limpar,balao,proxima,musica,TRAPALHADAS};

/* ---- finais */
function finalizar(tipo){
  const R=G.robo,h=G.hider,s=G.spots[G.hid];
  limpar();
  // cortado pelo relógio antes da hora: ele não acha
  if(tipo==='achar'&&(R.erros<MIN_ERROS||R.passadas<MIN_PASSADAS))tipo='desistir';
  R.final=tipo;R.fimT=R.t;R.riso=null;
  const c=cena(),r=c.r,b=bounds(G.world.areas[s.area]),d=s.x<(b.x0+b.x1)/2?1:-1;
  if(tipo==='desistir'){
    c.ir(s.area,s.x+d*38,s.y+9,()=>{                 // senta ao lado: o bichinho sai de trás dele
      G.state='found';r.pose='sentado';balao('bandeira',2.6);fala(FALA_DESISTO);
      [392,370,330,294].forEach((f,i)=>tone(f,.22,'triangle',.1,i*.24));
      c.esp(.7,()=>c.anim(2,(p,t)=>{r.pose=quadro(t,.3,['bandeiraA','bandeiraB'])},()=>{
        sfx.found();fala(FALA_GANHOU);popOut(s,()=>{h.joy=true});
        balao('susto',1);r.pose='bandeiraA';
        pulo(c,.5,9,()=>{balao('coracao',2);r.pose='bandeiraB'});
        c.esp(.6,()=>confetti(s.area));
        c.esp(2.8,()=>showResult(true));
      }));
    });
    return;
  }
  c.ir(s.area,s.x+d*(s.w/2+6),s.y+7,()=>{
    G.state='found';r.pose=d>0?'espiaE':'espiaD';s.shake=.6;sfx.shake();
    c.esp(.8,()=>{
      sfx.found();fala(FALA_ACHEI);
      popOut(s,()=>{
        const x0=r.x,y0=r.y,x1=h.x+(x0<h.x?-9:9),y1=h.y;
        r.pose=null;balao('coracao',3);fala(FALA_ABRACO);
        c.anim(.6,p=>{r.x=x0+(x1-x0)*p;r.y=y0+(y1-y0)*p},()=>{
          r.pose='abraco';h.joy=true;confetti(s.area);[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.1,i*.16));
          c.esp(2.4,()=>showResult(false));
        });
      });
      balao('susto',.5);pulo(c,.35,12,()=>{});
    });
  });
}

/* ---- risadinha */
// devolve true quando a entrada é da criança escondida (mesmo que não sobrem risadas)
export function risadinha(){
  const R=G.robo;
  if(!R||R.gen!==G.gen||G.state!=='seeking'||!isCpu(G.seeker.char)||R.disf)return false;   // disfarçada, o toque é para andar
  if(R.final||R.desviando||R.risos>=MAX_RISADAS||G.trans)return true;
  const b=R.plano.batidas[R.i],s=G.spots[G.hid],r=G.seeker;
  R.risos++;R.desviando=true;
  [988,1175,988,1175,1319].forEach((f,i)=>tone(f,.07,'triangle',.11,i*.11,1.15));
  s.shake=.4;R.riso={i:s.i,t:1.4};
  if(b.tipo==='gag'||(b.tipo==='passar'&&R.viu))R.i++;
  const alvo=G.spots[desvio(G.spots,G.hid,r)];R.desvioId=alvo.i;
  limpar();
  const c=cena();
  r.pose=s.x<r.x?'olhaE':'olhaD';balao('susto',.9);fala(FALA_RISO);
  c.esp(1,()=>{
    r.pose=alvo.x<r.x?'olhaE':'olhaD';balao('riso',.8);
    c.esp(.5,()=>checar(c,alvo,()=>{R.desviando=false;proxima()}));
  });
  return true;
}
const botao=$('bRiso');
const acionar=()=>G.robo?.disf?G.robo.disf.psiu():risadinha();   // disfarçada, a risadinha vira um psiu
botao.addEventListener('pointerdown',e=>{e.preventDefault();wake();acionar()});
botao.addEventListener('click',e=>{if(!e.detail){wake();acionar()}});   // leitor de tela e outros sem ponteiro
botao.addEventListener('contextmenu',e=>e.preventDefault());

/* ---- a cada quadro */
export function stepRobo(dt){
  let R=G.robo;
  if(R&&R.gen!==G.gen)R=G.robo=null;
  const mostra=!!R&&G.state==='seeking'&&!R.final;
  if(botao.hidden===mostra)botao.hidden=!mostra;
  if(!R)return;
  if(mostra){
    const rotulo=R.disf?'Fazer psiu':'Dar uma risadinha';
    if(botao.getAttribute('aria-label')!==rotulo)botao.setAttribute('aria-label',rotulo);
    botao.classList.toggle('espera',R.desviando);
    botao.disabled=R.risos>=MAX_RISADAS;
    [...botao.querySelectorAll('svg')].forEach((e,i)=>e.classList.toggle('usado',i>=MAX_RISADAS-R.risos));
  }
  for(const k of['balao','riso'])if(R[k]&&(R[k].t-=dt)<=0)R[k]=null;
  const r=G.seeker;
  if(R.foco&&G.state==='seeking'){const s=R.foco.spot;G.focus={area:R.foco.area,x:(r.x+s.x)/2,y:(r.y+s.y)/2}}
  if(r.moving&&r.speed===V_CORRE&&!calmo()&&(R.poeira-=dt)<=0){
    R.poeira=.2;tone(180,.03,'triangle',.05);G.parts.push({kind:'po',area:r.area,x:r.x,y:r.y,t:0});
  }
  if(R.disf){R.disf.rodar(dt);return}       // cenas, relógio e corte do disfarce (vale também nos finais)
  if(G.state!=='seeking'||R.final)return;
  R.t+=dt;
  if(R.t>CORTE&&!G.trans){R.desviando=false;finalizar(R.plano.acha?'achar':'desistir')}
}

/* ---- desenho */
export function desenharRobo(a){
  const img=tela(a.pose,POSES[a.pose]);
  X.drawImage(img,Math.round(a.x-img.width/2),Math.round(a.y-img.height+(a.pose.startsWith('bandeira')?2:0)-(a.z||0)));
}
function desenharProp(p){
  if(p.tipo==='borboleta'){const img=MISC.fly[(G.time*7|0)%2];X.drawImage(img,Math.round(p.x-img.width/2),Math.round(p.y-img.height));return}
  const img=tela('p:'+p.tipo,PROPS[p.tipo]),x=Math.round(p.x),y=Math.round(p.y-img.height+1-(p.vira?1:0));
  X.drawImage(img,x-Math.round(img.width/2),y);
}
// entra na lista ordenada por altura do desenho do mundo
export function roboList(list,A){
  const p=G.robo?.prop;
  if(p&&p.area===A.id)list.push([p.tipo==='banana'||p.tipo==='pedra'?p.y-1:p.y+40,desenharProp,p]);
}
function desenharBalao(nome,x,y){
  const img=tela('i:'+nome,()=>icone(nome));
  x=Math.round(clamp(x,G.cam.x+9,G.cam.x+VIEW.W-9));
  y=Math.round(Math.max(y,G.cam.y+Math.max(36,G.hudH+14)));
  X.fillStyle=OL;X.fillRect(x-8,y-15,17,15);X.fillRect(x-7,y-16,15,17);X.fillRect(x-2,y+1,5,2);
  X.fillStyle='#ffffff';X.fillRect(x-7,y-15,15,15);X.fillRect(x-1,y,3,2);
  X.drawImage(img,x-4,y-12);
}
// dois olhinhos piscando: a criança vê que está segura
function desenharOlhos(s){
  const x=Math.round(s.x),y=Math.round(s.y-Math.max(8,s.h*.55)),fecha=(G.time%1.6)<.18;
  X.fillStyle=OL;X.fillRect(x-7,y-3,15,8);
  for(const d of[-5,2]){
    X.fillStyle='#ffffff';X.fillRect(x+d,fecha?y+1:y-2,4,fecha?1:5);
    if(!fecha){X.fillStyle=OL;X.fillRect(x+d+1,y,2,2)}
  }
}
// por cima de tudo (e da noite): olhinhos e balões
export function roboTopo(A){
  const R=G.robo;if(!R)return;
  const r=G.seeker;
  if(R.olhos!==null&&G.spots[R.olhos].area===A.id)desenharOlhos(G.spots[R.olhos]);
  if(R.riso&&G.spots[R.riso.i].area===A.id){const s=G.spots[R.riso.i];desenharBalao('riso',s.x,s.y-s.h-4)}
  if(R.balao&&r.area===A.id)desenharBalao(R.balao.ic,r.x+9,r.y-25-(r.z||0));
}
