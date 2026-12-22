import {OL} from '../util.js';
import {Bmp} from './bmp.js';

/* ------------------------------------------------------------ personagens */
export const BODY=[
  '.oaaaaaaaaaaaao.',
  '.oaaaaaaaaaaaao.',
  '.oaaheaaaaheaao.',
  '.oaaeeaaaaeeaao.',
  '.oacallllllacao.',
  '.oaaallnnllaaao.',
  '..oaaallllaaao..',
  '...oooooooooo...',
  '....oaallaao....',
  '...oaaallaaao...',
  '...oaoallaoao...',
  '....ooallaoo....',
  '....oaaooaao....',
  '...oaaaooaaao...',
  '...oooo..oooo...'];
export const CHARS={
  gato:{nome:'GATO',top:[
    '................',
    '..oo........oo..',
    '.oapo......opao.',
    '.oaapo....opaao.',
    '.oaaaooooooaaao.'],
    pal:{o:OL,a:'#f2a03d',b:'#c8742a',l:'#fff1d6',p:'#f7a8b8',n:'#e86a7a',c:'#f7a8b8',e:OL,h:'#ffffff'}},
  coelho:{nome:'COELHO',top:[
    '...oo......oo...',
    '..oapo....opao..',
    '..oapo....opao..',
    '..oapo....opao..',
    '.ooaaooooooaaoo.'],
    pal:{o:OL,a:'#f4f4f8',b:'#c9c9dd',l:'#ffffff',p:'#f7a8b8',n:'#e86a7a',c:'#f9b9c6',e:OL,h:'#8fd0ff'}},
  urso:{nome:'URSO',top:[
    '................',
    '................',
    '..ooo......ooo..',
    '.oapao....oapao.',
    '.oaaaooooooaaao.'],
    pal:{o:OL,a:'#a86a3d',b:'#7d4a28',l:'#e8c9a0',p:'#e8c9a0',n:'#3a2418',c:'#d88a70',e:OL,h:'#ffffff'}},
  cachorro:{nome:'CACHORRO',top:[
    '................',
    '................',
    '................',
    '..oooooooooooo..',
    '.obbaaaaaaaabbo.'],
    head:[
    'obbbaaaaaaaabbbo',
    'obbbaaaaaaaabbbo',
    'obbaheaaaaheabbo',
    'obbaeeaaaaeeabbo',
    '.oocallllllacoo.'],
    pal:{o:OL,a:'#ecd09a',b:'#8a5a34',l:'#fff6e2',p:'#f7a8b8',n:'#3a2418',c:'#f2a59a',e:OL,h:'#ffffff'}},
  robo:{nome:'ROBÔ',blink:'b',top:[
    '.......rr.......',
    '.......rr.......',
    '.......oo.......',
    '..oooooooooooo..',
    '.oaaaaaaaaaaaao.'],
    head:[
    '.oaaaaaaaaaaaao.',
    '.oabbbbbbbbbbao.',
    '.oabhhbbbbhhbao.',
    '.oabhhbbbbhhbao.',
    '.oabbbbbbbbbbao.',
    '.oaaaaaaaaaaaao.',
    '..oaallllllaao..'],
    pal:{o:'#1c2238',a:'#b8c4d6',b:'#2a3550',l:'#7f8fa8',h:'#5ff0ff',r:'#ff5a5a',n:'#7f8fa8',c:'#b8c4d6',e:'#2a3550'}},
  dino:{nome:'DINO',top:[
    '.......oo.......',
    '....oooppooo....',
    '....oppppppo....',
    '...ooaaaaaaoo...',
    '..oaaaaaaaaaao..'],
    head:[                                                              // corpo inteiro, com o rabinho
    '.oaaaaaaaaaaaao.',
    '.oaaaaaaaaaaaao.',
    '.oaaheaaaaheaao.',
    '.oaaeeaaaaeeaao.',
    '.oacallllllacao.',
    '.oaaalnllnlaaao.',
    '..oaaallllaaao..',
    '...oooooooooo...',
    '....oaallaao..oo',
    '...oaaallaaaoopo',
    '...oaoallaoaoaao',
    '....ooallaoooo..',
    '....oaaooaao....',
    '...oaaaooaaao...',
    '...oooo..oooo...'],
    pal:{o:OL,a:'#5cc24a',l:'#e4f7a8',p:'#f2a03d',n:'#2a7d3b',c:'#f7a8b8',e:OL,h:'#ffffff'}},
  formiga:{nome:'FORMIGA',top:[                                         // anteninhas de bolinha
    '.ooo........ooo.',
    '.olao......olao.',
    '.oaao......oaao.',
    '..oooo....oooo..',
    '...ooooaaoooo...'],
    head:[                                                              // cabeção, cinturinha e bumbum
    '.oaaaaaaaaaaaao.',
    '.oallaaaaaaaaao.',
    '.oaaheaaaaheaao.',
    '.oaaeeaaaaeeaao.',
    '.oacaeaaaaeacao.',
    '.oaaaaeeeeaaaao.',
    '..oaaaaaaaaaao..',
    '...oooooooooo...',
    '......obbo......',
    '..ooooaaaaoooo..',
    '.oaaoaallaaoaao.',
    '..oooallllaooo..',
    '....oaallaao....',
    '...obbooooobbo..',
    '..oooo....oooo..'],
    pal:{o:OL,a:'#b8432a',b:'#7d2a1c',l:'#e8805a',c:'#f7a8b8',e:OL,h:'#ffffff'}},
  besouro:{nome:'BESOURO',top:[                                        // chifrinho no meio
    '....ooo..ooo....',
    '....oppooppo....',
    '..oo.oppppo.oo..',
    '...oo.oppo.oo...',
    '...ooooppoooo...'],
    head:[                                                              // casco azul brilhante
    '.oassaaaaaaaaao.',
    '.oasaaaaaaaaaao.',
    '.oahheaaaahheao.',
    '.oaheeaaaaheeao.',
    '.oacaeaaaaeacao.',
    '.oaaaaeeeeaaaao.',
    '..oaaaaaaaaaao..',
    '..oooooooooooo..',
    '.oassaaooaaaabo.',
    'oassaaaooaaaaabo',
    'oasaaaaooaaaaabo',
    'obaaaaaooaaaabbo',
    '.oobaaaooaaaboo.',
    '...obboooobbo...',
    '...oooo..oooo...'],
    pal:{o:OL,a:'#2f7fe8',b:'#2350a8',s:'#bfe3ff',h:'#ffffff',p:'#8fd0ff',c:'#f7a8b8',e:OL}}
};
export const ANIMALS=['gato','coelho','urso','cachorro','dino','formiga','besouro'];
export const SPR={};
export function buildChars(){
  for(const k in CHARS){
    const C=CHARS[k];
    const rows=C.top.concat(BODY).map(r=>r.split(''));
    if(C.head)C.head.forEach((r,i)=>{rows[5+i]=r.split('')});
    const cp=()=>rows.map(r=>r.slice());
    const step=(side)=>{const m=cp();const a=side?8:0;                 // levanta um pé
      for(let x=a;x<a+8;x++){m[17][x]=m[18][x];m[18][x]=m[19][x];m[19][x]='.'}return m};
    const blink=cp();for(let x=0;x<16;x++)if('he'.includes(blink[7][x]))blink[7][x]=C.blink||'a';
    const cover=cp();                                                   // mãos nos olhos
    for(const x0 of[3,9]){for(let x=x0;x<x0+4;x++){cover[6][x]='o';cover[9][x]='o';cover[7][x]='a';cover[8][x]='a'}
      cover[7][x0-1]='o';cover[8][x0-1]='o';cover[7][x0+4]='o';cover[8][x0+4]='o'}
    const mk=m=>Bmp.from(m.map(r=>r.join('')),C.pal).canvas();
    const f0=mk(rows);
    SPR[k]={f:[f0,mk(step(0)),mk(step(1))],blink:mk(blink),cover:mk(cover),nome:C.nome};
    SPR[k].url=f0.toDataURL();SPR[k].coverUrl=SPR[k].cover.toDataURL();
  }
}
