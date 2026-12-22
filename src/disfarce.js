/* Regras do disfarce: que objeto virar, a atenção do robô e quando ele descobre. Sem DOM: roda no Node. */
import {mulberry} from './util.js';
import {roteiro} from './robo.js';
import {caixa,maisPerto} from './alcance.js';

export const LARGURA_MAX=40,VEL=.45;                    // px do objeto; fração da velocidade normal
export const AVISO=1,OLHA=[1.2,2.2],SOLTO=[3.5,6];      // segundos: aviso, olhando e distraído
export const PRIMEIRA=5,DEPOIS=5.5,DUR_PSIU=6;          // folga no começo, depois de um susto e depois do psiu
export const TOLERANCIA=.35;                            // tempo para soltar o dedo quando ele começa a olhar
export const PEGADAS=3,MAX_PSIUS=3;
export const CORTE_DISF=70,LIMITE_DISF=85;              // no corte ele desiste (mesmo investigando); o final cabe até o limite
export const IDA_MAX=5;                                 // caminho até ela no final; passou disso, ele aparece ao lado
export const FIM_DESISTE=[1.2,2.6],FIM_DESCOBRE=[.7,.6,2.4];   // pausas de cada final, depois de chegar

const CASAS=new Set(['casinha','cabana']);
export const serve=s=>s.w<=LARGURA_MAX&&!CASAS.has(s.type);

// o objeto ao alcance; longe de todos, o pequeno mais comum do cenário (lá fora)
export function escolherDisfarce(spots,a){
  const perto=maisPerto(a,spots.filter(s=>s.area===a.area&&serve(s)).map(s=>({t:s,caixa:caixa(s),x:s.x,y:s.y})));
  if(perto)return perto.type;
  const n=new Map();
  for(const s of spots)if(s.area===0&&serve(s))n.set(s.type,{type:s.type,w:s.w,q:(n.get(s.type)?.q||0)+1});
  return[...n.values()].sort((p,q)=>q.q-p.q||p.w-q.w)[0]?.type||'caixa';
}

/* ---- atenção: distraido -> aviso -> olhando -> distraido */
const entre=(r,[a,b])=>a+r()*(b-a);
export function mkAtencao(seed){return{r:mulberry((seed^0xd15f)>>>0),fase:'distraido',t:0,dura:PRIMEIRA,olhadas:0}}
// devolve 'aviso', 'olhar' ou 'distraido' quando a fase muda
export function passoAtencao(a,dt){
  a.t+=dt;if(a.t<a.dura)return null;
  a.t=0;
  if(a.fase==='distraido'){a.fase='aviso';a.dura=AVISO;return'aviso'}
  if(a.fase==='aviso'){a.fase='olhando';a.dura=entre(a.r,OLHA);a.olhadas++;return'olhar'}
  a.fase='distraido';a.dura=entre(a.r,SOLTO);return'distraido';
}
export function distrair(a,s){a.fase='distraido';a.t=0;a.dura=s??entre(a.r,SOLTO)}

/* ---- flagrante: só conta andando enquanto ele olha, uma vez por olhada */
export const mkRegras=()=>({pegadas:0,olhada:0});
export function flagrante(g,a,andando){
  if(!andando||a.fase!=='olhando'||a.t<TOLERANCIA||g.olhada===a.olhadas||g.pegadas>=PEGADAS)return null;
  g.olhada=a.olhadas;g.pegadas++;
  return g.pegadas>=PEGADAS?'descobriu':'confundiu';
}

export function maisProximo(spots,pos){
  const d=s=>(s.area===pos.area?0:1e6)+Math.hypot(s.x-pos.x,s.y-pos.y);
  return spots.reduce((m,s)=>d(s)<d(m)?s:m);
}
// o roteiro do robô trapalhão, sem esconderijo certo: nunca acha; o esconderijo perto dela só serve de referência
export function planoDisfarce({world,pos,seed,de}){
  const ref=maisProximo(world.areas.flatMap(a=>a.spots),pos).i;
  return{ref,...roteiro({world,hid:ref,seed,acha:false,de})};
}
