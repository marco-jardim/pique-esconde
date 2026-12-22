/* Sprites das mini-missões. Provisório: só caixas coloridas no tamanho final. */
import {Bmp} from './bmp.js';

const cx=(w,h,c)=>new Bmp(w,h).rect(0,0,w,h,c);
const fr=(n,w,h,c)=>Array.from({length:n},()=>cx(w,h,c));
export const MISS={
  narrador:{frames:{voando:fr(2,38,38,'#6b4bd0'),falando:fr(2,38,38,'#6b4bd0'),festa:fr(2,38,38,'#6b4bd0')}},
  formiga:{frames:{parada:fr(1,16,12,'#8a3a24'),andando:fr(2,16,12,'#8a3a24')}},
  formigueiro:{frames:{parado:fr(1,46,32,'#a86a3d'),festa:fr(2,46,32,'#a86a3d')}},
  besouroVermelho:{frames:{parado:fr(1,18,16,'#e8483f'),andando:fr(2,18,16,'#e8483f')}},
  besouroAzul:{frames:{parado:fr(1,18,16,'#3aa0e0'),andando:fr(2,18,16,'#3aa0e0')}},
  besouroAmarelo:{frames:{parado:fr(1,18,16,'#ffd23f'),andando:fr(2,18,16,'#ffd23f')}},
  florVermelha:{frames:{parada:fr(1,24,30,'#e8483f'),festa:fr(2,24,30,'#e8483f')}},
  florAzul:{frames:{parada:fr(1,24,30,'#3aa0e0'),festa:fr(2,24,30,'#3aa0e0')}},
  florAmarela:{frames:{parada:fr(1,24,30,'#ffd23f'),festa:fr(2,24,30,'#ffd23f')}},
  tatu:{frames:{parado:fr(1,28,22,'#d98a3a'),correndo:fr(2,28,22,'#d98a3a'),bola:fr(4,20,20,'#d98a3a'),tchau:fr(2,28,24,'#d98a3a')}},
  argola:{frames:{girando:fr(4,16,18,'#ffd23f')}},
  robozinho:{frames:{triste:fr(1,26,30,'#7f8fa8'),feliz:fr(2,26,30,'#5ff0ff'),tchau:fr(2,28,32,'#5ff0ff')}},
  luzVermelha:{frames:{apagada:fr(1,32,32,'#7d2a24'),acesa:fr(1,32,32,'#ff5a5a')}},
  luzAzul:{frames:{apagada:fr(1,32,32,'#1f4f78'),acesa:fr(1,32,32,'#5ff0ff')}},
  luzAmarela:{frames:{apagada:fr(1,32,32,'#8a6a1c'),acesa:fr(1,32,32,'#ffd23f')}},
  rodaP:{frames:{parada:fr(1,16,16,'#5b6071')}},
  rodaM:{frames:{parada:fr(1,24,24,'#5b6071')}},
  rodaG:{frames:{parada:fr(1,34,34,'#5b6071')}},
  pegada:{frames:{parada:fr(1,14,12,'#8a6a34')}},
  ninho:{frames:{vazio:fr(1,48,28,'#c9a066'),festa:fr(2,48,40,'#9be07a')}},
  cristal:{frames:{apagado:fr(1,20,28,'#7d8394'),aceso:fr(2,20,28,'#5ff0ff')}}
};
const CACHE={};
// como surprise(): {frames:{estado:[canvas]}}
export function miss(id){
  if(!CACHE[id]){const f=MISS[id].frames;CACHE[id]={frames:Object.fromEntries(Object.entries(f).map(([k,l])=>[k,l.map(b=>b.canvas())]))}}
  return CACHE[id];
}
