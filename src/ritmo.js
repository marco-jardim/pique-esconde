/* O jogo se ajusta sozinho: o perfil (S.ritmo) e o que ele liga. Nada disto aparece para a criança.
   Sem DOM: roda no Node. */
import {clamp} from './util.js';

// uma novidade por partida terminada, nesta ordem
export const NOVIDADES=['gracas','frutas','surpresas','disfarce','missoes','noite','grandes'];
export const JANELA=5,MEDIO=2;
// degraus do pique-esconde: tamanho do mapa, quantos esconderijos, casas a mais ou a menos e a primeira pista (s)
export const GRAUS=[
  {tamanho:.9,esconderijos:.7,casas:-1,dica:8},
  {tamanho:.95,esconderijos:.85,casas:-1,dica:10},
  {tamanho:1,esconderijos:1,casas:0,dica:13},
  {tamanho:1.08,esconderijos:1.15,casas:0,dica:17},
  {tamanho:1.15,esconderijos:1.3,casas:1,dica:22}
];

export const novo=()=>({tudo:false,partidas:0,grau:1,ult:[],gosto:{},vistas:[]});
// quem já jogava antes: tudo apresentado e dificuldade média
export const antigo=()=>({...novo(),partidas:NOVIDADES.length,grau:MEDIO,vistas:[...NOVIDADES]});
// temSalvo: já havia algo guardado neste aparelho
export function carregar(salvo,temSalvo){
  if(!salvo||typeof salvo!=='object')return temSalvo?antigo():novo();
  const n=v=>Number.isFinite(v)?v:0;
  return{tudo:!!salvo.tudo,partidas:Math.max(0,n(salvo.partidas)|0),grau:clamp(Number.isFinite(salvo.grau)?salvo.grau|0:MEDIO,0,GRAUS.length-1),
    ult:Array.isArray(salvo.ult)?salvo.ult.slice(-JANELA):[],gosto:{...salvo.gosto},
    vistas:Array.isArray(salvo.vistas)?salvo.vistas.filter(id=>NOVIDADES.includes(id)):[]};
}

export const ligado=(r,id)=>!r||r.tudo||r.partidas>NOVIDADES.indexOf(id);
// a primeira novidade ligada que ainda não estreou e que cabe na tela de agora
export const pendente=(r,cabe)=>r.tudo?null:NOVIDADES.find(id=>ligado(r,id)&&!r.vistas.includes(id)&&cabe(id))||null;
export function viu(r,id){if(!r.vistas.includes(id))r.vistas.push(id)}

/* ---- dificuldade: amostra {s: segundos procurando, q: palpites/esconderijos, a: ajudas, d: desistiu} */
export function nota(a){
  if(a.d||a.s>=100||a.q>=.7||a.a>=4)return-1;
  return a.s<=35&&a.q<=.35&&a.a<=1?1:0;
}
// sobe ou desce no máximo um degrau, e só na direção da partida que acabou
export function desempenho(r,amostra){
  r.ult=[...r.ult,amostra].slice(-JANELA);
  if(r.ult.length<2)return;
  const media=r.ult.reduce((s,a)=>s+nota(a),0)/r.ult.length,agora=nota(amostra);
  if(agora>0&&media>=.5)r.grau=Math.min(GRAUS.length-1,r.grau+1);
  else if(agora<0&&media<=-.4)r.grau=Math.max(0,r.grau-1);
}

/* ---- gosto: i inicia, t termina, a abandona (cedo pesa o dobro), r recusa a oferta */
export function marcar(r,id,ev,cedo=false){
  const g=r.gosto[id]||(r.gosto[id]={i:0,t:0,a:0,r:0});
  g[ev]+=ev==='a'&&!cedo?.5:1;
}
export function peso(r,id){
  let p=1;
  for(const k of id==='labirinto'?[id,'lab']:[id]){const g=r?.gosto[k];if(g)p+=.2*g.t-.35*g.a-.15*g.r}
  return clamp(p,.4,2.5);
}

export function terminar(r,modo,amostra=null){
  r.partidas++;marcar(r,modo,'t');
  if(amostra)desempenho(r,amostra);
}
// o que a geração da fase recebe; a mesma semente com o mesmo ajuste dá o mesmo mapa
export function ajuste(r){
  const g=GRAUS[r.grau],grandes=ligado(r,'grandes');
  return{...g,casas:grandes?g.casas:0,faseMax:grandes?99:1};
}
// a fase sorteada passa pelo ritmo; na estreia, a noite e o mapa grande aparecem com certeza
export function dosar(r,lv){
  const estreia=id=>!r.tudo&&ligado(r,id)&&!r.vistas.includes(id),aj=ajuste(r);
  if(estreia('grandes'))aj.faseMin=2;
  return{...lv,night:ligado(r,'noite')&&(lv.night||estreia('noite')),ajuste:aj};
}
// o adulto recomeça do zero: só o que o jogo aprendeu; as opções e o nome ficam
export function recomecar(S){
  S.ritmo=novo();
  for(const k of['maze','mazeProg','plat','turma','nivel'])delete S[k];
}
