/* -------------------------------------------- cor de cada objeto (pistas faladas) */
// A cor é a que uma criança pequena diria ao ver o desenho.
const FEM={vermelho:'vermelha',azul:'azul',verde:'verde',amarelo:'amarela',laranja:'laranja',marrom:'marrom',cinza:'cinza',branco:'branca',rosa:'rosa'};
const HEX={vermelho:'#e8483f',azul:'#2f8fd8',verde:'#3fa34a',amarelo:'#ffd23f',laranja:'#f2a03d',marrom:'#8a5a34',cinza:'#9aa1b0',branco:'#ffffff',rosa:'#f7a8b8'};
const BY_COLOR={
  vermelho:['barraca','casinha','cogumelo','guardasol','presente','cortina','casaVermelha','caixaCorreio','morangoGigante','joaninha','casaCogumelo'],
  azul:['barracaAzul','cabana','bauBrinquedos','casaAzul','carro','regador'],
  verde:['arvore','arbusto','arbustoFlor','palmeira','pinheiro','cacto','sofa','planta','samambaia','banca','arbustoPraca','folhaGigante','trevo'],
  amarelo:['arvoreAmarela','feno','castelo','mesa','cabanaPalha','onibus','botaBorracha'],
  laranja:['arvoreOutono','arbustoOutono','pedraVermelha','vaso','poltrona','tendaGrande','lixeira','vasoTombado'],
  marrom:['arbustoSeco','tronco','troncoNeve','barril','caixa','barco','bau','armario','estante','cesto','chale','troncoOco','pinha','formigueiroGrande'],
  cinza:['pedra','pedraNeve','poco','caverna','pedraMusgo'],
  branco:['monteNeve','boneco','iglu','banheira','geladeira','ossada'],
  rosa:['cama','predio','ovoGigante','florGigante']
};
export const TRAITS={};
for(const[cor,tipos]of Object.entries(BY_COLOR))for(const t of tipos)TRAITS[t]={cor,hex:HEX[cor],fala:'uma coisa '+FEM[cor]};
