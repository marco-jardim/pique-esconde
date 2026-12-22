/* Todas as frases que o jogo fala (para pré-gravar em áudio). O nome digitado pelo adulto é falado
   letra por letra, com os nomes de letras listados aqui. Sem DOM: roda no Node. */
import {MISSOES,NOMES,PROPOSTA,CORES,festejo,numero} from './missions.js';
import {SURPRISES} from './sprites/surprises.js';
import {TRAITS} from './sprites/traits.js';
import {FRUTAS,parabens} from './fruits.js';
import {DENTRO} from './clues.js';
import * as ROBO from './robo-falas.js';
import {ALFABETO,BICHOS_LETRA,NOME_BICHO,nomeDaLetra,pergunta} from './letras.js';

export const AGORA='Agora é você!';
export const DEMO={
  formigas:'Toque na formiga e leve ao formigueiro!',
  besouros:'Leve o besouro na flor da mesma cor!',
  tatu:'Corra e pegue as argolas!',
  robozinho:'Olhe as luzes e toque igual!',
  rodas:'Toque da roda menor para a maior!',
  sombra:'Toque em quem faz essa sombra!',
  pegadas:'Siga as pegadas até o ninho!',
  cristais:'Encoste nos cristais para acender!',
  labirinto:'Leve pelo caminho até o fim!',
  letra:'Toque na letra do bichinho!',
  nome:'Junte as letras na ordem!',
  quantos:'Conte os bichinhos e toque no número!',
  pedras:'Pise nas pedras na ordem!',
  traco:'Siga os pontinhos com o dedo!'
};
export const FIXAS={
  menu:'Escolha como brincar!',config:'Escolha como quer o jogo!',escolher:'Escolha seu bichinho!',outro:'Agora o outro! Escolha seu bichinho!',
  fechar:'Feche os olhos!',chamar:'Chama quem vai procurar!',contando:'Estou contando!',esconder:'Vai se esconder!',procure:'Agora procure!',
  deNovo:'Vamos brincar de novo?',album:'Olha as suas figurinhas!',voce:'Achei você!',achou:'Achou!',vou:'Lá vou eu!',desisto:'Desisto! Cadê você?',
  ganhou:'Você ganhou!',tempo:'Acabou o tempo! Olha eu aqui!',tudoBem:'Tudo bem! Até já!',procurei:'Procurei nesses para você!',
  muitoBem:'Muito bem!',quase:'Quase! Olha de novo, bem devagar.',isso:'Isso!',figurinha:'Figurinha nova!',pular:'Aperte aqui para pular!',
  contar:'Vamos contar juntos!'
};
export const OPCOES={
  hints:['Dicas ligadas!','Dicas desligadas!'],sound:['Som ligado!','Som desligado!'],fruits:['Frutas ligadas!','Frutas desligadas!'],
  missions:['Missões ligadas!','Missões desligadas!']
};
export const TEMPO_FALA={0:'Sem tempo!',180:'Tempo grande!',90:'Tempo pequeno!'};
export const DISFARCE={virei:'Virei um disfarce!',estatua:'Estátua!'};
// "Cadê todo mundo?"; o nome de cada achado e o número saem em sequência, das falas que já existem
export const TURMA={
  nome:'Cadê todo mundo?',olha:'Olha a turma toda!',ja:'Já! Corre, turma!',praLa:'Olha! É pra lá!',
  todos:'Achou todo mundo!',danca:'Vamos dançar!',tempo:'Acabou o tempo! Olha a turma aqui!'
};
// chefão: olhos, cocegas, risinho e rende são na voz do lagartão; as outras, da narradora
export const CHEFAO={
  chegou:'Olha quem chegou!',olhos:'Adivinha onde eu vou me esconder!',procura:'Procure o lagartão!',
  cocegas:'Hahaha! Que cosquinha!',risinho:'Hihihi! Estou pertinho!',rende:'Você me achou! Vem escorregar!',
  festa:'Que escorregador divertido!',figurinha:'O lagartão rei!'
};
export const COR_FALA={vermelho:'Vermelho!',azul:'Azul!',amarelo:'Amarelo!'};
// modos do menu; chave, frutas e escuro também são os nomes dos objetivos do labirinto
export const MODOS={
  lab:'Vamos aos labirintos!',plat:'Vamos pular!',chave:'Pegue a chave e abra a porta!',frutas:'Junte as frutinhas e ache a saída!',
  escuro:'Está escuro! Siga o vaga-lume!',achouChave:'Achou a chave!',maisUm:'Mais um!',salinha:'Uma salinha de moedas!',
  bandeira:'Bandeirinha!',arco:'Olha o arco-íris!'
};

// o jogo se ajustando: as opções do adulto e a estreia do que ainda não tinha fala
export const RITMO={
  poucos:'Novidades aos poucos!',tudo:'Tudo liberado!',zero:'Vamos começar de novo!',
  surpresas:'Olha, tem surpresa!',noite:'Olha, ficou de noite!',grandes:'Agora o lugar é bem grande!'
};

export function todasAsFalas(){
  const l=[AGORA,...Object.values(RITMO),...Object.values(DEMO),...Object.values(FIXAS),...Object.values(OPCOES).flat(),...Object.values(TEMPO_FALA),...Object.values(COR_FALA),...Object.values(DISFARCE),...Object.values(TURMA),...Object.values(CHEFAO),...Object.values(ROBO),...Object.values(MODOS)];
  l.push(...Object.values(PROPOSTA),...Object.values(NOMES).map(n=>n.toLowerCase()));
  for(let n=1;n<=10;n++)l.push(numero(n),numero(n,true));
  for(const id of MISSOES){
    const tamanhos=id==='formigas'?[3,4,5]:id==='tatu'?[8,9,10]:[0];
    for(const n of tamanhos)l.push(festejo({id,formigas:{length:n},argolas:{length:n}}));
  }
  const fem={vermelho:'vermelha',azul:'azul',amarelo:'amarela'};
  for(const c of CORES)l.push('Hum, procure a flor '+fem[c]+'!');
  for(const s of Object.values(SURPRISES))l.push(s.fala);
  for(const[tipo,t]of Object.entries(TRAITS))l.push('Estou '+(DENTRO.has(tipo)?'dentro de ':'atrás de ')+t.fala+'!');
  l.push('Estou dentro de uma casa!','Estou do lado de fora!');
  for(const k of Object.keys(FRUTAS))for(let n=1;n<=5;n++)l.push(parabens(k,n));
  l.push(...[...ALFABETO,'Ç'].map(nomeDaLetra),...Object.keys(BICHOS_LETRA).map(pergunta),...Object.values(NOME_BICHO));
  return[...new Set(l)];
}
