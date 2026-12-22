/* Letras: nomes falados, nome digitado pelo adulto e a missão "qual é a letra". Sem DOM: roda no Node. */
import {shuffle} from './util.js';

export const ALFABETO='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const NOMES_LETRAS=['á','bê','cê','dê','é','efe','gê','agá','i','jota','cá','ele','eme','ene','ó','pê','quê','erre','esse','tê','u','vê','dáblio','xis','ípsilon','zê'];
const semAcento=c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const nomeDaLetra=c=>c==='Ç'?'cê cedilha':NOMES_LETRAS[ALFABETO.indexOf(semAcento(c).toUpperCase())]||'';
export const MAX_NOME=10;
// só letras, maiúsculas, no máximo 10
export const limparNome=t=>[...String(t||'').toLocaleUpperCase('pt-BR')].filter(c=>/\p{L}/u.test(c)&&nomeDaLetra(c)).slice(0,MAX_NOME).join('');
export const soletrar=t=>[...limparNome(t)].map(nomeDaLetra);

export const BICHOS_LETRA={gato:'G',coelho:'C',urso:'U',dino:'D',formiga:'F',besouro:'B',robo:'R'};
export const NOME_BICHO={gato:'gato',coelho:'coelho',urso:'urso',cachorro:'cachorro',dino:'dino',formiga:'formiga',besouro:'besouro',robo:'robô'};
const FEMININO=new Set(['formiga']);
export const pergunta=b=>'Qual é o '+nomeDaLetra(BICHOS_LETRA[b])+(FEMININO.has(b)?' de '+NOME_BICHO[b]:' de '+NOME_BICHO[b])+'?';
// no começo, as outras opções são letras de desenho bem diferente
const FACEIS=['O','X','I','L','T','A','M','S'];
export function gerarLetra(r,nivel=1){
  const bichos=shuffle(Object.keys(BICHOS_LETRA),r).slice(0,2);
  return bichos.map(bicho=>{
    const alvo=BICHOS_LETRA[bicho],banco=(nivel>1?[...ALFABETO]:FACEIS).filter(c=>c!==alvo);
    return{bicho,alvo,opcoes:shuffle([alvo,...shuffle(banco.slice(),r).slice(0,2)],r),fora:[]};
  });
}
