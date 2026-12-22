/* Fase de plataforma vista de lado: geração por semente e física em passo fixo. Sem DOM: roda no Node.
   x cresce para a direita, y para baixo; a posição do bichinho é a dos pés. */
import {clamp,mulberry,shuffle} from './util.js';

export const DT=1/60;
export const VX=60,ALTURA=44,SUBIDA=.5;                    // velocidade, pulo cheio (px) e tempo até o alto (s)
export const GRAV=2*ALTURA/(SUBIDA*SUBIDA),V0=GRAV*SUBIDA;
const CORTE=2,VMAX=220,V_TRAMP=Math.sqrt(2*GRAV*70);       // soltar o botão encurta o pulo
const V_ALTO=Math.sqrt(2*GRAV*100);                          // cogumelo alto
export const COYOTE=.15,BUFFER=.18,QUINA=4,DEGRAU_QUINA=5;
export const LIMITE=.65;                                   // todo salto exigido usa no máximo 65% do alcance
export const ALT_TELA=180,LARG_TELA=320,CHAO=148;
export const MEIA=5,CORPO=14;                              // caixa de colisão: 10 x 14
const FUNDO=400,MOVEL_W=48,MOVEL_V=18,PAUSA=1.4,CARACOL_V=10,BOLHA=1.3;

// alcance horizontal de um pulo cheio que pousa "rise" pixels acima de onde saiu
export const alcance=(rise=0)=>VX*(SUBIDA+Math.sqrt(2*Math.max(0,ALTURA-rise)/GRAV));

/* ------------------------------------------------------------- geração */
const LARGURA={degrau:112,bloco:72,plat:112,trampolim:112,movel:148,caracol:128,escada:128,cano:112,balanco:112,alto:112};
const INICIO=56,FIM=96;
// temas além dos biomas; o desenho de cada um fica em platview.js
export const TEMAS_PLAT=['cristais','nuvens','noite','doce'];
const SALA_MOEDAS=10;

// a salinha do cano: chão liso, moedas e o cano de volta
function salinha(){
  const moedas=Array.from({length:SALA_MOEDAS},(_,i)=>({x:64+(i%5)*40,y:CHAO-(i<5?8:34),got:false}));
  return{sala:true,w:LARG_TELA,solidos:[{k:'chao',x:-FUNDO,y:CHAO,w:2*FUNDO+LARG_TELA,h:FUNDO}],
    buracos:[],moveis:[],trampolins:[],caracois:[],moedas,meta:{x:LARG_TELA-40,y:CHAO}};
}

/* O nível 4 é opcional: mais comprido, com os mesmos saltos do 3. */
export function gerarFase(seed,nivel=1,tema=null){
  nivel=clamp(nivel|0,1,4);
  const r=mulberry(Math.imul(seed|0,73856093)^Math.imul(nivel,19349663)^Math.imul(TEMAS_PLAT.indexOf(tema)+1,83492791));
  const telas=(nivel===4?5:4)+(r()*2|0),w=telas*LARG_TELA,livre=w-INICIO-FIM;
  const peca=t=>{const g=t==='buraco'?(nivel===1?20+(r()*7|0):24+(r()*11|0)):0;return{t,g,w:g?80+g:LARGURA[t]}};
  const base=['degrau','buraco','bloco','plat'];
  if(nivel>=2)base.push('movel','trampolim');
  if(nivel>=3)base.push('caracol');
  const extras=nivel>=2?['balanco','alto']:[];
  const lista=[...base,'escada','cano',...(nivel===4?extras:[])].map(peca);
  const sorteio=[...base,'escada',...extras];
  let usado=lista.reduce((s,p)=>s+p.w,0);
  for(;;){
    let p=peca(sorteio[r()*sorteio.length|0]);
    if(usado+p.w>livre)p=peca('bloco');
    if(usado+p.w>livre)break;
    lista.push(p);usado+=p.w;
  }
  shuffle(lista,r);

  const F={seed,nivel,tema,telas,w,solidos:[],buracos:[],moveis:[],trampolins:[],caracois:[],moedas:[],saltos:[],meta:null,
    cano:null,sala:salinha(),bandeira:null};
  const meio=lista.length>>1;
  let gx=-FUNDO,h=CHAO,x=INICIO;
  const chao=ate=>F.solidos.push({k:'chao',x:gx,y:h,w:ate-gx,h:FUNDO});
  const moedas=[];const moeda=(mx,my)=>moedas.push({x:Math.round(mx),y:Math.round(my),got:false});
  const sobra=Math.floor((livre-usado)/lista.length);
  const buraco=(ini,larg,movel)=>{chao(ini);gx=ini+larg;
    F.buracos.push({x:ini,w:larg,y:h,fundo:nivel===1?16:30,quedas:0,ponte:false,movel})};
  for(const[i,p]of lista.entries()){
    x+=sobra;
    if(i===meio)F.bandeira={x:x+6,y:h};
    if(p.t==='degrau'){
      const d=nivel===1||r()<.5?16:24,novo=h===CHAO?CHAO-d:CHAO;
      moeda(x+20,h-8);chao(x+40);gx=x+40;
      if(novo<h)F.saltos.push({tipo:'degrau',rise:h-novo,gap:0});
      h=novo;moeda(x+80,h-8);
    }else if(p.t==='buraco'){
      moeda(x+40+p.g/2,h-26);buraco(x+40,p.g,null);F.saltos.push({tipo:'buraco',rise:0,gap:p.g});
    }else if(p.t==='movel'){
      const larg=88,m={k:'movel',mao:true,x0:x+34,x:x+34,y:h,w:MOVEL_W,h:6,curso:larg-4-MOVEL_W,fase:r()*3,off:false};
      F.moveis.push(m);moeda(x+32+larg/2,h-22);buraco(x+32,larg,m);F.saltos.push({tipo:'movel',rise:0,gap:2});
    }else if(p.t==='bloco'){
      F.solidos.push({k:'bloco',x:x+28,y:h-50,w:16,h:16,usado:false});moeda(x+12,h-8);moeda(x+60,h-8);
    }else if(p.t==='plat'){
      const pw=48+(r()*3|0)*8,pl={k:'plat',mao:true,x:x+56-pw/2,y:h-26,w:pw,h:6};
      F.solidos.push(pl);moeda(pl.x+12,pl.y-9);moeda(pl.x+pw-12,pl.y-9);
    }else if(p.t==='trampolim'){
      F.trampolins.push({x:x+56,y:h,topo:h-9,t:0});moeda(x+56,h-50);moeda(x+56,h-68);
    }else if(p.t==='alto'){
      F.trampolins.push({x:x+56,y:h,topo:h-9,t:0,alto:true});moeda(x+56,h-72);moeda(x+56,h-96);
    }else if(p.t==='escada'){
      // três degraus de tijolo: sobe 16, sobe 16 e desce
      [16,32,16].forEach((alt,d)=>F.solidos.push({k:'tijolo',x:x+40+d*24,y:h-alt,w:24,h:alt}));
      F.saltos.push({tipo:'escada',rise:16,gap:0},{tipo:'escada',rise:16,gap:0});moeda(x+76,h-44);
    }else if(p.t==='cano'){
      F.cano={x:x+56,y:h};moeda(x+20,h-8);
    }else if(p.t==='balanco'){
      // passa devagar por cima do chão: é só para brincar, ninguém precisa subir
      F.moveis.push({k:'movel',mao:true,balanco:true,x0:x+16,x:x+16,y:h-26,w:MOVEL_W,h:6,curso:32,fase:r()*3,off:false});
      moeda(x+44,h-42);moeda(x+68,h-42);
    }else{
      F.caracois.push({x:x+64,y:h,xa:x+40,xb:x+88,dir:-1,casca:0});moeda(x+64,h-34);
    }
    x+=p.w;
  }
  chao(w+FUNDO);
  F.meta={x:w-48,y:h};
  // de 5 a 10 moedas, sorteadas entre os lugares de cada trecho
  const n=5+(r()*6|0);
  shuffle(moedas,r);
  F.moedas=moedas.slice(0,n);
  for(let i=0;F.moedas.length<n;i++)F.moedas.push({x:28+i*12,y:CHAO-8,got:false});
  return F;
}

/* -------------------------------------------------------------- física */
export function criarJogo(fase){
  const chao=fase.solidos[0];
  return{fase,principal:fase,entrou:false,bandeira:false,t:0,quedas:0,pegas:0,bolha:null,fim:false,ev:[],seguro:{x:24,y:CHAO},
    h:{x:24,y:CHAO,vx:0,vy:0,chao,coyote:0,buffer:0,pulando:false,empurra:0,lado:1,imune:0,face:1}};
}
// posição da plataforma móvel: parada numa ponta, atravessa devagar, parada na outra
export function posMovel(m,t){
  const T=m.curso/MOVEL_V,u=(t+m.fase)%(2*(PAUSA+T));
  const f=u<PAUSA?0:u<PAUSA+T?(u-PAUSA)/T:u<2*PAUSA+T?1:1-(u-2*PAUSA-T)/T;
  return m.x0+m.curso*f;
}
const sobre=(s,x)=>x+MEIA>s.x&&x-MEIA<s.x+s.w;
const toca=(s,x,y)=>sobre(s,x)&&y>s.y&&y-CORPO<s.y+s.h;
// chãos e plataformas que seguram o bichinho agora
function apoios(st){return st.fase.moveis.filter(m=>!m.off).concat(st.fase.solidos)}
function apoio(st){
  const h=st.h;let atual=null,outro=null;
  for(const s of apoios(st)){
    if(Math.abs(s.y-h.y)>.5||!sobre(s,h.x))continue;
    if(s.k!=='movel'&&h.x>=s.x&&h.x<=s.x+s.w)return s;
    if(s===h.chao)atual=s;else outro=outro||s;
  }
  return atual||outro;
}
function voltar(st){
  const h=st.h,F=st.fase;
  st.quedas++;st.ev.push('caiu');
  const b=F.buracos.find(b=>h.x>b.x-MEIA&&h.x<b.x+b.w+MEIA);
  if(b&&++b.quedas>=3&&!b.ponte){
    b.ponte=true;if(b.movel)b.movel.off=true;
    F.solidos.push({k:'ponte',mao:true,x:b.x-4,y:b.y,w:b.w+8,h:6});st.ev.push('ponte');
  }
  st.bolha={t:0,x0:h.x,y0:Math.min(h.y,ALT_TELA),x1:st.seguro.x,y1:st.seguro.y};
  h.vx=h.vy=h.empurra=h.buffer=0;h.chao=null;h.pulando=false;
}
function flutuar(st,dt){
  const b=st.bolha,h=st.h;b.t+=dt;
  const p=Math.min(1,b.t/BOLHA),k=p*p*(3-2*p);
  h.x=b.x0+(b.x1-b.x0)*k;h.y=b.y0+(b.y1-b.y0)*k-Math.sin(p*Math.PI)*46;
  if(p<1)return;
  st.bolha=null;h.x=b.x1;h.y=b.y1;h.coyote=COYOTE;h.chao=null;h.chao=apoio(st);
}
function bichos(st,dt){
  for(const c of st.fase.caracois){
    if(c.casca>0){c.casca-=dt;continue}
    c.x+=c.dir*CARACOL_V*dt;
    if(c.x<c.xa){c.x=c.xa;c.dir=1}else if(c.x>c.xb){c.x=c.xb;c.dir=-1}
  }
  for(const t of st.fase.trampolins)if(t.t>0)t.t-=dt;
}

// troca de cenário pelo cano: para a salinha e de volta
function mudar(st,fase,x,y,ev){
  const h=st.h;st.fase=fase;
  h.x=x;h.y=y;h.vx=h.vy=h.empurra=h.buffer=0;h.pulando=false;h.chao=null;
  h.chao=apoio(st);st.seguro={x,y};st.ev.push(ev);
}

/* Um passo. inp: x (-1, 0, 1), jump (botão segurado) e press (aperto novo, consumido aqui).
   Devolve os acontecimentos do passo, para som e efeitos. */
export function passo(st,inp,dt=DT){
  const h=st.h,F=st.fase;st.ev.length=0;                    // F muda ao passar pelo cano da salinha
  if(st.fim)return st.ev;
  st.t+=dt;
  for(const m of F.moveis){
    const nx=posMovel(m,st.t);
    if(h.chao===m&&!m.off)h.x+=nx-m.x;
    m.x=nx;
  }
  bichos(st,dt);
  if(st.bolha){inp.press=false;flutuar(st,dt);return st.ev}

  if(inp.press){h.buffer=BUFFER;inp.press=false}else h.buffer=Math.max(0,h.buffer-dt);
  if(h.chao)h.coyote=COYOTE;else h.coyote=Math.max(0,h.coyote-dt);
  if(h.imune>0)h.imune-=dt;

  // andar (controle total no ar)
  h.vx=(inp.x||0)*VX;if(inp.x)h.face=inp.x;
  if(h.empurra>0){h.empurra-=dt;h.vx=h.lado*40}
  if(h.vx){
    h.x=clamp(h.x+h.vx*dt,8,F.meta.x);
    for(const s of F.solidos){
      if(s.mao||!toca(s,h.x,h.y))continue;
      if(!h.chao&&h.vy>=0&&h.y-s.y<=DEGRAU_QUINA){h.y=s.y;h.vy=0;h.chao=s;continue}   // quase chegou: sobe
      h.x=h.vx>0?s.x-MEIA:s.x+s.w+MEIA;
    }
  }

  if(h.buffer>0&&h.coyote>0){h.vy=-V0;h.buffer=h.coyote=0;h.chao=null;h.pulando=true;st.ev.push('pulo')}
  if(h.chao){h.chao=apoio(st);if(h.chao)h.vy=0}

  const antes=h.y;
  if(!h.chao){
    const g=h.vy<0&&h.pulando&&!inp.jump?GRAV*CORTE:GRAV,vy=Math.min(VMAX,h.vy+g*dt);
    h.y+=(h.vy+vy)/2*dt;h.vy=vy;
  }

  // cogumelo e caracol vêm antes do chão
  if(h.vy>0){
    for(const t of F.trampolins)if(Math.abs(h.x-t.x)<13&&antes<=t.topo&&h.y>=t.topo){
      h.y=t.topo;h.vy=-(t.alto?V_ALTO:V_TRAMP);h.pulando=false;t.t=.25;st.ev.push('boing');
    }
  }
  for(const c of F.caracois){
    if(Math.abs(h.x-c.x)>=11||h.y<=c.y-10||h.y-CORPO>=c.y)continue;
    if(h.vy>0&&antes<=c.y-6){h.y=c.y-10;h.vy=-V0*.9;h.pulando=false;h.chao=null;c.casca=3;st.ev.push('pisa')}
    else if(c.casca<=0&&h.imune<=0){h.lado=h.x<c.x?-1:1;h.empurra=.25;h.imune=1;st.ev.push('empurra')}
  }

  if(!h.chao&&h.vy>0){
    let pouso=null;
    for(const s of apoios(st))if(sobre(s,h.x)&&antes<=s.y+.01&&h.y>=s.y&&(!pouso||s.y<pouso.y))pouso=s;
    if(pouso){h.y=pouso.y;h.vy=0;h.chao=pouso;h.pulando=false;st.ev.push('pouso')}
  }else if(!h.chao&&h.vy<0){
    for(const s of F.solidos){
      if(s.mao||s.k!=='bloco')continue;
      const base=s.y+s.h;
      if(!sobre(s,h.x)||antes-CORPO<base-.01||h.y-CORPO>=base)continue;
      const esq=h.x+MEIA-s.x,dir=s.x+s.w-(h.x-MEIA);
      if(Math.min(esq,dir)<=QUINA){h.x+=esq<dir?-esq:dir;continue}        // bateu só na quina: desvia
      h.y=base+CORPO;h.vy=0;
      if(!s.usado){s.usado=true;st.ev.push('bloco')}
    }
  }

  for(const m of F.moedas)if(!m.got&&Math.abs(h.x-m.x)<10&&Math.abs(h.y-CORPO/2-m.y)<13){m.got=true;st.pegas++;st.ev.push('moeda')}

  // lugar firme para onde a bolha devolve: longe da beirada e nunca numa plataforma que anda
  const s=h.chao;
  if(s&&(s.k==='chao'||s.k==='plat')&&h.x-MEIA>=s.x&&h.x+MEIA<=s.x+s.w){
    const folga=Math.min(18,s.w/2);
    st.seguro={x:clamp(h.x,s.x+folga,s.x+s.w-folga),y:s.y};
  }

  if(F.bandeira&&!st.bandeira&&h.chao&&h.x>=F.bandeira.x){
    st.bandeira=true;st.seguro={x:F.bandeira.x,y:F.bandeira.y};st.ev.push('bandeira');
  }

  const cova=!h.chao&&F.buracos.find(b=>h.x>b.x-MEIA&&h.x<b.x+b.w+MEIA&&h.y>b.y+b.fundo);
  if(cova||h.y>ALT_TELA+40)voltar(st);
  else if(F.cano&&!st.entrou&&h.chao&&Math.abs(h.x-F.cano.x)<8&&Math.abs(h.y-F.cano.y)<1){
    st.entrou=true;mudar(st,F.sala,24,CHAO,'entra');
  }else if(h.x>=F.meta.x-6&&h.y<=F.meta.y+1){
    if(F.sala===true){const c=st.principal.cano;mudar(st,st.principal,c.x+18,c.y,'volta')}
    else{st.fim=true;st.ev.push('fim')}
  }
  return st.ev;
}

/* Nível da próxima fase: sobe quem terminou com até 1 queda, desce depois de 4. */
export const proximoNivel=(nivel,quedas,terminou=true)=>
  quedas>=4?Math.max(1,nivel-1):terminou&&quedas<=1?Math.min(3,nivel+1):nivel;
