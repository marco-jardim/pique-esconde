/* Pistas faladas: saem direto do esconderijo de verdade, então nunca mentem. Sem DOM: roda no Node. */
export const PISTAS=['lugar','cor','espiar'];   // da que ajuda menos para a que ajuda mais
export const kindAt=n=>PISTAS[n%PISTAS.length];
// nestes o bichinho entra; nos outros ele fica atrás
export const DENTRO=new Set(['armario','barril','caixa','bau','bauBrinquedos','cesto','banheira','geladeira','barraca','barracaAzul','casinha','iglu','cabana','carro','onibus','troncoOco']);

export function makeClue(kind,world,spot,traits){
  const t=traits[spot.type];
  if(kind==='cor'&&t)return{kind,cor:t.cor,hex:t.hex,fala:'Estou '+(DENTRO.has(spot.type)?'dentro de ':'atrás de ')+t.fala+'!'};
  const casa=world.areas[spot.area].kind==='dentro';
  return{kind:'lugar',icon:casa?'casa':'arvore',fala:casa?'Estou dentro de uma casa!':'Estou do lado de fora!'};
}
