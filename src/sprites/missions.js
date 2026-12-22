/* Sprites das mini-missões. Quadros podem variar um pouco de tamanho: ancorar pela base, ao centro. */
import {OL,mulberry} from '../util.js';
import {Bmp} from './bmp.js';
import {SURPRISES} from './surprises.js';

const box=(b,x,y,w,h,c)=>b.rect(x,y,w,h,OL).rect(x+1,y+1,w-2,h-2,c);
const blob=(b,x,y,rx,ry,c)=>b.ell(x,y,rx+1,ry+1,OL).ell(x,y,rx,ry,c);
// olho grande com brilho
const eye=(b,x,y,w=2,h=3)=>b.rect(x,y,w,h,OL).set(x,y,'#ffffff');
const smile=(b,x,y,w,c=OL)=>b.rect(x+1,y+1,w-2,1,c).set(x,y,c).set(x+w-1,y,c);
const spark=(b,x,y,c='#ffffff')=>b.rect(x-1,y,3,1,c).rect(x,y-1,1,3,c);
const two=fn=>[fn(0),fn(1)];
const CONF=['#ff5a5a','#ffd23f','#5ff0ff','#9be07a','#f7a8b8'];

/* ---- Professor Besouro: rinoceronte roxo, de capa e óculos redondos */
function professor(mode,f){
  const b=new Bmp(36,36),m='#7a4fd6',l='#a988f0',d='#5a35a8';
  for(const x of[5.5,29.5]){const y=f?18:10;blob(b,x,y,5,8,'#bfe3ff');b.ell(x-1,y-2,2,5,'#eaf1fb').rect(x,y-4,1,9,'#8fd0ff')}
  for(let y=20;y<34;y++){const h=12+Math.round((y-20)*.35);b.rect(18-h,y,h*2,1,OL);if(y<33)b.rect(19-h,y,h*2-2,1,'#e8483f').rect(19-h,y,3,1,'#ff7a6a').rect(14+h,y,3,1,'#b5352e')}
  for(const x of[13,22])blob(b,x,33,3,1,d);
  blob(b,17.5,25,8,7,m);b.ell(17.5,27,5,5,'#d8c8ff').rect(14,27,8,1,'#b8a0ee').rect(15,30,6,1,'#b8a0ee').ell(12,23,2,3,l);
  blob(b,17.5,14,11,9,m);b.ell(12,9,4,2,l).ell(26,16,2,4,d);
  blob(b,17.5,5,2,3,l);blob(b,19,2,2,1,'#d8c8ff');
  for(const x of[12.5,22.5]){b.ell(x,14,5,5,OL).ell(x,14,4,4,'#ffd23f').ell(x,14,3,3,'#ffffff');
    if(mode==='festa')b.rect(x-1.5,13,4,1,OL).set(x-2,14,OL).set(x+2,14,OL);else eye(b,x-.5,13,3,3)}
  b.rect(17,13,2,1,'#e8a02e');
  b.ell(9,20,1.5,1,'#f7a8b8').ell(26,20,1.5,1,'#f7a8b8');
  blob(b,17.5,23,1,1,'#ffd23f');
  if(mode==='festa'||(mode==='falando'&&f))blob(b,17.5,21,3,2,'#d65a80'),b.rect(16,22,4,1,'#f7a8b8');
  else smile(b,14,20,8);
  const hand=(x,y)=>blob(b,x,y,2,2,l);
  if(mode==='festa'){hand(5,f?6:8);hand(30,f?8:6);
    [[1,1],[9,2],[28,1],[34,4],[2,30],[33,31],[1,12],[34,18]].forEach(([x,y],i)=>b.rect(x,y+(f?1:0),2,2,CONF[(i+f)%5]))}
  else if(mode==='falando'){hand(9,27);hand(29,f?22:24);b.rect(30,f?15:17,1,7,'#a86a3d');spark(b,30,f?14:16,'#ffd23f')}
  else{hand(9,26);hand(26,26)}
  return b.fin()}

/* ---- formiguinha de lacinho */
function ant(f){
  const b=new Bmp(14,10),m='#c0522e',l='#e8855a',d='#8a3a24';
  [2,5,8,11].forEach((x,i)=>{const k=f<0?0:(i+f)%2?1:-1;b.set(x,8,d).set(x+k,9,d)});
  b.ell(2.5,5.5,2.5,2,m).ell(2,4.5,1,.5,l).ell(6,6,1.2,1.2,d).ell(9.5,4.5,3.3,3,m).rect(8,2,2,1,l);
  for(const x of[8,11])b.rect(x,3,2,3,'#ffffff').rect(x+1,4,1,2,OL);
  b.set(8,6,'#f7a8b8').set(13,6,'#f7a8b8').set(10,7,OL).set(11,7,OL);
  b.set(9,1,d).set(8,0,d).set(12,1,d).set(13,0,d);
  b.set(5,1,'#f7a8b8').set(5,2,'#f7a8b8').set(6,2,'#ff5a8a').set(7,1,'#f7a8b8').set(7,2,'#f7a8b8');
  return b.fin()}

/* ---- formigueiro com portinha e bandeirinha */
function hill(f){
  const b=new Bmp(44,30),r=mulberry(11),festa=f>=0;
  b.ell(21.5,30,21,18,'#a86a3d').ell(17,26,13,11,'#c98a52').ell(14,20,5,3,'#e0a468');
  b.ell(36,30,6,10,'#7d4a28',true);
  for(let i=0;i<60;i++){const x=r()*44|0,y=13+r()*16|0;if(b.get(x,y))b.set(x,y,i%3?'#7d4a28':'#ecd09a')}
  b.cutBelow(30);
  b.rect(21,0,2,14,'#6b4226');
  const w=f===1?1:0;
  b.rect(23,1+w,6,6,'#e8483f').rect(29,2-w,5,5,'#e8483f').rect(23,1+w,6,1,'#ff9a85').rect(29,2-w,5,1,'#ff9a85').rect(26,3,3,2,'#fff6e2');
  b.ell(21.5,23,7,7,OL).rect(14,23,16,7,OL).ell(21.5,23,6,6,'#fff1d6').rect(15,23,14,7,'#fff1d6');
  if(festa){b.ell(21.5,23,5,5,'#3a2418').rect(16,23,12,7,'#3a2418');
    b.ell(21.5,25,4,4,'#c0522e');eye(b,19,23);eye(b,23,23);smile(b,20,27,4,'#fff6e2');
    [[3,6],[9,2],[14,9],[37,10],[41,3],[6,14],[39,17]].forEach(([x,y],i)=>b.rect(x,y+(f?2:0),2,2,CONF[(i+f)%5]))}
  else{b.ell(21.5,23,5,5,'#8a5a34').rect(16,23,12,7,'#8a5a34').rect(19,20,1,10,'#6b4226').rect(24,20,1,10,'#6b4226').rect(25,25,2,2,'#ffd23f')}
  b.rect(13,29,18,1,'#c3c9d4');
  return b.fin()}

/* ---- besouros de casco brilhante, cada cor com a sua forma */
const BUG={
  Vermelho:{m:'#e8483f',l:'#ff9a85',d:'#b5352e'},
  Azul:{m:'#3aa0e0',l:'#8fd0ff',d:'#2a6fb0'},
  Amarelo:{m:'#ffd23f',l:'#fbe88a',d:'#e8a02e'}
};
function bug(cor,f){
  const b=new Bmp(16,14),{m,l,d}=BUG[cor];
  b.set(5,1,OL).set(4,0,OL).set(10,1,OL).set(11,0,OL);
  const k=f<0?0:f?1:-1;
  for(const[x,s]of[[1,k],[4,-k],[11,k],[14,-k]])b.set(x,12,'#5a4a6a').set(x+s,13,'#5a4a6a');
  b.ell(7.5,6,7.5,4.5,m).rect(12,4,2,5,d).rect(2,9,12,1,d).rect(3,3,3,2,l).set(4,3,'#ffffff').rect(7,2,1,6,d);
  if(cor==='Vermelho')for(const[x,y]of[[2,6],[10,3],[12,7]])b.rect(x,y,2,2,'#fff6e2');
  else if(cor==='Azul')for(const x of[2,10,13])b.over(x,2,1,8,'#fff6e2');
  else for(const x of[1,10])b.rect(x,4,2,1,'#e8483f').rect(x+3,4,2,1,'#e8483f').rect(x,5,5,1,'#e8483f').rect(x+1,6,3,1,'#e8483f').set(x+2,7,'#e8483f');
  blob(b,7.5,10,4,2.5,'#6b4a7a');
  for(const x of[4,9]){b.rect(x,8,3,3,'#ffffff').rect(x+1,9,2,2,OL).set(x+1,9,'#ffffff')}
  b.set(4,11,'#f7a8b8').set(11,11,'#f7a8b8').rect(7,12,2,1,'#fff6e2');
  return b.fin()}

/* ---- flores das mesmas cores dos besouros */
function bloom(cor,f){
  const b=new Bmp(22,28),{m,l,d}=BUG[cor],festa=f>=0;
  b.rect(10,15,2,13,'#3fa34a').rect(11,15,1,13,'#2a7d3b');
  b.ell(6,23,4,2,'#3fa34a').ell(5,22,2,1,'#6cc65a').ell(15,21,4,2,'#3fa34a').ell(14,20,2,1,'#6cc65a');
  for(let i=0;i<6;i++){const a=(i/6-.25+(f===1?1/12:0))*Math.PI*2,x=10.5+Math.cos(a)*6,y=10+Math.sin(a)*6;
    blob(b,x,y,3.5,3.5,i>0&&i<4?d:m);b.ell(x-1,y-1,1,1,l)}
  blob(b,10.5,10,5,5,cor==='Amarelo'?'#f2a03d':'#ffd23f');
  b.rect(8,6,3,1,'#fff6e2');
  if(festa){eye(b,8,8);eye(b,12,8);b.set(6,11,'#f7a8b8').set(15,11,'#f7a8b8');smile(b,8,12,6);
    spark(b,1,f?20:1,'#fff6e2');spark(b,20,f?1:17,'#fff6e2')}
  else for(const[x,y]of[[9,9],[12,11],[11,8],[8,12]])b.set(x,y,'#c8742a');
  return b.fin()}

/* ---- tatu-bola de lenço verde */
const TM='#e88a3a',TL='#f8b060',TD='#b8622a',TC='#ffdfae',TS='#e0b07a',G1='#3fa34a',G2='#6cc65a';
function armadillo(f){
  const b=new Bmp(26,20),run=f>=0;
  b.ell(1.5,13,1.5,1.5,TD).set(0,14,TD);
  [4,8,13,17].forEach((x,i)=>{const k=run?((i+f)%2?2:-1):0;box(b,x+k,14,4,6-(run&&(i+f)%2?1:0),TS)});
  b.ell(10.5,10,9.5,8.5,TM).cutBelow(20);b.ell(8,6,5,3,TL,true).over(1,15,19,2,TD);
  for(const x of[6,10,14])for(let y=2;y<17;y++)b.over(x+(y<6?1:y>13?-1:0),y,1,1,TC);
  blob(b,19,9,4.5,4.5,TC);                                             // focinho comprido e escudo na testa
  for(let x=21;x<26;x++){const y=10+((x-21)>>1);b.rect(x,y-1,1,1,OL).rect(x,y,1,5-((x-21)>>1),TC).set(x,y+5-((x-21)>>1),OL)}
  b.rect(24,13,2,2,'#d65a80');
  b.ell(19,5,4,1.5,TD,true).rect(17,4,4,1,TM);
  for(const x of[15,20])b.tri(x,0,5,2,OL).tri(x,2,5,1,TS);
  eye(b,18,8,2,4);eye(b,22,9,2,3);b.set(17,13,'#f7a8b8').rect(20,14,3,1,OL);
  box(b,15,15,9,3,G1);b.rect(16,16,5,1,G2).rect(14,17,3,2,G1).set(13,19,G1);
  return b.fin()}
function ball(k){
  const b=new Bmp(18,18),a=k*Math.PI/4,c=8.5;
  b.ell(c,c,8.5,8.5,TM);
  for(let y=0;y<18;y++)for(let x=0;x<18;x++){if(!b.get(x,y))continue;
    const p=(x-c)*Math.cos(a)+(y-c)*Math.sin(a),q=(x-c)+(y-c);
    if(Math.abs(Math.abs(p)-4)<.6||Math.abs(p)<.6)b.set(x,y,TC);else if(q>7)b.set(x,y,TD);else if(q<-7)b.set(x,y,TL)}
  const s=k*Math.PI/2+.6;
  b.ell(c+Math.cos(s)*6,c+Math.sin(s)*6,1.6,1.6,G1,true).set(c+Math.cos(s)*6,c+Math.sin(s)*6,G2);
  b.rect(4,3,2,2,'#ffffff');
  return b.fin()}
function armadilloBye(f){
  const b=new Bmp(26,22);
  b.ell(2,17,2,1.5,TD);
  for(const x of[7,15])box(b,x,18,6,4,TS);
  b.ell(10,11,9,9,TM);b.ell(7,8,4,4,TL,true);
  for(const y of[7,11,15])b.over(1,y,12,1,TC);
  blob(b,13,15,5,4,TC);b.over(9,16,9,1,TS);
  for(const x of[10,20])b.tri(x,0,5,2,OL).tri(x,2,5,1,TS);
  blob(b,14.5,8,5.5,4.5,TC);
  b.ell(14.5,4,4,1.5,TD,true).rect(13,3,4,1,TM);
  eye(b,11,7,2,3);eye(b,17,7,2,3);b.ell(14.5,11,1.5,1,'#d65a80').set(10,10,'#f7a8b8').set(19,10,'#f7a8b8');
  box(b,9,13,12,3,G1);b.rect(10,14,8,1,G2).rect(9,15,3,4,G1);
  const x=f?23:21;
  blob(b,(x+19)/2,13,1.5,2,TS);blob(b,x,9,2,2.5,TC);b.set(x-1,7,TS).set(x+1,7,TS);
  return b.fin()}

/* ---- argola dourada com pedrinha turquesa */
function ring(k){
  const b=new Bmp(14,16),rx=[6.5,4.5,2.5,4.5][k];
  b.ell(6.5,9,rx,6.5,'#e8a02e').ell(6,8.5,rx-.5,5.8,'#ffd23f').ell(5.5,6,Math.max(0,rx-4),2,'#fbe88a');
  if(rx>3)b.ell(6.5,9,rx-3,3.5,null);
  else b.rect(6,5,2,9,'#fbe88a');
  blob(b,6.5,2.5,1.5,1.5,'#22b5b0');b.set(6,2,'#ffffff').set(6,1,'#8fe8e0');
  const n=b.outline();
  spark(n,1,4+k*3,'#fff6e2');spark(n,14,13-k*3,'#fff6e2');
  return n}

/* ---- robô criança, verde-limão e branco, de antena */
const RW='#f4f4f8',RS='#c9c9dd',RM='#a8e63d',RL='#d4f78a',RD='#6cb02a';
function kidbot(mood,f){
  const wave=mood==='tchau',b=new Bmp(wave?26:24,wave?30:28),o=wave?2:0,sad=mood==='triste';
  const at=(x,y,w,h,c)=>box(b,x,y+o,w,h,c);
  for(const x of[6,13]){at(x,22,5,4,RS);at(x-1,25,7,3,RM)}
  at(6,16,12,8,RM);b.rect(7,17+o,2,5,RL).rect(15,17+o,2,6,RD);at(9,17,6,5,RW);b.rect(11,19+o,2,1,sad?'#7f8fa8':'#ff5a5a');
  if(sad){b.rect(11,1,2,4,'#7f8fa8').rect(13,0,3,2,'#7f8fa8');blob(b,17,2.5,1.5,1.5,'#9aa1b0')}
  else{b.rect(11,1+o,2,4,'#7f8fa8');blob(b,11.5,1.5+o,1.5,1.5,f?'#ffd23f':RM);b.set(11,1+o,'#ffffff')}
  at(3,4,18,13,RW);b.rect(4,5+o,16,2,'#ffffff').rect(17,7+o,3,9,RS);
  for(const x of[1,20])at(x,8,3,5,RM);
  at(5,6,14,9,'#2a3550');
  if(sad){for(const[x,s]of[[7,1],[14,-1]])b.set(x+(s>0?2:0),8,RL).set(x+1,9,RL).set(x+(s>0?0:2),9,RL).rect(x,10,3,2,RL).set(x,10,'#ffffff');
    b.rect(10,13,4,1,RL).set(9,14,RL).set(14,14,RL).rect(7,12,2,2,'#5ff0ff')}
  else{for(const x of[7,14])b.rect(x,8+o,3,3,RL).set(x,8+o,'#ffffff').set(x+2,10+o,RM);
    b.set(6,11+o,'#f7a8b8').set(17,11+o,'#f7a8b8');smile(b,9,11+o,6,RL);b.rect(10,13+o,4,1,RL)}
  const arm=(x,y,h)=>{at(x,y,4,h,RS);blob(b,x+1.5,y+h+o+.5,1.5,1.5,RM)};
  const up=(x,y)=>{at(x,y+2,4,19-y-2,RS);blob(b,x+1.5,y+1+o,1.5,1.5,RM)};
  if(sad){arm(2,18,7);arm(18,18,7)}
  else if(wave){arm(2,17,6);const x=f?22:20;at(18,16,5,4,RS);at(x,9,4,10,RS);blob(b,x+1.5,9+o,1.5,2,RM)}
  else{up(0,f?11:13);up(20,f?13:11)}
  return b.fin()}

/* ---- luzes grandes: coração, gota e sol */
const SYMBOL={
  Vermelha(b,c){b.ell(11.5,12.5,3,3,c).ell(17.5,12.5,3,3,c);for(let y=13;y<=21;y++){const h=Math.min(6,21-y);b.rect(14-h,y,h*2+2,1,c)}},
  Azul(b,c){for(let y=6;y<=17;y++){const h=Math.min(4,(y-6)*.45|0);b.rect(14-h,y,h*2+2,1,c)}b.ell(14.5,17,5,4.5,c)},
  Amarela(b,c){b.ell(14.5,14.5,4,4,c);for(const[x,y]of[[14,6],[14,21],[6,14],[21,14],[8,8],[19,8],[8,19],[19,19]])b.rect(x,y,2,2,c)}
};
const LUZ={Vermelha:['#4a2430','#7d2a24','#b0504a','#ff5a5a','#ff9a85'],Azul:['#1c3048','#1f4f78','#4a7fa8','#3aa0e0','#8fe8ff'],
  Amarela:['#4a3c20','#8a6a1c','#b89848','#ffc020','#ffe060']};
function lamp(cor,on){
  const b=new Bmp(30,30),[bg,mid,sym,hot,glow]=LUZ[cor],c=14.5;
  if(on){
    for(let i=0;i<8;i++){const a=i*Math.PI/4;b.ell(c+Math.cos(a)*12.5,c+Math.sin(a)*12.5,2,2,glow)}
    b.ell(c,c,12,12,'#fff6e2').ell(c,c,10.5,10.5,glow).ell(c,c,9,9,hot);
    SYMBOL[cor](b,'#ffffff');b.rect(8,7,3,2,'#ffffff');
  }else{
    b.ell(c,c,14.5,14.5,'#5b6071').ell(c-1,c-1,13,13,'#7d8394').ell(c,c,11.5,11.5,bg).ell(c-1,c-1,9.5,9.5,mid);
    SYMBOL[cor](b,sym);b.rect(8,8,2,1,sym);
    for(const[x,y]of[[14,1],[14,27],[1,14],[27,14]])b.rect(x,y,2,2,'#c3c9d4');
  }
  return b.fin()}

/* ---- o mesmo pneu em três tamanhos */
function tire(d){
  const n=d-2,c=(n-1)/2,b=new Bmp(n,n);
  b.ell(c,c,c,c,'#3a3550').ell(c-.5,c-.5,c-1,c-1,'#5b6071');
  for(let i=0;i<12;i++){const a=i*Math.PI/6;b.ell(c+Math.cos(a)*(c-.8),c+Math.sin(a)*(c-.8),c/14,c/14,'#2b1b2e')}
  b.ell(c,c,c*.6,c*.6,OL).ell(c,c,c*.52,c*.52,'#9aa1b0').ell(c-c*.1,c-c*.1,c*.38,c*.38,'#c3c9d4');
  for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;b.ell(c+Math.cos(a)*c*.33,c+Math.sin(a)*c*.33,c/16,c/16,'#5b6071')}
  b.ell(c,c,c*.14,c*.14,'#ffd23f');
  b.rect(c-c*.55,c-c*.62,Math.max(1,c/6|0)+1,1,'#c3c9d4');
  return b.fin()}

function print(){
  return Bmp.from([
    '.....mm.....',
    '.mm..mm..mm.',
    '.mm..mm..mm.',
    '.mm..mm..mm.',
    '..mm.mm.mm..',
    '...mmmmmm...',
    '...mmmmmm...',
    '...mddddm...',
    '....mddm....',
    '............'],{m:'#8a6a34',d:'#6b4226'}).outline('#4a3018').trim()}

/* ---- ninho; na festa, com o filhote do ovo */
function nest(f){
  const festa=f>=0,b=new Bmp(46,festa?38:26),r=mulberry(23),cy=festa?27:15,hy=cy-4;
  const bowl=new Bmp(b.w,b.h);
  bowl.ell(22.5,cy,22.5,10,'#c9a066').ell(20,cy-2,17,7,'#e0b868').ell(22.5,cy+5,18,5,'#a8803c',true);
  for(let i=0;i<70;i++){const x=r()*44|0,y=cy-9+r()*19|0,s=r()<.5?1:-1,c=['#8a6a34','#f2d890','#a8803c'][i%3];
    for(let k=0;k<4;k++)bowl.over(x+k,y+(k>>1)*s,1,1,c)}
  b.d=bowl.d.slice();
  b.ell(22.5,hy,17,4,'#6b4226').ell(22.5,hy+1,14,2,'#8a5a34');
  if(festa){const s=SURPRISES.ovo.frames.dinoFilhote[f];
    for(let y=0;y<s.h;y++)for(let x=0;x<s.w;x++){const v=s.get(x,y);if(v)b.set(x+7,y+(f?1:0),v)}}
  for(let y=hy;y<b.h;y++)for(let x=0;x<b.w;x++){const v=bowl.get(x,y);
    if(v&&(y>hy+4||((x-22.5)/17.5)**2+((y-hy)/4.5)**2>1||(y>hy+1&&((x-22.5)/15)**2+((y-hy)/3.5)**2>.8)))b.set(x,y,v)}
  for(const[x,y,s]of[[3,cy-9,1],[9,cy-11,-1],[37,cy-11,1],[43,cy-8,-1]])for(let k=0;k<4;k++)b.set(x+k*s,y+k,'#8a6a34');
  if(festa){[[2,8],[6,2],[40,4],[43,13],[1,17],[38,11]].forEach(([x,y],i)=>b.rect(x,y+(f?2:0),2,2,CONF[(i+f)%5]));
    spark(b,4,f?12:5,'#ffd23f');spark(b,41,f?1:9,'#ffd23f')}
  else b.rect(17,hy,3,2,'#fff1d6').rect(27,hy+1,2,1,'#fff1d6');
  return b.fin()}

/* ---- cristal */
function shard(b,cx,top,bot,hw,[l,m,d]){
  for(let y=top;y<=bot;y++){const k=Math.min(hw,1+(y-top));
    for(let x=-k;x<k;x++)b.set(cx+x,y,x<-k/3?l:x<k/3?m:d)}}
function crystal(f){
  const on=f>=0,b=new Bmp(18,26),p=on?['#c8fbff','#5ff0ff','#22a8d0']:['#9aa1b0','#7d8394','#5b6071'];
  const q=on?['#8fe8ff','#3ac8e8','#1f7fa8']:['#8a90a0','#6b7080','#4a4f60'];
  shard(b,4,9,23,3,q);shard(b,14,12,23,3,q);shard(b,9,0,23,5,[OL,OL,OL]);shard(b,9,1,23,4,p);
  b.rect(6,6,1,12,p[0]);
  b.ell(8.5,24,8.5,2,'#6b5a5a').ell(7,23,5,1,'#8a7a7a');
  if(on){spark(b,f?2:15,f?4:2);spark(b,f?15:3,f?9:16);b.rect(7,3+f*2,2,2,'#ffffff')}
  return b.fin()}

const bugs=c=>({frames:{parado:[bug(c,-1)],andando:two(f=>bug(c,f))}});
const blooms=c=>({frames:{parada:[bloom(c,-1)],festa:two(f=>bloom(c,f))}});
const lamps=c=>({frames:{apagada:[lamp(c,false)],acesa:[lamp(c,true)]}});
export const MISS={
  narrador:{frames:{voando:two(f=>professor('voando',f)),falando:two(f=>professor('falando',f)),festa:two(f=>professor('festa',f))}},
  formiga:{frames:{parada:[ant(-1)],andando:two(ant)}},
  formigueiro:{frames:{parado:[hill(-1)],festa:two(hill)}},
  besouroVermelho:bugs('Vermelho'),
  besouroAzul:bugs('Azul'),
  besouroAmarelo:bugs('Amarelo'),
  florVermelha:blooms('Vermelho'),
  florAzul:blooms('Azul'),
  florAmarela:blooms('Amarelo'),
  tatu:{frames:{parado:[armadillo(-1)],correndo:two(armadillo),bola:[0,1,2,3].map(ball),tchau:two(armadilloBye)}},
  argola:{frames:{girando:[0,1,2,3].map(ring)}},
  robozinho:{frames:{triste:[kidbot('triste',0)],feliz:two(f=>kidbot('feliz',f)),tchau:two(f=>kidbot('tchau',f))}},
  luzVermelha:lamps('Vermelha'),
  luzAzul:lamps('Azul'),
  luzAmarela:lamps('Amarela'),
  rodaP:{frames:{parada:[tire(16)]}},
  rodaM:{frames:{parada:[tire(24)]}},
  rodaG:{frames:{parada:[tire(34)]}},
  pegada:{frames:{parada:[print()]}},
  ninho:{frames:{vazio:[nest(-1)],festa:two(nest)}},
  cristal:{frames:{apagado:[crystal(-1)],aceso:two(crystal)}}
};
const CACHE={};
// como surprise(): {frames:{estado:[canvas]}}
export function miss(id){
  if(!CACHE[id]){const f=MISS[id].frames;CACHE[id]={frames:Object.fromEntries(Object.entries(f).map(([k,l])=>[k,l.map(b=>b.canvas())]))}}
  return CACHE[id];
}
