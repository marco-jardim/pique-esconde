/* Graças dos esconderijos: o que cada um faz quando é procurado. Só dados e sorteio, sem DOM: roda no Node.
   A coreografia (mexe, jeito e parte) é desenhada por graca-cena.js. */
import {mulberry} from './util.js';

export const MEXES=['nada','treme','pula','estica','danca','rola','gira','soluco','levanta'];
export const JEITOS=['mola','salta','espia','flutua','escorrega','voa','circula','anda','quica','cai','chafariz','bandeira','janelas','teclas','chapeu','tartaruga','pes','encaixa'];
export const PARTES=['bolha','brilho','gota','fumaca','nota','arcoiris','farol','estrela','folha'];
export const CURTA=.8;                                  // versão do robô

/* bicho: [jeito, desenho da variante 0, desenho da variante 1, quantos]
   parte: [tipo, cores da variante 0, cores da variante 1, quantas]
   som: [frequência, quando, duração, deslize, timbre] */
const f=(tipos,dur,mexe,bichos,parte,som)=>({tipos:tipos.split(' '),dur,mexe,bichos,parte,som});
const FOLHAS=['#3fa34a','#6cc65a'],OURO=['#ffd23f','#fff6e2'];
export const FAMILIAS={
  pinguim:f('geladeira',1.6,'treme',[['escorrega','pinguim','pinguimGorro']],['brilho',['#bfe3ff','#ffffff'],['#8fd0ff','#ffffff'],10],[[880,0,.1,.6],[660,.12,.1],[990,.3,.4,.4,'sine']]),
  bolhas:f('banheira',1.8,'estica',[['flutua','patinho','peixe']],['bolha',['#8fd0ff','#bfe3ff'],['#f7a8b8','#fbc4d0'],14],[[520,0,.08,2,'sine'],[640,.14,.08,2,'sine'],[760,.3,.08,2,'sine'],[900,.5,.09,2,'sine'],[1100,.75,.1,2,'sine']]),
  rolaBarril:f('barril',1.5,'rola',[['salta','sapinho','ratinho']],['estrela',OURO,['#f7a8b8','#ffffff'],4],[[150,0,.16,.8],[170,.2,.16,.8],[150,.4,.16,.8],[190,.8,.16,1.2],[170,1,.16,1.2]]),
  palhaco:f('bau presente',1.6,'pula',[['mola','palhaco','palhacoAzul']],['brilho',['#ffd23f','#ff5a5a','#5ff0ff'],['#f7a8b8','#9be07a','#ffffff'],14],[[200,0,.3,4,'sine'],[800,.3,.12,.7,'sine'],[700,.45,.12,1.4,'sine'],[1047,.65,.2]]),
  roupas:f('armario',1.6,'treme',[['cai','camisa','camisaAzul',3],['cai','meia','meiaVerde',2]],null,[[700,0,.1,.7],[590,.12,.1,.7],[494,.24,.1,.7],[415,.36,.1,.7],[830,.6,.2,1.3]]),
  gatinho:f('cama',1.8,'estica',[['espia','gatinho','gatinhoCinza']],['fumaca',['#bfe3ff','#ffffff'],['#fbc4d0','#ffffff'],4],[[520,0,.45,1.6,'sine'],[830,.45,.5,.55,'sine']]),
  quique:f('sofa poltrona',1.5,'estica',[['quica','coelhinho','sapinho']],['estrela',OURO,['#8fd0ff','#ffffff'],3],[[196,0,.2,2.6],[220,.45,.2,2.6],[262,.9,.25,2.6]]),
  fantasma:f('cortina barraca barracaAzul',1.7,'danca',[['flutua','fantasma','fantasmaRosa']],['brilho',['#ffffff','#bfe3ff'],['#fbc4d0','#ffffff'],8],[[392,0,.3,1.5,'sine'],[587,.3,.3,.8,'sine'],[698,.65,.4,1.2,'sine']]),
  dancaCacto:f('cacto planta',1.7,'danca',[['flutua','flor','florAzul']],['nota',['#2b1b2e','#e8483f'],['#2b1b2e','#2f8fd8'],4],[[392,0],[494,.18],[440,.36],[587,.54],[523,.72],[659,.9,.25]]),
  frutas:f('arvore arvoreAmarela',1.8,'treme',[['cai','maca','laranja',4],['anda','esquilo','passarinho']],['folha',FOLHAS,['#f2a03d','#ffd23f'],8],[[660,0,.07],[554,.14,.07],[440,.28,.07],[370,.42,.07],[1175,.8,.06],[1319,.9,.08]]),
  esquilo:f('arvoreOutono',1.7,'treme',[['salta','esquilo','passarinho'],['cai','noz','bolota',3]],['folha',['#d9652a','#f2a03d'],['#e8483f','#ffd23f'],10],[[988,0,.05],[1175,.08,.05],[988,.16,.05],[1319,.28,.1],[440,.6,.08,.7],[370,.75,.08,.7]]),
  macaco:f('palmeira',1.7,'danca',[['flutua','macaco','passarinho'],['cai','coco','coco',2]],null,[[330,0,.1,1.6],[392,.15,.1,1.6],[523,.3,.14,1.6],[131,.75,.12,.6],[123,1,.12,.6]]),
  tartaruga:f('pedra pedraNeve pedraVermelha pedraMusgo',1.8,'levanta',[['tartaruga','cabecaVerde','cabecaMel'],['pes','pezinhoVerde','pezinhoMel',2]],['estrela',OURO,['#f7a8b8','#ffffff'],3],[[165,0,.2],[196,.3,.2],[220,.6,.2],[175,1,.35,1.3]]),
  atchim:f('cogumelo',1.4,'soluco',[],['brilho',['#ffd23f','#f7a8b8','#ffffff'],['#5ff0ff','#9be07a','#ffffff'],24],[[330,0,.18,1.3,'sine'],[392,.2,.18,1.3,'sine'],[900,.45,.2,.25,'square']]),
  peixe:f('poco',1.4,'estica',[['chafariz','peixe','peixeAzul']],['brilho',['#8fd0ff','#ffffff'],['#bfe3ff','#ffffff'],10],[[300,0,.3,4,'sine'],[1200,.35,.2,.7,'sine'],[500,.95,.25,.4,'sine']]),
  chapeu:f('boneco',1.5,'danca',[['chapeu','cartola','gorro']],['brilho',['#ffffff','#bfe3ff'],['#ffffff','#f7a8b8'],8],[[587,0,.12,1.5],[880,.2,.12],[740,.34,.12],[988,.52,.25]]),
  foca:f('iglu',1.6,'treme',[['escorrega','foca','focaBranca']],['brilho',['#ffffff','#bfe3ff'],['#ffffff','#8fd0ff'],8],[[311,0,.14,.7,'square'],[311,.2,.14,.7,'square'],[370,.42,.22,.8,'square']]),
  buzina:f('carro',1.3,'soluco',[['espia','cachorrinho','gatinho']],['farol',['#fff7a0'],['#ff9a85'],2],[[370,0,.14,0,'square'],[466,0,.14,0,'square'],[370,.24,.3,0,'square'],[466,.24,.3,0,'square']]),
  patinhos:f('onibus',1.7,'soluco',[['janelas','patinho','pintinho',4]],['nota',['#2b1b2e','#2f8fd8'],['#2b1b2e','#e8483f'],3],[[740,0,.08,.8],[784,.18,.08,.8],[740,.36,.08,.8],[880,.54,.12,.8],[988,.74,.2,.8]]),
  soluco:f('ovoGigante',1.6,'soluco',[['espia','dinoBebe','pintinho']],['estrela',OURO,['#9be07a','#ffffff'],4],[[440,0,.07,2.2],[494,.27,.07,2.2],[523,.54,.07,2.2],[880,.9,.15],[1175,1.08,.25]]),
  xilofone:f('ossada',1.6,'treme',[['teclas','osso','ossoRosa',5]],['nota',['#2b1b2e','#a86a3d'],['#2b1b2e','#d65a80'],3],[[523,.1],[587,.3],[659,.5],[784,.7],[880,.9],[1047,1.1,.3]]),
  arcoiris:f('regador',1.8,'levanta',[],['arcoiris',['#e8483f','#f2a03d','#ffd23f','#6cc65a','#4aa3ff'],['#f7a8b8','#ffc27a','#fbe88a','#9be07a','#8fd0ff'],5],[[1319,0,.05,0,'sine'],[1175,.1,.05,0,'sine'],[1047,.2,.05,0,'sine'],[523,.5,.2],[659,.7,.2],[784,.9,.2],[1047,1.1,.4]]),
  joaninha:f('joaninha',1.8,'soluco',[['circula','joaninhaVoa','abelha']],['estrela',['#f7a8b8','#ffffff'],OURO,3],[[220,0,.5,1.4,'sawtooth'],[294,.5,.5,1.3,'sawtooth'],[247,1,.5,.8,'sawtooth']]),
  castelo:f('castelo',1.7,'pula',[['bandeira','bandeira','bandeiraAzul']],['brilho',['#ffd23f','#ff5a5a','#ffffff'],['#5ff0ff','#ffd23f','#ffffff'],14],[[523,0,.14],[523,.16,.08],[659,.28,.14],[784,.46,.14],[1047,.66,.4]]),
  pirueta:f('vaso vasoTombado',1.2,'gira',[['flutua','florAzul','flor']],['brilho',['#f7a8b8','#ffffff'],OURO,8],[[440,0,.1,1.3],[554,.1,.1,1.3],[659,.2,.1,1.3],[880,.3,.1,1.3],[1109,.45,.2]]),
  matrioska:f('caixa',1.6,'pula',[['encaixa','caixaM','presenteM'],['encaixa','caixaP','presenteP'],['encaixa','caixinha','presentinho']],['estrela',OURO,['#f7a8b8','#ffffff'],3],[[392,0,.1,1.4],[587,.35,.1,1.4],[880,.7,.12,1.4],[1319,1,.2]]),
  orelhas:f('arbusto arbustoOutono arbustoSeco',1.4,'treme',[['espia','coelhinho','raposa']],['folha',FOLHAS,['#f2a03d','#d9652a'],10],[[1175,0,.05],[988,.07,.05],[1319,.14,.05],[587,.4,.15,1.6,'sine'],[784,.7,.2,1.3,'sine']]),
  borboletas:f('arbustoFlor arbustoPraca florGigante trevo',1.7,'estica',[['voa','borboleta','borboletaAzul',4]],['brilho',['#ffd23f','#ffffff'],['#f7a8b8','#ffffff'],8],[[1047,0,.08,0,'sine'],[1319,.12,.08,0,'sine'],[1568,.24,.08,0,'sine'],[1319,.36,.08,0,'sine'],[1760,.5,.3,0,'sine']]),
  coruja:f('pinheiro troncoOco',1.7,'treme',[['espia','coruja','corujaCinza']],['folha',['#ffffff','#bfe3ff'],FOLHAS,8],[[370,0,.3,.85,'sine'],[330,.45,.18,.9,'sine'],[330,.68,.4,.85,'sine']]),
  galinha:f('feno',1.6,'pula',[['salta','galinha','galinhaBranca'],['cai','ovinho','ovinho',3]],['folha',['#e0b63c','#f2d35a'],['#f2d35a','#fbe88a'],10],[[660,0,.07,1.2,'square'],[660,.12,.07,1.2,'square'],[660,.24,.07,1.2,'square'],[988,.4,.25,.7,'square']]),
  cachorrinho:f('casinha',1.4,'soluco',[['espia','cachorrinho','cachorrinhoBranco']],['fumaca',['#f7a8b8','#ffffff'],['#e8483f','#fbc4d0'],4],[[392,0,.1,.6,'square'],[523,.18,.1,.6,'square'],[392,.55,.1,.6,'square'],[523,.73,.12,.6,'square']]),
  fumaca:f('cabana',1.6,'soluco',[['espia','ursinho','coruja']],['fumaca',['#c3d3ea','#ffffff'],['#f7a8b8','#ffffff'],7],[[147,0,.25,1.3,'sine'],[175,.3,.25,1.3,'sine'],[196,.6,.25,1.3,'sine'],[784,1,.3,0,'sine']]),
  sapo:f('tronco troncoNeve',1.3,'treme',[['salta','sapinho','ratinho']],['estrela',['#9be07a','#ffffff'],OURO,3],[[147,0,.12,1.8,'square'],[131,.18,.12,1.8,'square'],[330,.5,.2,2.4]]),
  toupeira:f('monteNeve',1.4,'estica',[['espia','toupeira','toupeiraCinza']],['brilho',['#ffffff','#dbe6f5'],['#ffffff','#8fd0ff'],16],[[180,0,.15,2],[587,.3,.1],[740,.45,.1],[880,.6,.2]]),
  caranguejo:f('guardasol',1.6,'gira',[['anda','caranguejo','caranguejoLaranja',2]],null,[[1480,0,.03],[1480,.12,.03],[1480,.36,.03],[1480,.48,.03],[494,.7,.2,1.4]]),
  polvo:f('barco',1.7,'danca',[['flutua','polvo','polvoRoxo']],['bolha',['#8fd0ff','#ffffff'],['#bfe3ff','#ffffff'],7],[[98,0,.6,1,'sawtooth'],[440,.6,.12,1.8,'sine'],[554,.8,.12,1.8,'sine'],[659,1,.2,1.8,'sine']]),
  jornais:f('banca',1.5,'treme',[['voa','jornal','jornalRosa',4]],null,[[800,0,.06,.4,'sawtooth'],[900,.1,.06,.4,'sawtooth'],[700,.2,.06,.4,'sawtooth'],[1047,.5,.15],[784,.7,.2]]),
  tampa:f('lixeira',1.4,'pula',[['mola','tampa','tampa'],['espia','ratinho','gatinhoCinza']],['estrela',OURO,['#9be07a','#ffffff'],3],[[1100,0,.25,.5,'square'],[220,.3,.12,2],[1319,.65,.1],[1568,.8,.14]]),
  cartas:f('caixaCorreio',1.5,'soluco',[['voa','carta','cartaRosa',4]],['brilho',['#ffffff','#fff6e2'],['#f7a8b8','#ffffff'],6],[[988,0,.08],[1319,.1,.08],[988,.3,.08],[1319,.4,.08],[1568,.6,.25]]),
  lagarta:f('folhaGigante samambaia',1.8,'danca',[['anda','lagartinha','lagartinhaRosa']],['folha',FOLHAS,['#9be07a','#c8f08a'],6],[[262,0],[330,.25],[262,.5],[330,.75],[392,1,.3]]),
  formigas:f('morangoGigante',1.7,'estica',[['anda','formiguinha','formiguinhaVermelha',4]],['nota',['#2b1b2e','#b5352e'],['#2b1b2e','#2a7d3b'],3],[[523,0,.07],[523,.15,.07],[659,.3,.07],[659,.45,.07],[784,.6,.07],[784,.75,.07],[1047,.9,.25]]),
  pinha:f('pinha',1.4,'rola',[['salta','esquilo','ratinho'],['cai','bolota','noz',3]],null,[[247,0,.08,.8],[220,.15,.08,.8],[196,.3,.08,.8],[247,.7,.08,1.2],[294,.85,.1,1.2]]),
  poca:f('botaBorracha',1.4,'pula',[['chafariz','sapinho','patinho']],['gota',['#8fd0ff'],['#4aa3ff'],9],[[600,0,.1,.4,'sine'],[450,.15,.1,.4,'sine'],[300,.35,.25,3,'sine'],[700,.8,.2,.5,'sine']]),
  livros:f('estante',1.7,'treme',[['voa','livro','livroVerde',4]],['estrela',OURO,['#bfe3ff','#ffffff'],4],[[698,0,.12,.8],[880,.14,.12,.8],[1047,.28,.12,.8],[1397,.42,.3]]),
  brinquedos:f('bauBrinquedos',1.7,'pula',[['cai','bola','bolaAzul',3],['flutua','ursinho','dinoBebe']],['nota',['#2b1b2e','#2f8fd8'],['#2b1b2e','#e8483f'],3],[[784,0],[659,.14],[784,.28],[988,.42],[784,.56],[1175,.72,.25]]),
  fantoche:f('cesto',1.6,'treme',[['espia','fantoche','fantocheAzul']],['estrela',['#f7a8b8','#ffffff'],OURO,4],[[494,0,.1,1.5,'square'],[370,.14,.1,.7,'square'],[587,.3,.1,1.5,'square'],[440,.44,.2,.7,'square']]),
  ratinho:f('mesa',1.6,'pula',[['anda','ratinho','ratinhoBranco'],['cai','maca','laranja',2]],null,[[1568,0,.05],[1760,.08,.05],[1568,.16,.05],[1760,.24,.05],[294,.5,.1,.7],[1976,.8,.12]])
};

export const GRACAS={};
for(const[id,fam]of Object.entries(FAMILIAS))for(const tipo of fam.tipos)GRACAS[tipo]={id,dur:fam.dur,mexe:fam.mexe,bichos:fam.bichos,parte:fam.parte,som:fam.som};

// a semente da fase escolhe por qual das duas variantes começar; cada repetição troca
export const variante=(seed,i,vez=0)=>((mulberry((seed^Math.imul(i+1,0x9e3779b1))|0)()<.5?0:1)+vez)&1;
