/* Mini-missões do Professor Besouro: quando oferecer, qual, onde nascem as coisas e o progresso.
   Sem DOM: roda no Node. */
import {encosta} from './alcance.js';
import {mulberry,shuffle} from './util.js';
import {bounds,overlap} from './world.js';
import {obstaculos} from './surprises.js';
import {ANIMALS} from './sprites/chars.js';
import {gerarLab,tamanhoLab,caminho,visivel,planejar,TEMAS_LAB} from './maze.js';
import {gerarLetra,limparNome,nomeDaLetra} from './letras.js';
import {gerarQuantos,gerarPedras,gerarTraco} from './numeros.js';

export const MISSOES=['formigas','besouros','tatu','robozinho','rodas','sombra','pegadas','cristais','labirinto','letra','nome','quantos','pedras','traco'];
// fora de circulação: não são oferecidas nem contam no álbum; a lógica continua aqui
export const FORA=['nome','traco','robozinho'];
export const ATIVAS=MISSOES.filter(id=>!FORA.includes(id));
const PESO_LAB=2.5;                                          // o labirinto sai cerca de duas vezes mais
export const PAINEL=new Set(['robozinho','rodas','sombra','labirinto','letra','quantos','pedras','traco']);   // cabem em qualquer lugar, até dentro de casa
export const NOMES={formigas:'FORMIGAS PERDIDAS',besouros:'BESOUROS E FLORES',tatu:'CORRIDA DO TATU-BOLA',robozinho:'LUZES DO ROBOZINHO',
  rodas:'RODAS DO CAMINHÃO',sombra:'SOMBRA DO LAGARTÃO',pegadas:'PEGADAS DO FILHOTE',cristais:'CRISTAIS DO HERÓI',
  labirinto:'LABIRINTO',letra:'LETRA DO BICHINHO',nome:'O NOME',quantos:'QUANTOS SÃO',pedras:'PEDRAS DO LAGO',traco:'PONTINHOS'};
export const PROPOSTA={
  labirinto:'Um caminho cheio de voltas! Vamos?',
  letra:'Vamos brincar com as letras?',
  nome:'As letras do nome se espalharam! Vamos juntar?',
  quantos:'Vamos contar os bichinhos?',
  pedras:'Um laguinho! Vamos pular nas pedras?',
  traco:'Vamos desenhar com os pontinhos?',
  formigas:'Umas formigas se perderam! Vamos levar para o formigueiro?',
  besouros:'Meus amigos querem flores! Leva cada besouro na flor da mesma cor?',
  tatu:'O tatu-bola quer correr! Vamos pegar as argolas?',
  robozinho:'O robozinho está triste. Vamos repetir as luzes dele?',
  rodas:'O caminhão perdeu as rodas! Toca da menor para a maior?',
  sombra:'Olha essa sombra! De quem será?',
  pegadas:'Olha, pegadas de filhote! Vamos seguir?',
  cristais:'Os cristais apagaram! Vamos acender?'
};

/* ------------------------------------------------------------- concordância */
const NUMS=['um','dois','três','quatro','cinco','seis','sete','oito','nove','dez'];
export const COISAS={
  formiga:{um:'formiga',varios:'formigas',fem:true},
  besouro:{um:'besouro',varios:'besouros',fem:false},
  argola:{um:'argola',varios:'argolas',fem:true},
  cristal:{um:'cristal',varios:'cristais',fem:false}
};
export const numero=(n,fem=false)=>fem&&n<3?['uma','duas'][n-1]:NUMS[n-1];
export function frase(n,coisa){
  const c=COISAS[coisa],t=numero(n,c.fem);
  return t[0].toUpperCase()+t.slice(1)+' '+(n===1?c.um:c.varios);
}
export function festejo(m){
  switch(m.id){
    case'formigas':return frase(m.formigas.length,'formiga')+'!';
    case'besouros':return frase(3,'besouro')+' nas flores!';
    case'tatu':return frase(m.argolas.length,'argola')+'! Que corrida!';
    case'cristais':return frase(3,'cristal')+' acesos!';
    case'pegadas':return'Achamos o ninho!';
    case'robozinho':return'O robozinho ficou feliz!';
    case'rodas':return'O caminhão virou um robô!';
    case'labirinto':return'Chegamos!';
    case'letra':return'Você achou as letras!';
    case'nome':return'Você montou o nome!';
    case'quantos':return'Você contou direitinho!';
    case'pedras':return'Você atravessou o lago!';
    case'traco':return'Que desenho lindo!';
    default:return'Você descobriu!';
  }
}

/* ----------------------------------------------------------------- gatilho */
export const MAXIMO=3,SEM_PROGRESSO=12;
export const mkGatilho=()=>({t:0,erros:0,feitas:0,espera:40,limite:4});
export function stepGatilho(g,dt){g.t+=dt}
export function palpiteErradoEm(g){g.erros++}
// livre: procurando de verdade, sem cena, transição, checagem, pista ou missão
export const deveOferecer=(g,livre)=>!!livre&&g.feitas<MAXIMO&&(g.t>=g.espera||g.erros>=g.limite);
export function adiar(g){g.t=0;g.erros=0}
export function concluir(g){adiar(g);g.feitas++;g.espera=60;g.limite=5}

// labs: quantos labirintos já saíram; até o segundo, ele ainda vale como novidade
// gosto: quanto a criança gosta de cada uma (ritmo.js)
export function escolher({dentro=false,figurinhas=[],ultima=null,labs=2,r=Math.random,gosto=()=>1}={}){
  const todas=ATIVAS.filter(id=>(!dentro||PAINEL.has(id))&&id!==ultima);
  const novas=todas.filter(id=>!figurinhas.includes(id)||(id==='labirinto'&&labs<2)),l=novas.length?novas:todas;
  // alterna entre missão de mapa e de painel, quando dá
  const outras=ultima?l.filter(id=>PAINEL.has(id)!==PAINEL.has(ultima)):[],fim=outras.length?outras:l;
  const peso=id=>(id==='labirinto'?PESO_LAB:1)*gosto(id);
  let k=r()*fim.reduce((s,id)=>s+peso(id),0);
  return fim.find(id=>(k-=peso(id))<0)??fim[fim.length-1];
}

/* ---------------------------------------------------- objetivos do labirinto */
export const prontoLab=m=>m.objetivo==='chave'?m.temChave:m.objetivo!=='frutas'||m.colhidas.length===m.frutas.length;
// a casa que se procura agora: a chave, a frutinha mais perto ou a saída
export function metaLab(m){
  if(m.objetivo==='chave'&&!m.temChave)return m.chave;
  const faltam=m.frutas.filter(c=>!m.colhidas.includes(c));
  if(!faltam.length)return m.fim;
  return faltam.map(c=>[caminho(m.lab,m.pos,c).length,c]).sort((a,b)=>a[0]-b[0])[0][1];
}

// [passos feitos, total]
export function progresso(m){
  switch(m.id){
    case'formigas':return[m.n,m.formigas.length];
    case'tatu':return[m.n,m.argolas.length];
    case'pegadas':return[m.n,m.pegadas.length];
    case'besouros':case'cristais':return[m.n,3];
    case'robozinho':return[m.rodada,3];
    case'rodas':return[m.postas,3];
    case'nome':return[m.n,m.letras.length];
    case'pedras':return[m.n,m.total];
    case'traco':return[m.n,m.pontos.length];
    case'labirinto':{
      const fim=m.pos===m.fim&&prontoLab(m)?1:0;
      if(m.objetivo==='chave')return[(m.temChave?1:0)+fim,2];
      if(m.objetivo==='frutas')return[m.colhidas.length+fim,m.frutas.length+1];
      return[fim,1];
    }
    default:return[m.rodada,m.rodadas.length];
  }
}

/* ------------------------------------------------------------ onde nascem */
export const RAIO=270,RAIO_MAX=360;
// [largura, altura] com folga sobre o desenho
export const TAM={formiga:[18,14],formigueiro:[50,36],besouro:[22,18],flor:[28,34],argola:[20,22],pegada:[18,16],ninho:[52,44],cristal:[24,32],letra:[22,26]};
export const caixa=(tipo,p)=>({x0:p.x-TAM[tipo][0]/2,x1:p.x+TAM[tipo][0]/2,y0:p.y-TAM[tipo][1],y1:p.y+2});

function campo(world,from,ocupados,r){
  const a=world.areas[0],b=bounds(a),busy=[...obstaculos(world).slice(1),...ocupados],todos=[];
  for(let y=b.y0+2;y<=b.y1-2;y+=5)for(let x=b.x0+10;x<=b.x1-10;x+=5){
    const d=Math.hypot(x-from.x,y-from.y);if(d>=34&&d<=RAIO_MAX)todos.push({x,y,d});
  }
  shuffle(todos,r);
  const livre=(tipo,p)=>{const c=caixa(tipo,p);return!busy.some(z=>overlap(c,z))};
  const usar=(tipo,p)=>{busy.push(caixa(tipo,p));return{x:p.x,y:p.y}};
  // espalhado: perto primeiro; num canto apertado o raio cresce e a distância entre as coisas diminui
  function solto(tipo,feitos){
    for(const raio of[RAIO,RAIO_MAX])for(let gap=56;gap>=0;gap=gap>7?gap/2:gap-8){
      const p=todos.find(p=>p.d<=raio&&livre(tipo,p)&&feitos.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>=gap));
      if(p){const q=usar(tipo,p);feitos.push(q);return q}
    }
    return null;
  }
  // trilha: cada passo continua mais ou menos na mesma direção
  function trilha(tipo,n,de,ate){
    const l=[];let ant=from,ang=r()*Math.PI*2;
    for(let i=0;i<n;i++){
      let melhor=null,nota=1e9;
      for(const p of todos){
        const d=Math.hypot(p.x-ant.x,p.y-ant.y);if(p.d>RAIO||d<de)continue;
        const giro=Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-ant.y,p.x-ant.x)-ang),Math.cos(Math.atan2(p.y-ant.y,p.x-ant.x)-ang)));
        const s=giro*30+Math.max(0,d-ate)*3+r()*6;
        if(s<nota&&livre(tipo,p)){nota=s;melhor=p}
      }
      const q=melhor?usar(tipo,melhor):solto(tipo,l.slice());if(!q)break;
      ang=Math.atan2(q.y-ant.y,q.x-ant.x);l.push(q);ant=q;
    }
    return l;
  }
  return{solto,trilha};
}

export const CORES=['vermelho','azul','amarelo'];
export const TAMANHOS=['P','M','G'];
export const SOMBRAS=['cano','lagartao','caminhao','ovo','heroi',...ANIMALS];

// devolve a missão pronta, ou null se não couber no mapa
export function gerar(id,{seed=0,world=null,from=null,ocupados=[],nivel=1,nome='GATO',objetivo='fim',tema=null,retrato=false}={}){
  const r=mulberry(seed^0x2b7e1516),m={id};
  if(id==='labirinto'){
    const[w,h]=tamanhoLab(nivel,retrato),lab=gerarLab(seed,w,h);
    Object.assign(m,{lab,pos:0,fim:w*h-1,rastro:[0],carga:r()*3|0,temChave:false,colhidas:[]},planejar(lab,seed,objetivo,nivel));
    m.tema=tema||TEMAS_LAB[r()*TEMAS_LAB.length|0];
    return m;
  }
  if(id==='letra'){m.rodadas=gerarLetra(r,nivel);m.rodada=0;return m}
  if(id==='quantos'){m.rodadas=gerarQuantos(r,nivel);m.rodada=0;return m}
  if(id==='pedras')return Object.assign(m,gerarPedras(r,nivel));
  if(id==='traco')return Object.assign(m,gerarTraco(r,nivel));
  if(id==='robozinho'){m.seqs=[2,3,3].map(n=>Array.from({length:n},()=>r()*3|0));m.rodada=0;m.pos=0;return m}
  if(id==='rodas'){
    do{m.ordem=shuffle(TAMANHOS.slice(),r)}while(m.ordem.join('')==='PMG');
    m.postas=0;return m;
  }
  if(id==='sombra'){
    const alvos=['lagartao',shuffle(SOMBRAS.filter(s=>s!=='lagartao'),r)[0]];
    m.rodadas=alvos.map(alvo=>({alvo,opcoes:shuffle([alvo,...shuffle(SOMBRAS.filter(s=>s!==alvo),r).slice(0,2)],r),fora:[]}));
    m.rodada=0;return m;
  }
  const C=campo(world,from,ocupados,r),feitos=[],n3=tipo=>Array.from({length:3},()=>C.solto(tipo,feitos));
  if(id==='formigas'){
    m.formigueiro=C.solto('formigueiro',feitos);const n=3+(r()*3|0);
    m.formigas=Array.from({length:n},()=>C.solto('formiga',feitos));m.n=0;
    if(!m.formigueiro||m.formigas.includes(null))return null;
    m.formigas=m.formigas.map(p=>({...p,segue:false}));
  }else if(id==='besouros'){
    const flores=n3('flor'),bes=n3('besouro');
    if(flores.includes(null)||bes.includes(null))return null;
    const ordem=shuffle(CORES.slice(),r);
    m.flores=flores.map((p,i)=>({...p,cor:CORES[i],feito:false}));
    m.besouros=bes.map((p,i)=>({...p,cor:ordem[i],feito:false}));
    m.leva=null;m.bateu=null;m.n=0;
  }else if(id==='tatu'){
    const n=8+(r()*3|0),l=C.trilha('argola',n,30,60);if(l.length<n)return null;
    m.argolas=l.map(p=>({...p,got:false}));m.n=0;
  }else if(id==='pegadas'){
    const n=5+(r()*3|0),l=C.trilha('pegada',n,28,48);
    m.ninho=C.solto('ninho',l.slice(-1));
    if(l.length<n||!m.ninho)return null;
    m.pegadas=l;m.n=0;
  }else if(id==='cristais'){
    const l=n3('cristal');if(l.includes(null))return null;
    m.cristais=l.map(p=>({...p,aceso:false}));m.n=0;
  }else if(id==='nome'){
    const l=[...(limparNome(nome)||'GATO')].map(c=>{const p=C.solto('letra',feitos);return p&&{...p,c,pega:false}});
    if(l.includes(null))return null;
    m.letras=l;m.n=0;
  }else return null;
  return m;
}
// tudo o que a missão põe no mapa, com o tipo de cada coisa
export function itensDe(m){
  const t=(tipo,l=[])=>l.map(p=>({...p,tipo}));
  return[...t('formigueiro',m.formigueiro?[m.formigueiro]:[]),...t('formiga',m.formigas),...t('flor',m.flores),...t('besouro',m.besouros),
    ...t('argola',m.argolas),...t('pegada',m.pegadas),...t('ninho',m.ninho?[m.ninho]:[]),...t('cristal',m.cristais),...t('letra',m.letras)];
}

/* ---------------------------------------------------------------- progresso */
const FEM={vermelho:'vermelha',azul:'azul',amarelo:'amarela'};

// o jogador está em p (lado de fora): devolve o que aconteceu, em ordem
export function tocar(m,p){
  const ev=[];
  if(m.id==='formigas'){
    for(const f of m.formigas)if(!f.segue&&encosta(p,f,18)){f.segue=true;m.n++;ev.push({ev:'pegou',n:m.n,fala:numero(m.n,true)})}
    if(m.n===m.formigas.length&&encosta(p,m.formigueiro,34,28))ev.push({ev:'fim'});
  }else if(m.id==='besouros'){
    if(!m.leva){const b=m.besouros.find(b=>!b.feito&&encosta(p,b,18));if(b){m.leva=b.cor;ev.push({ev:'pegou',cor:b.cor})}}
    const flor=m.flores.find(f=>encosta(p,f,22,24));
    if(!flor)m.bateu=null;
    else if(m.leva===flor.cor){
      m.besouros.find(b=>b.cor===flor.cor).feito=true;flor.feito=true;m.leva=null;m.n++;ev.push({ev:'certo',cor:flor.cor,n:m.n});
      if(m.n===3)ev.push({ev:'fim'});
    }else if(m.leva&&m.bateu!==flor.cor){m.bateu=flor.cor;ev.push({ev:'errado',fala:'Hum, procure a flor '+FEM[m.leva]+'!'})}
  }else if(m.id==='tatu'){
    for(const a of m.argolas)if(!a.got&&encosta(p,a,20)){a.got=true;m.n++;ev.push({ev:'pegou',n:m.n})}
    if(m.n===m.argolas.length)ev.push({ev:'fim'});
  }else if(m.id==='pegadas'){
    if(m.n<m.pegadas.length){if(encosta(p,m.pegadas[m.n],19,4)){m.n++;ev.push({ev:'pegou',n:m.n})}}
    else if(encosta(p,m.ninho,34,20))ev.push({ev:'fim'});
  }else if(m.id==='cristais'){
    for(const c of m.cristais)if(!c.aceso&&encosta(p,c,20,24)){c.aceso=true;m.n++;ev.push({ev:'pegou',n:m.n})}
    if(m.n===3)ev.push({ev:'fim'});
  }else if(m.id==='nome'){
    const l=m.letras[m.n];
    if(l&&encosta(p,l,20)){l.pega=true;m.n++;ev.push({ev:'pegou',n:m.n,fala:nomeDaLetra(l.c)})}
    if(m.n===m.letras.length)ev.push({ev:'fim'});
  }
  return ev;
}
// próximo passo: um ponto do mapa ou, nos painéis, o botão certo
export function alvo(m,p={x:0,y:0}){
  const prox=l=>l.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  switch(m.id){
    case'formigas':return prox(m.formigas.filter(f=>!f.segue))||m.formigueiro;
    case'besouros':return m.leva?m.flores.find(f=>f.cor===m.leva):prox(m.besouros.filter(b=>!b.feito))||null;
    case'tatu':return prox(m.argolas.filter(a=>!a.got))||null;
    case'pegadas':return m.pegadas[m.n]||m.ninho;
    case'cristais':return prox(m.cristais.filter(c=>!c.aceso))||null;
    case'robozinho':return m.rodada<3?m.seqs[m.rodada][m.pos]:null;
    case'rodas':return TAMANHOS[m.postas]??null;
    case'nome':return m.letras[m.n]||null;
    case'pedras':return m.n<m.total?m.n+1:null;
    case'traco':return m.n<m.pontos.length?m.n:null;
    case'labirinto':return m.pos===m.fim&&prontoLab(m)?null:caminho(m.lab,m.pos,metaLab(m))[1];
    default:return m.rodadas[m.rodada]?.alvo??null;
  }
}
// painéis: a criança apertou k. Devolve 'certo', 'rodada' (próxima parte), 'fim' ou 'errado'
export function apertar(m,k){
  if(alvo(m)===null)return'fim';
  if(m.id==='robozinho'){
    if(k!==alvo(m)){m.pos=0;return'errado'}
    if(++m.pos<m.seqs[m.rodada].length)return'certo';
    m.pos=0;return++m.rodada<3?'rodada':'fim';
  }
  if(m.id==='rodas'){
    if(k!==alvo(m))return'errado';
    return++m.postas<3?'certo':'fim';
  }
  if(m.id==='pedras'||m.id==='traco'){
    if(k!==alvo(m))return'errado';
    m.n++;return alvo(m)===null?'fim':'certo';
  }
  if(m.id==='labirinto'){
    const l=visivel(m.lab,m.pos,k);if(!l)return'errado';
    let andou=false;
    for(const c of l){
      if(c===m.porta&&!m.temChave)break;                    // porta trancada: para antes dela
      m.pos=c;andou=true;if(!m.rastro.includes(c))m.rastro.push(c);
      if(c===m.chave)m.temChave=true;
      if(m.frutas.includes(c)&&!m.colhidas.includes(c))m.colhidas.push(c);
      if(c===m.fim&&prontoLab(m))return'fim';
    }
    return andou?'certo':'errado';
  }
  const q=m.rodadas[m.rodada];
  if(k!==q.alvo){if(!q.fora.includes(k))q.fora.push(k);return'errado'}
  return++m.rodada<m.rodadas.length?'rodada':'fim';
}

/* ------------------------------------------------------------- ajuda forte */
// quais esconderijos errados o narrador já procura: até metade, nunca o certo, sobrando pelo menos 2
// hid: um índice, ou a lista deles quando há vários escondidos
export function ajudaForte(spots,hid,r=Math.random){
  const tem=[].concat(hid),abertos=spots.filter(s=>!s.checked),errados=abertos.filter(s=>!tem.includes(s.i));
  const n=Math.max(0,Math.min(errados.length>>1,abertos.length-2));
  return shuffle(errados.map(s=>s.i),r).slice(0,n);
}
