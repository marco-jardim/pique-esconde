/* Roteiro da busca do robô trapalhão: batidas sorteadas por semente. Sem DOM: roda no Node. */
import {mulberry,shuffle} from './util.js';
import {pathTo} from './world.js';

export const V_ANDA=62*1.1,V_CORRE=62*2.8;   // px/s: passinho e corridinha
export const CORRE_D=100;                    // trecho maior que isto (fora da tela) vira corridinha
export const CHANCE_ACHAR=.35;
export const MIN_ERROS=4,MIN_PASSADAS=2,MAX_RISADAS=3;
export const ALVO_MIN=45,ALVO_MAX=75;        // segundos de busca planejados
export const CORTE=80,LIMITE=90;             // em jogo: depois do corte ele vai direto ao final
export const PORTA=.5,ESPIAR=1.6;
export const DUR={checar:1.9,passar:5.6};
// duração de cada trapalhada, em segundos
export const GAGS={tropeca:2.6,banana:2.8,danca:3.2,espirro:2.8,pedra:3,borboleta:3,re:1.4,tonto:2.8,cochilo:3,pe:2.6,arbusto:3,corda:3.4};

const listar=world=>world.areas.flatMap(a=>a.spots).sort((a,b)=>a.i-b.i);

// tempo de caminhada de um ponto a outro, porta por porta
export function caminho(world,de,para){
  let t=0,pos=de;
  const trecho=p=>{const d=Math.hypot(p.x-pos.x,p.y-pos.y);return d/(d>CORRE_D?V_CORRE:V_ANDA)};
  for(const door of pathTo(world,de.area,para.area)){t+=trecho(door)+PORTA;pos={area:door.to,x:door.tx,y:door.ty}}
  return t+trecho(para);
}
const frente=s=>({area:s.area,x:s.x,y:s.y+5});

// quanto tempo o roteiro deve levar até o começo do final
export function duracao(world,batidas,de=world.start){
  const spots=listar(world);let t=0,pos=de;
  const ir=p=>{t+=caminho(world,pos,p);pos=p};
  for(const b of batidas){
    if(b.tipo==='andar')ir(frente(spots[b.id]));
    else if(b.tipo==='checar'){ir(frente(spots[b.id]));t+=DUR.checar}
    else if(b.tipo==='passar'){const s=spots[b.id];if(pos.area!==s.area)t+=ESPIAR;ir(frente(s));t+=DUR.passar}
    else if(b.tipo==='gag'){if(b.id!==undefined)ir(frente(spots[b.id]));t+=GAGS[b.gag]}
    else ir(frente(spots[b.id]));
  }
  return t;
}

// Monta a partida: a ordem das batidas é sorteada e depois os lugares são escolhidos pela vizinhança.
export function roteiro({world,hid,seed,acha,de=world.start}){
  const r=mulberry((seed^0x5eed)>>>0),sorte=r()<CHANCE_ACHAR,achou=acha===undefined?sorte:acha;
  const spots=listar(world),gags=shuffle(Object.keys(GAGS),r),passadas=MIN_PASSADAS+(r()<.5?1:0);
  const curto=['checar','gag','checar','passar','checar','gag','checar','passar','gag'];
  let plano=passadas>2?curto.concat('checar','passar'):curto.slice();
  const alvo=50+r()*12,semente=r()*4294967296>>>0;

  const montar=tipos=>{
    const q=mulberry(semente),livres=spots.filter(s=>s.i!==hid),fila=gags.slice(),out=[];let pos=de;
    const custo=s=>Math.hypot(s.x-pos.x,s.y-pos.y)+(s.area===pos.area?0:250);
    const perto=()=>{const l=livres.slice().sort((a,b)=>custo(a)-custo(b));return l[q()*Math.min(3,l.length)|0]};
    for(const tipo of tipos){
      if(tipo==='checar'){
        if(!livres.length)continue;
        const s=perto();livres.splice(livres.indexOf(s),1);pos=frente(s);
        out.push({tipo:'andar',id:s.i},{tipo:'checar',id:s.i});
      }else if(tipo==='passar'){pos=frente(spots[hid]);out.push({tipo:'passar',id:hid})}
      else{
        const gag=fila.shift(),b={tipo:'gag',gag};
        if(!gag)continue;
        if(gag==='re'){                               // anda de ré até bater num esconderijo (nunca o certo)
          const l=spots.filter(s=>s.i!==hid&&s.area===pos.area).sort((a,c)=>custo(a)-custo(c));
          if(l.length){b.id=l[0].i;pos=frente(l[0])}
        }
        out.push(b);
      }
    }
    out.push({tipo:achou?'achar':'desistir',id:hid});
    return out;
  };

  let batidas=montar(plano),t=duracao(world,batidas,de);
  if(t>ALVO_MAX&&passadas>2){plano=curto.slice();batidas=montar(plano);t=duracao(world,batidas,de)}   // mapa grande: uma passada a menos
  for(let k=0;t<alvo&&k<12;k++){
    const mais=plano.concat(k%2?'checar':'gag'),b=montar(mais),d=duracao(world,b,de);
    if(d>ALVO_MAX)break;
    plano.push(mais.at(-1));batidas=b;t=d;
  }
  return{acha:achou,batidas,duracao:t};
}

// A risadinha manda o robô para o lugar errado: um dos mais longe do escondido, de preferência na mesma área.
export function desvio(spots,hid,de,r=Math.random){
  const certo=spots.find(s=>s.i===hid),errados=spots.filter(s=>s.i!==hid),novos=errados.filter(s=>!s.checked);
  const base=novos.length?novos:errados,aqui=base.filter(s=>s.area===de.area);
  const longe=s=>s.area===certo.area?Math.hypot(s.x-certo.x,s.y-certo.y):1e6;
  const l=(aqui.length?aqui:base).slice().sort((a,b)=>longe(b)-longe(a));
  return l[r()*Math.min(3,l.length)|0].i;
}
