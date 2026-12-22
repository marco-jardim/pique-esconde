/* Chefão bonzinho: quando ele aparece, o cenário e o roteiro dos três esconde-escondes, por semente.
   Coordenadas: x ao longo do cenário; y a partir do chão (negativo é para cima). Sem DOM: roda no Node. */
import {clamp,mulberry,shuffle} from './util.js';
import {esconderijo,parteFora} from './sprites/chefao.js';

export const CADA=5,LARGURA=960,BORDA=40,VAO=16,RODADAS=3,MARGEM=12;
export const AJUDA_RISO=8,AJUDA_SETA=16;
export const TIPOS={
  montanha:{w:130,h:100,base:0,graca:'arcoiris'},
  predio:{w:84,h:102,base:0,graca:'janelas'},        // sobra céu para as placas acima do telhado
  arvore:{w:110,h:108,base:0,graca:'folhas'},
  nuvem:{w:112,h:50,base:-52,graca:'chuva'},
  vulcao:{w:128,h:86,base:0,graca:'fumaca'},
  barco:{w:124,h:80,base:0,graca:'peixe'},
  cachoeira:{w:96,h:106,base:0,graca:'respingo'}
};
export const PARTES={rabo:[56,44],pata:[34,24],placas:[58,26],olhos:[38,24],barriga:[32,48]};
export const DISCRICAO=[1,.82,.66];                 // a cada vez a parte de fora fica menor

export const eHora=({modo,fase,feito})=>(modo==='2p'||modo==='cpu')&&fase>0&&fase%CADA===0&&feito!==fase;
// a fase do chefão é bônus: o botão de continuar não troca os papéis depois dela
export const proximoTurno=(turno,doChefao)=>doChefao?turno:turno+1;
export const nivelAjuda=parado=>parado>=AJUDA_SETA?2:parado>=AJUDA_RISO?1:0;
export const alcance=W=>W-MARGEM*2;                 // até essa distância, a câmera mostra a parte de fora

// o que cada esconderijo deixa de fora sem ficar estranho: o barco não tem topo, a nuvem fica no ar
const TODAS=Object.keys(PARTES);
export const PERMITIDAS={montanha:TODAS,predio:TODAS,arvore:TODAS,vulcao:TODAS,cachoeira:TODAS,
  barco:['rabo','pata','olhos','barriga'],nuvem:['rabo','pata','olhos']};
export const VISIVEL=[.45,.75];                     // quanto da área da parte fica de fora
const NO_CHAO=['rabo','pata','barriga'];

// pontos pintados de um bitmap, a partir do canto em que ele é desenhado em volta de (0,0)
const pontos=(b,x,y)=>{const l=[];for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)if(b.d[j*b.w+i])l.push([x+i,y+j]);return l};
const LUGARES=new Map();
/* A parte é desenhada atrás do esconderijo: escorrega de dentro para fora até a silhueta cortar o tanto
   certo nos dois quadros. Devolve o centro do desenho e a caixa do que aparece, com x relativo ao meio. */
export function posicionar(tipo,parte,lado,k){
  const chave=[tipo,parte,lado,k].join();
  let lugar=LUGARES.get(chave);
  if(lugar)return lugar;
  const t=TIPOS[tipo],e=esconderijo(tipo,t.w,t.h),ex=-(e.w>>1),ey=t.base-t.h-1;
  const coberto=(x,y)=>e.get(x-ex,y-ey)!==null;
  const quadros=[0,1].map(q=>{const b=parteFora(parte,k,q,lado);return pontos(b,-(b.w>>1),-(b.h>>1))});
  const xs=quadros.flat().map(p=>p[0]),ys=quadros.flat().map(p=>p[1]);
  const alto=Math.min(...ys),fundo=Math.max(...ys),largo=Math.max(...xs)-Math.min(...xs);
  const caminho=[];
  if(parte==='placas')for(let y=t.base-t.h/2;y>ey-fundo-2;y--)caminho.push([0,Math.round(y)]);
  else if(!t.base||parte==='olhos'){
    const y=t.base?t.base-Math.round(t.h*.55):NO_CHAO.includes(parte)?-1-fundo:-Math.round(t.h*.45);
    for(let dx=0;dx<=t.w/2+largo;dx++)caminho.push([lado*dx,y]);
  }else for(let y=t.base-t.h/2;y<=t.base-alto+2;y++)caminho.push([lado*Math.round(t.w*.2),Math.round(y)]);
  let nota=1e9;
  for(const[px,py]of caminho){
    let pior=0;
    for(const q of quadros){
      let fora=0;for(const[x,y]of q)if(!coberto(px+x,py+y))fora++;
      pior=Math.max(pior,Math.abs(fora/q.length-(VISIVEL[0]+VISIVEL[1])/2));
    }
    if(pior<nota){nota=pior;lugar={px,py}}
  }
  const vis=quadros[0].map(([x,y])=>[lugar.px+x,lugar.py+y]).filter(([x,y])=>!coberto(x,y));
  const vx=vis.map(p=>p[0]),vy=vis.map(p=>p[1]),x0=Math.min(...vx),x1=Math.max(...vx)+1,y0=Math.min(...vy),y1=Math.max(...vy)+1;
  lugar.fora={x:Math.round((x0+x1)/2),y:Math.round((y0+y1)/2),w:x1-x0,h:y1-y0};
  LUGARES.set(chave,lugar);
  return lugar;
}

export function montar(seed){
  const r=mulberry(seed^0x51f0a7),n=5+(r()*2|0),passo=(LARGURA-BORDA*2)/n;
  const tipos=shuffle(Object.keys(TIPOS),r).slice(0,n);
  const esconderijos=tipos.map((tipo,i)=>{
    const t=TIPOS[tipo],folga=Math.max(0,passo-t.w-VAO);
    return{i,tipo,x:Math.round(BORDA+passo*(i+.5)+(r()-.5)*folga),w:t.w,h:t.h,base:t.base,graca:t.graca};
  });
  const alvos=shuffle(esconderijos.map(h=>h.i),r).slice(0,RODADAS),partes=shuffle(TODAS.slice(),r);
  const rodadas=alvos.map((alvo,k)=>{
    // todo esconderijo aceita pelo menos três partes, então sempre sobra uma que ainda não saiu
    const h=esconderijos[alvo],parte=partes.splice(partes.findIndex(p=>PERMITIDAS[h.tipo].includes(p)),1)[0],lado=r()<.5?-1:1;
    const l=posicionar(h.tipo,parte,lado,DISCRICAO[k]);
    return{alvo,parte,lado,escala:DISCRICAO[k],desenho:{x:h.x+l.px,y:l.py},fora:{...l.fora,x:h.x+l.fora.x}};
  });
  return{seed,largura:LARGURA,esconderijos,rodadas};
}

// esconderijo ao alcance de quem está em x (botão de ação), ou null
export function alvoEm(plano,x,rodada){
  const q=plano.rodadas[rodada];
  if(q&&Math.abs(x-q.fora.x)<=q.fora.w/2)return plano.esconderijos[q.alvo];
  let best=null,bd=1e9;
  for(const h of plano.esconderijos){const d=Math.abs(x-h.x);if(d<=h.w/2+VAO/2&&d<bd){bd=d;best=h}}
  return best;
}
// esconderijo sob o toque; a parte de fora também vale
export function tocado(plano,x,y,rodada){
  const q=plano.rodadas[rodada];
  if(q){const f=q.fora;if(Math.abs(x-f.x)<=f.w/2+6&&Math.abs(y-f.y)<=f.h/2+6)return plano.esconderijos[q.alvo]}
  return plano.esconderijos.find(h=>Math.abs(x-h.x)<=h.w/2&&y>=h.base-h.h-8&&y<=h.base+14)||null;
}
// borda esquerda da tela: o jogador sempre aparece e, a até uma tela, a parte de fora também
export function camera(x,fora,W,L=LARGURA){
  let c=x-W/2;
  if(fora!=null&&Math.abs(fora-x)<=alcance(W))c=clamp(clamp(c,fora-W+MARGEM,fora-MARGEM),x-W+MARGEM,x-MARGEM);
  return clamp(c,0,Math.max(0,L-W));
}
// o robô aponta: uma vez certo, outra errado
export function palpiteDoRobo(plano,rodada,vez){
  const certo=plano.rodadas[rodada].alvo;
  if((vez+plano.seed+rodada)%2)return certo;
  const outros=plano.esconderijos.filter(h=>h.i!==certo);
  return outros[(plano.seed+rodada*3+vez)%outros.length].i;
}
