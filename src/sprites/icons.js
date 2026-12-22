/* --------------------------------- ícones dos botões e das pistas (sem ler) */
import {OL,mkCanvas} from '../util.js';
import {Bmp} from './bmp.js';
import {SPR} from './chars.js';
import {FRUIT} from './fruits.js';

const PAL={o:OL,y:'#ffd23f',w:'#ffffff',g:'#3fa34a',l:'#9be07a',r:'#e8483f',b:'#2f8fd8',m:'#8a5a34',c:'#9aa1b0',s:'#fff6e2'};
export const ICON_ROWS={
  lampada:['...yyyyy...','..ywwyyyy..','.ywwyyyyyy.','.ywyyyyyyy.','.yyyyyyyyy.','..yyyyyyy..','...yyyyy...','...ccccc...','...ccccc...','....ccc....'],
  som:['.....c.....','....cc...b.','...ccc.b..b','cccccc..b.b','cccccc..b.b','cccccc..b.b','...ccc.b..b','....cc...b.','.....c.....'],
  mudo:['.....c.....','....cc.....','...ccc.....','cccccc.r..r','cccccc..rr.','cccccc..rr.','...ccc.r..r','....cc.....','.....c.....'],
  trocar:['.......b...','.......bb..','.bbbbbbbbb.','.......bb..','...g...b...','..gg.......','.ggggggggg.','..gg.......','...g.......'],
  casa:['.....r.....','....rrr....','...rrrrr...','..rrrrrrr..','.rrrrrrrrr.','rrrrrrrrrrr','.sssssssss.','.sbbsssmms.','.sbbsssmms.','.sssssssms.'],
  arvore:['....ggg....','..ggllggg..','.gllgggggg.','.glgggggggg','ggggggggggg','.ggggggggg.','..ggggggg..','....mmm....','....mmm....','...mmmmm...'],
  t0:['.bbb...bbb.','b...b.b...b','b....b....b','b...b.b...b','.bbb...bbb.'],
  t180:['.......ggggg...','.....ggggggggg.','....ggglgggggg.','...gggglggggggg','..ggggglllllggg','...ggggggglgggg','llo.ggggggggg..','llllllggggg....','l.ll.l.........'],
  t90:['.......gg..','.....ggggg.','.....gglggg','llo..ggglg.','llllll.gg..','l.ll.l.....'],
  missoes:['..o.....o..','...o...o...','...ooooo...','..owowowo..','rrooooooorr','rrbbbobbbrr','.rbbbobbbr.','.rbbbobbbr.','..bbbobbb..','...bbobb...'],
  seguir:['yo.......','yyyo.....','yyyyyo...','yyyyyyyo.','yyyyyo...','yyyo.....','yo.......']
};
export const ICONS={};
const fin=(rows,pal=PAL)=>Bmp.from(rows,pal).fin();
// duas cabecinhas lado a lado
function dupla(a,b){
  const c=mkCanvas(33,14),x=c.getContext('2d');
  [a,b].forEach((k,i)=>x.drawImage(SPR[k].f[0],0,0,16,14,i*17,0,16,14));
  return c.toDataURL();
}
export function buildIcons(){
  for(const k in ICON_ROWS)ICONS[k]=fin(ICON_ROWS[k]).canvas().toDataURL();
  ICONS.semDica=fin(ICON_ROWS.lampada).dark().canvas().toDataURL();
  ICONS.semMissoes=fin(ICON_ROWS.missoes).dark().canvas().toDataURL();
  ICONS.dois=dupla('gato','coelho');ICONS.robo=dupla('gato','robo');
  ICONS.frutas=FRUIT.maca.url;
  const c=mkCanvas(FRUIT.maca.img.width,FRUIT.maca.img.height),x=c.getContext('2d');
  x.globalAlpha=.35;x.drawImage(FRUIT.maca.img,0,0);x.globalAlpha=1;x.fillStyle=PAL.r;
  for(let i=1;i<c.width-1;i++){x.fillRect(i,i,2,1);x.fillRect(c.width-2-i,i,2,1)}
  ICONS.semFrutas=c.toDataURL();
}
// mancha grande de tinta, para a pista de cor
const manchas={};
export function mancha(hex){
  if(!manchas[hex]){
    const b=new Bmp(20,18).ell(9,9,7,6,hex).ell(4,6,3,3,hex).ell(14,5,3,3,hex).ell(15,12,3,3,hex).ell(6,13,3,3,hex).ell(17,1,1,1,hex);
    manchas[hex]=b.fin().canvas().toDataURL();
  }
  return manchas[hex];
}
