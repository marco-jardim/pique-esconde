/* Poses do robô trapalhão, feitas a partir do mesmo desenho do robô de chars.js. Sem DOM. */
import {Bmp} from './bmp.js';
import {CHARS,BODY} from './chars.js';

const C=CHARS.robo,P=C.pal;
function base(){
  const rows=C.top.concat(BODY);
  C.head.forEach((r,i)=>{rows[5+i]=r});
  return rows.map(r=>r.split(''));
}
const bmp=m=>Bmp.from(m.map(r=>r.join('')),P);
function blit(dst,src,x,y){
  for(let j=0;j<src.h;j++)for(let i=0;i<src.w;i++){const c=src.get(i,j);if(c)dst.set(x+i,y+j,c)}
  return dst;
}
// gira 90 graus no sentido horário
function girar(b){
  const n=new Bmp(b.h,b.w);
  for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)n.d[x*n.w+(n.w-1-y)]=b.d[y*b.w+x];
  return n;
}
/* ---- rosto: os olhos ficam nas linhas 7 e 8, colunas 4-5 e 10-11 */
function olhos(m,cima,baixo){
  for(const x of[4,10])for(let k=0;k<2;k++){m[7][x+k]=cima[k];m[8][x+k]=baixo[k]}
  return m;
}
const olhar=d=>{const m=olhos(base(),'bb','bb');for(const y of[7,8])for(const x of[4,10])for(let k=0;k<2;k++)m[y][x+k+d]='h';return m};
const fechados=()=>olhos(base(),'bb','hh');
const tonto=f=>f?olhos(base(),'bh','hb'):olhos(base(),'hb','bh');
// empurra para o lado tudo que está acima da linha "ate"
function inclinar(m,dx,ate=12){
  const b=new Bmp(22,20),a=bmp(m);
  for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const c=a.get(x,y);if(c)b.set(x+3+(y<ate?dx:0),y,c)}
  return b;
}
// braço com mão, com o próprio contorno
function braco(w,h){return new Bmp(w,h).rect(0,0,w,h,P.a).outline(P.o)}
function danca(f){
  const b=inclinar(f?olhos(base(),'hh','bb'):base(),f?1:-1,15);
  blit(b,braco(2,6),f?17:1,f?7:8);
  blit(b,braco(4,1),f?2:15,14);
  return b.trim();
}
function abraco(){
  const b=inclinar(olhos(base(),'hh','bb'),0);
  blit(b,braco(5,2),0,12);blit(b,braco(5,2),15,12);
  return b.trim();
}
// sem as pernas: o corpo assenta sobre os pés
const sentado=m=>m.filter((_,y)=>y<15||y>17);
function bandeira(f){
  const b=new Bmp(30,24);
  blit(b,bmp(sentado(base())),0,7);
  b.rect(19,2,1,19,P.o);
  const pano=new Bmp(9,6);
  for(let x=0;x<9;x++)pano.rect(x,(x+(f?3:0))%6<3?0:1,1,5,'#ffffff');
  blit(b,pano.outline(P.o),19,f?2:1);
  blit(b,braco(3,2),14,17);
  return b.trim();
}
function moita(){
  const b=new Bmp(18,11);
  b.ell(4,6,4,4,'#3fa34a').ell(9,4,5,4,'#3fa34a').ell(14,6,3,3,'#3fa34a').rect(1,6,16,3,'#3fa34a');
  b.ell(8,3,2,1,'#9be07a').ell(14,5,1,1,'#9be07a').set(4,5,'#9be07a').set(11,7,'#1f7a32').set(5,8,'#1f7a32');
  return b.fin();
}
function arbusto(){
  const b=new Bmp(22,23);
  blit(b,bmp(base()),3,3);
  const m=moita();
  blit(b,m,11-Math.ceil(m.w/2),0);
  return b.trim();
}
function pe(f){
  const m=olhos(base(),'bb','hh'),a=f?8:0;
  for(let x=a;x<a+8;x++){m[17][x]=m[18][x];m[18][x]=m[19][x];m[19][x]='.'}
  return inclinar(m,f?2:-2,15).trim();
}
function atchim(){
  const m=fechados();
  for(let y=0;y<3;y++)m[y].fill('.');
  m.splice(13,1);
  return bmp(m).trim();
}

export const POSES={
  olhaE:()=>bmp(olhar(-1)).trim(),
  olhaD:()=>bmp(olhar(1)).trim(),
  dorme:()=>inclinar(fechados(),1).trim(),
  tontoA:()=>inclinar(tonto(0),-1).trim(),
  tontoB:()=>inclinar(tonto(1),1).trim(),
  atchim,
  espiaE:()=>inclinar(olhar(-1),-3,13).trim(),
  espiaD:()=>inclinar(olhar(1),3,13).trim(),
  dancaA:()=>danca(0),
  dancaB:()=>danca(1),
  abraco,
  sentado:()=>bmp(sentado(base())).trim(),
  bandeiraA:()=>bandeira(0),
  bandeiraB:()=>bandeira(1),
  arbusto,
  peA:()=>pe(0),
  peB:()=>pe(1),
  caido:()=>girar(bmp(tonto(0))).trim(),
  rola0:()=>bmp(tonto(0)).trim(),
  rola1:()=>girar(bmp(tonto(1))).trim(),
  rola2:()=>girar(girar(bmp(tonto(0)))).trim(),
  rola3:()=>girar(girar(girar(bmp(tonto(1))))).trim()
};

// objetos das trapalhadas
export const PROPS={
  antena:()=>bmp(base().slice(0,3)).trim(),
  banana:()=>new Bmp(12,8).ell(6,5,5,1,'#ffd23f').rect(5,1,2,4,'#ffd23f').set(5,0,'#8a5a34').set(2,6,'#fff6e2').set(9,6,'#fff6e2').fin(),
  pedra:()=>new Bmp(14,12).ell(7,7,6,4,'#8f96a8').ell(5,5,2,1,'#c3c9d6').set(9,9,'#6c7286').set(4,9,'#6c7286').fin(),
  chave:()=>new Bmp(10,9).ell(2,2,2,2,'#ffd23f').ell(2,6,2,2,'#ffd23f').rect(4,3,6,3,'#ffd23f').set(2,2,'#b8860b').set(2,6,'#b8860b').fin()
};

/* ---- ícones dos balões, 9 x 9 */
const PAL={k:P.o,w:'#ffffff',y:'#ffd23f',r:'#e8483f',g:'#3fa34a',b:'#3aa0e0',m:'#8a5a34',s:'#8f96a8'};
const ART={
  duvida:['..bbbbb..','.bb...bb.','......bb.','.....bb..','....bb...','....bb...','.........','....bb...','....bb...'],
  susto:['...rrr...','...rrr...','...rrr...','...rrr...','....r....','....r....','.........','...rrr...','...rrr...'],
  nota:['...kkkkk.','...kkkkk.','...k...k.','...k...k.','...k...k.','.kkk.kkk.','kkkkkkkk.','.kk...kk.','.........'],
  coracao:['.rr...rr.','rrrr.rrrr','rwrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....','.........'],
  estrela:['....y....','...yyy...','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],
  sono:['bbbbb....','...b.....','..b......','.b.......','bbbbbbbbb','......b..','.....b...','....b....','....bbbbb'],
  banana:['......m..','.....yy..','.....yy..','....yyy..','y..yyyy..','yyyyyyy..','.yyyyy...','..yyy....','.........'],
  bateria:['...kkk...','.kkkkkkk.','.k.....k.','.k.....k.','.k.....k.','.k.....k.','.krrrrrk.','.krrrrrk.','.kkkkkkk.'],
  atchim:['.........','..sss....','.sssss.s.','sssssss..','.sssss.ss','..sss....','.......s.','.........','.........'],
  borboleta:['rr..k..rr','rrr.k.rrr','ryrrkrryr','rrrrkrrrr','.rrrkrrr.','.bbbkbbb.','.bbbkbbb.','..bbkbb..','.........'],
  pe:['.........','..kkk....','..kbk....','..kbk....','..kbk....','..kbbkkk.','.kbbbbbbk','.kkkkkkkk','.........'],
  folha:['......ggg','....ggggg','...gggwgg','..gggwggg','..ggwgggg','..gwgggg.','..wgggg..','.m.......','m........'],
  bandeira:['kwwwww...','kwwwwwww.','kwwwwwww.','kkkwwwww.','k..kkwww.','k....kkk.','k........','k........','kk.......'],
  riso:['..yyyyy..','.yyyyyyy.','yykyyykyy','ykykykyky','yyyyyyyyy','ykkkkkkky','yykrrrkyy','.yykkkyy.','..yyyyy..']
};
export const ICONES=Object.keys(ART);
export const icone=nome=>Bmp.from(ART[nome],PAL);
