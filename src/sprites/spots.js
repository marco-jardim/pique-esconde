import {OL,mulberry} from '../util.js';
import {Bmp} from './bmp.js';
import {FURN} from './furniture.js';
import {HOUSES} from './houses.js';

/* ------------------------------------------------------------ esconderijos */
// Cada função desenha um esconderijo; variações de paleta rendem os equivalentes de cada bioma.
export function tree(p){p=Object.assign({d:'#2a7d3b',m:'#3fa34a',l:'#6cc65a',h:'#9be07a',fr:'#e8483f',fh:'#ff9a85'},p);
  const b=new Bmp(40,50);
  b.rect(17,33,6,14,'#8a5a34').rect(21,33,2,14,'#6b4226').rect(15,46,10,2,'#8a5a34').rect(21,46,4,2,'#6b4226');
  b.ell(20,20,17,15,p.d).ell(9,26,8,7,p.d).ell(31,26,8,7,p.d);
  b.ell(19,17,14,11,p.m).ell(9,24,6,4,p.m).ell(30,23,6,4,p.m);
  b.ell(15,12,8,5,p.l).ell(12,10,3,2,p.h);
  if(p.fr)[[26,14],[9,21],[23,26],[31,20],[16,22]].forEach(([x,y])=>{b.rect(x,y,2,2,p.fr).set(x,y,p.fh)});
  return b.fin()}
export function bush(p){p=Object.assign({d:'#2a7d3b',m:'#3fa34a',l:'#6cc65a',dot:'#f7a8b8',dh:'#ffffff'},p);
  const b=new Bmp(36,22);
  b.ell(9,14,8,7,p.d).ell(26,14,9,7,p.d).ell(17,11,10,9,p.d);
  b.ell(16,9,8,6,p.m).ell(8,12,5,4,p.m).ell(27,12,6,4,p.m).ell(14,6,4,2,p.l);
  if(p.dot)[[22,8],[6,15],[28,16],[15,15]].forEach(([x,y])=>{b.rect(x,y,2,2,p.dot).set(x,y,p.dh)});
  return b.cutBelow(20).fin()}
export function rock(p){p=Object.assign({d:'#7d8394',m:'#9aa1b0',l:'#c3c9d4',h:'#e6e9ef',k:'#5b6071',moss:'#58a644'},p);
  const b=new Bmp(34,22);
  b.ell(17,13,15,10,p.d).ell(15,11,12,7,p.m).ell(12,8,6,3,p.l).ell(10,7,2,1,p.h);
  [[22,11],[23,12],[23,13],[22,14],[24,14],[8,15],[9,16]].forEach(([x,y])=>b.set(x,y,p.k));
  if(p.moss)b.ell(27,17,3,2,p.moss);
  if(p.snow){b.ell(15,5,11,3,'#ffffff',true).ell(8,8,3,2,'#ffffff',true).ell(23,8,4,2,'#eaf1fb',true)}
  return b.cutBelow(20).fin()}
export function tent(a,c){const b=new Bmp(42,30);
  for(let y=0;y<28;y++){const hw=1+Math.round(y*19/27);
    for(let x=-hw;x<=hw;x++){const k=Math.abs(x)/(hw+.01);b.set(21+x,y,k<.34?c:k<.67?a:c)}}
  for(let y=11;y<28;y++){const hw=Math.round((y-11)*6/16);b.rect(21-hw,y,hw*2+1,1,'#3a2418')}
  b.rect(20,0,2,2,'#ffd23f');
  return b.fin()}
export function house(r1,r2,snow){const b=new Bmp(34,34);
  b.rect(4,14,26,19,'#ecd09a');for(const y of[18,23,28])b.rect(4,y,26,1,'#c9a066');b.rect(27,14,3,19,'#c9a066');
  for(let y=0;y<15;y++){const hw=2+Math.round(y*15/14);b.rect(17-hw,y,hw*2,1,y%4<2?r1:r2)}
  if(snow)for(let y=0;y<15;y++){const hw=2+Math.round(y*15/14);b.rect(17-hw,y,Math.min(hw*2,3+y/2|0),1,'#ffffff');if(y<5)b.rect(17-hw,y,hw*2,1,'#ffffff')}
  b.ell(17,24,6,6,'#3a2418').rect(11,24,13,9,'#3a2418').rect(14,10,6,3,'#fff1d6');
  return b.fin()}
export function log(snow){const b=new Bmp(40,18);
  b.rect(7,1,27,16,'#8a5a34').ell(33,9,5,8,'#8a5a34').rect(7,1,27,2,'#a86a3d').rect(7,14,27,3,'#6b4226');
  for(const[x,y,w]of[[12,6,6],[22,5,5],[16,10,8],[27,11,4]])b.rect(x,y,w,1,'#6b4226');
  b.ell(7,9,6,8,'#ecd09a').ell(7,9,4,6,'#3a2418');
  if(snow)b.rect(9,0,26,3,'#ffffff').rect(12,3,8,1,'#ffffff').rect(26,3,5,1,'#ffffff').rect(9,0,26,1,'#eaf1fb');
  else b.ell(20,1,5,1,'#58a644').rect(26,1,4,2,'#3fa34a');
  return b.fin()}
export const T={
  arvore:()=>tree(),
  arvoreOutono:()=>tree({d:'#9c3f1c',m:'#d9652a',l:'#f2a03d',h:'#ffd27a',fr:null}),
  arvoreAmarela:()=>tree({d:'#a87a22',m:'#dcae36',l:'#f2d35a',h:'#fbe88a',fr:'#c8562a',fh:'#f2a03d'}),
  arbusto:()=>bush(),
  arbustoOutono:()=>bush({d:'#9c3f1c',m:'#d9652a',l:'#f2a03d',dot:'#ffd23f',dh:'#fff6e2'}),
  arbustoFlor:()=>bush({dot:'#ff5a5a',dh:'#ffd23f'}),
  arbustoSeco:()=>bush({d:'#9a6e3c',m:'#c99a52',l:'#e6c07a',dot:null}),
  monteNeve:()=>bush({d:'#c3d3ea',m:'#eaf1fb',l:'#ffffff',dot:'#8fd0ff',dh:'#ffffff'}),
  pedra:()=>rock(),
  pedraNeve:()=>rock({moss:null,snow:true}),
  pedraVermelha:()=>rock({d:'#a84e2c',m:'#c9643a',l:'#e8926a',h:'#f6b894',k:'#7d3a20',moss:null}),
  barraca:()=>tent('#e8483f','#fff1d6'),
  barracaAzul:()=>tent('#3aa0e0','#ffd23f'),
  casinha:()=>house('#d8473c','#b5352e'),
  cabana:()=>house('#7d8ea8','#5b6c88',true),
  tronco:()=>log(),
  troncoNeve:()=>log(true),
  barril(){const b=new Bmp(20,26);
    b.rect(2,3,16,21,'#a86a3d').rect(1,7,18,13,'#a86a3d');
    for(const x of[5,9,13])b.rect(x,3,1,21,'#7d4a28');
    b.rect(2,3,2,21,'#c98a52').rect(1,7,1,13,'#c98a52').rect(16,3,2,21,'#7d4a28').rect(18,7,1,13,'#7d4a28');
    b.rect(1,7,18,2,'#5b6071').rect(1,18,18,2,'#5b6071').rect(1,7,4,1,'#9aa1b0').rect(1,18,4,1,'#9aa1b0');
    b.ell(10,3,8,3,'#c98a52').ell(10,3,6,2,'#6b4226');
    return b.fin()},
  caixa(){const b=new Bmp(24,22);
    b.rect(0,0,24,22,'#c98a52');
    for(const y of[7,11,15])b.rect(3,y,18,1,'#a86a3d');
    for(let i=0;i<16;i++)b.rect(4+i,4+Math.round(i*13/15),2,2,'#8a5a34');
    b.rect(0,0,24,3,'#e0a468').rect(0,19,24,3,'#a86a3d').rect(0,0,3,22,'#e0a468').rect(21,0,3,22,'#a86a3d');
    [[1,1],[22,1],[1,20],[22,20]].forEach(([x,y])=>b.set(x,y,'#5b6071'));
    return b.fin()},
  feno(){const b=new Bmp(36,28);const r=mulberry(5);
    b.ell(18,17,16,15,'#e0b63c').ell(15,12,11,8,'#f2d35a').ell(12,8,5,3,'#fbe88a');
    for(let i=0;i<26;i++){const x=3+r()*30|0,y=5+r()*18|0;if(b.get(x,y)){b.set(x,y,'#b8892a');b.set(x+1,y+1,'#b8892a')}}
    b.cutBelow(24);b.rect(2,22,32,1,'#b8892a');
    return b.fin()},
  poco(){const b=new Bmp(30,36);
    for(let y=0;y<8;y++){const hw=4+Math.round(y*11/7);b.rect(15-hw,y,hw*2,1,y%3?'#b5352e':'#d8473c')}
    b.rect(4,8,3,15,'#8a5a34').rect(23,8,3,15,'#8a5a34').rect(14,8,1,7,'#ecd09a').rect(12,14,6,5,'#9aa1b0').rect(12,14,6,1,'#c3c9d4');
    b.rect(2,23,26,12,'#9aa1b0');
    for(const y of[26,30])b.rect(2,y,26,1,'#5b6071');
    for(let x=6;x<28;x+=7){b.rect(x,23,1,3,'#5b6071');b.rect(x-3,27,1,3,'#5b6071');b.rect(x,31,1,4,'#5b6071')}
    b.rect(24,23,4,12,'#7d8394');b.ell(15,22,13,3,'#c3c9d4').ell(15,22,10,2,'#2a3550');
    return b.fin()},
  vaso(){const b=new Bmp(24,26);
    b.ell(12,15,10,9,'#c9643a').rect(5,22,14,3,'#a84e2c').ell(9,13,3,5,'#e8926a').rect(3,3,18,4,'#d97a4a').rect(3,6,18,1,'#a84e2c').ell(12,3,8,2,'#3a2418');
    for(let x=3;x<21;x+=4){b.set(x,16,'#fff1d6');b.set(x+1,15,'#fff1d6');b.set(x+2,16,'#fff1d6');b.set(x+3,17,'#fff1d6')}
    return b.fin()},
  cogumelo(){const b=new Bmp(32,30);
    b.ell(16,12,15,11,'#e8483f').ell(13,8,9,5,'#f46a5c').cutBelow(15);
    b.rect(1,14,30,1,'#b5352e');
    b.rect(10,15,12,14,'#fff1d6').rect(19,15,3,14,'#e0cfae').rect(8,27,16,2,'#fff1d6').rect(20,27,4,2,'#e0cfae');
    b.ell(8,8,2,2,'#ffffff').ell(19,5,3,2,'#ffffff').ell(25,10,2,1,'#ffffff').ell(14,11,1,1,'#ffffff').ell(3,12,1,1,'#ffffff');
    b.rect(14,21,4,7,'#8a5a34').set(14,21,'#fff1d6').set(17,21,'#fff1d6').set(16,25,'#ffd23f');
    return b.fin()},
  palmeira(){const b=new Bmp(48,56);
    for(let y=17;y<54;y++){const cx=22+Math.round(Math.sin((54-y)/37*1.3)*4);b.rect(cx-2,y,5,1,y%4<2?'#b98a52':'#9a6e3c');b.set(cx+2,y,'#7d5a30')}
    b.rect(19,52,9,2,'#9a6e3c');
    const cx=26,cy=16;
    for(const[dir,len,rise,droop]of[[-1,21,7,15],[1,20,7,15],[-1,15,12,3],[1,15,12,3],[-.25,8,13,-2],[.3,8,12,-2]])
      for(let t=0;t<=1;t+=.04){const x=cx+dir*len*t,y=cy-rise*Math.sin(Math.PI*t)*.9+droop*t*t;b.ell(x,y,1.6+1.6*Math.sin(Math.PI*Math.min(1,t+.25)),1.4,'#2a7d3b')}
    for(const[dir,len,rise,droop]of[[-1,21,7,15],[1,20,7,15],[-1,15,12,3],[1,15,12,3]])
      for(let t=.08;t<=.9;t+=.04){const x=cx+dir*len*t,y=cy-rise*Math.sin(Math.PI*t)*.9+droop*t*t-1;b.set(x,y,'#6cc65a')}
    b.ell(24,19,2,2,'#6b4226').ell(28,19,2,2,'#6b4226').set(23,18,'#a86a3d').set(27,18,'#a86a3d');
    return b.fin()},
  guardasol(){const b=new Bmp(44,40);
    b.rect(21,12,2,26,'#fff1d6').rect(22,12,1,26,'#c9c9dd');
    for(let y=0;y<=15;y++)for(let x=0;x<44;x++){const dx=(x-21.5)/21.5,dy=(15-y)/15;
      if(dx*dx+dy*dy<=1){const s=Math.floor(Math.atan2(dy+.25,dx)/Math.PI*5);b.set(x,y,s%2?'#fff1d6':'#e8483f')}}
    for(let x=1;x<43;x+=6)b.rect(x,16,3,1,b.get(x+1,15)||'#e8483f');
    b.rect(21,0,2,1,'#ffd23f');
    for(let x=4;x<40;x++)b.rect(x,35,1,4,(x>>2)%2?'#3aa0e0':'#fff1d6');     // toalha
    b.ell(34,31,4,4,'#ffd23f').ell(33,30,2,2,'#fff6e2').rect(31,31,7,1,'#e8483f');   // bola
    return b.fin()},
  castelo(){const b=new Bmp(36,34),s='#e8c97a',d='#c9a658',l='#f6e2a6';
    b.rect(4,17,28,16,s).rect(1,11,9,22,s).rect(26,11,9,22,s).rect(13,6,10,27,s);
    b.rect(8,11,2,22,d).rect(33,11,2,22,d).rect(21,6,2,27,d).rect(1,11,2,22,l).rect(13,6,2,27,l).rect(26,11,2,22,l);
    for(const[x0,y0,w]of[[1,11,9],[26,11,9],[13,6,10],[10,17,3],[23,17,3]])for(let x=x0+1;x<x0+w;x+=3)b.rect(x,y0,1,2,null);
    b.ell(18,28,3,3,'#8a6a34').rect(15,28,7,5,'#8a6a34');
    b.rect(4,17,2,3,'#8a6a34').rect(29,17,2,3,'#8a6a34').rect(17,11,2,3,'#8a6a34');
    b.rect(17,0,1,6,'#6b4226').rect(18,0,5,3,'#e8483f').rect(18,1,3,1,'#ff9a85');
    return b.fin()},
  barco(){const b=new Bmp(48,24);
    b.ell(24,5,23,17,'#a86a3d').cutAbove(5);
    b.over(0,11,48,3,'#3aa0e0').over(0,14,48,1,'#fff1d6').over(0,19,48,5,'#7d4a28');
    b.ell(24,6,22,3,'#e0a468').ell(24,6,19,2,'#6b4226');
    b.rect(14,5,3,3,'#c98a52').rect(30,5,3,3,'#c98a52');
    return b.fin()},
  bau(){const b=new Bmp(28,24);
    b.ell(14,10,13,9,'#c98a52').cutBelow(10);b.rect(1,10,26,13,'#a86a3d');
    b.over(0,2,28,1,'#e0a468').over(22,0,5,23,'#8a5a34');
    b.over(5,0,3,24,'#ffd23f').over(20,0,3,24,'#ffd23f').rect(1,10,26,2,'#ffd23f').rect(1,21,26,2,'#e8a02e');
    b.rect(12,11,4,5,'#ffd23f').rect(13,13,2,2,OL);
    return b.fin()},
  pinheiro(){const b=new Bmp(40,54),g='#1f6b4a',m='#2f8f5e';
    b.rect(17,44,6,9,'#6b4226').rect(21,44,2,9,'#4a2c18');
    for(const[top,base,hw]of[[24,45,17],[13,33,13],[2,21,9]]){
      b.tri(20,top,base,hw,g);
      for(let y=top;y<=base;y++){const k=1+Math.round((y-top)/(base-top)*hw);b.rect(20-k+1,y,Math.max(1,k*.7|0),1,m)}
      for(let y=top;y<top+5;y++){const k=1+Math.round((y-top)/(base-top)*hw);b.rect(20-k,y,k*2,1,'#ffffff')}
      for(let x=-hw;x<hw;x+=4)b.over(20+x,top+5,2,1,'#ffffff');
      for(let y=top+5;y<=base;y+=3){const k=1+Math.round((y-top)/(base-top)*hw);b.over(20-k,y,2,1,'#eaf1fb')}}
    return b.fin()},
  boneco(){const b=new Bmp(30,38);
    b.ell(15,27,11,9,'#c3d3ea').ell(14,26,10,8,'#ffffff').ell(15,14,8,7,'#c3d3ea').ell(14,13,7,6,'#ffffff');
    b.rect(8,6,14,2,OL).rect(10,0,10,6,'#3a3550').rect(10,4,10,1,'#e8483f');
    b.rect(11,12,2,2,OL).rect(17,12,2,2,OL).rect(14,15,5,2,'#f2a03d').set(19,16,'#f2a03d');
    b.rect(7,19,16,3,'#e8483f').rect(19,21,3,6,'#e8483f').rect(7,20,16,1,'#b5352e');
    for(const y of[25,29,33])b.rect(14,y,2,2,OL);
    for(let i=0;i<6;i++){b.set(4-i,23-i,'#6b4226');b.set(26+i,23-i,'#6b4226')}b.set(0,21,'#6b4226').set(29,21,'#6b4226');
    return b.fin()},
  iglu(){const b=new Bmp(44,28);
    b.ell(22,26,21,24,'#dbe6f5').cutBelow(26);b.ell(16,13,11,7,'#ffffff',true);
    for(const y of[8,14,20])b.over(0,y,44,1,'#a9bedb');
    for(let x=6;x<44;x+=9){b.over(x,9,1,5,'#a9bedb');b.over(x-4,15,1,5,'#a9bedb');b.over(x,21,1,5,'#a9bedb');b.over(x-3,3,1,5,'#a9bedb')}
    b.ell(22,20,8,8,'#eaf1fb',true).ell(22,21,6,7,'#2a3550').rect(16,21,13,5,'#2a3550');
    return b.fin()},
  presente(){const b=new Bmp(26,28);
    b.rect(1,10,24,18,'#e8483f').rect(21,10,4,18,'#b5352e').rect(0,8,26,5,'#f46a5c').rect(0,12,26,1,'#b5352e');
    b.rect(11,8,4,20,'#ffd23f').rect(1,18,24,3,'#ffd23f').rect(21,18,4,3,'#e8a02e');
    b.ell(8,4,4,3,'#ffd23f').ell(18,4,4,3,'#ffd23f').ell(8,4,2,1,'#e8a02e').ell(18,4,2,1,'#e8a02e').rect(12,4,2,4,'#e8a02e');
    return b.fin()},
  cacto(){const b=new Bmp(32,44),g='#3fa34a',d='#2a7d3b',l='#6cc65a';
    b.rect(12,6,8,37,g).ell(16,6,4,4,g);
    b.rect(3,14,5,13,g).ell(5,14,2,2,g).rect(3,23,10,5,g);
    b.rect(24,18,5,13,g).ell(26,18,2,2,g).rect(19,27,10,5,g);
    b.rect(12,6,2,37,l).rect(3,14,1,13,l).rect(24,18,1,13,l).rect(18,6,2,37,d).rect(7,14,1,9,d).rect(28,18,1,9,d).rect(3,27,10,1,d).rect(19,31,10,1,d);
    for(let y=8;y<42;y+=5){b.set(15,y,'#fff6e2');b.set(17,y+2,'#fff6e2')}b.set(5,18,'#fff6e2').set(26,22,'#fff6e2');
    b.rect(14,0,4,3,'#f7a8b8').set(15,1,'#ffd23f').set(16,1,'#ffd23f').rect(4,10,2,2,'#f7a8b8');
    return b.fin()},

  /* ---- vale dos dinossauros */
  samambaia(){const b=new Bmp(48,32),d='#2a7d3b',m='#3fa34a',l='#6cc65a';
    for(const[dx,h]of[[-21,14],[21,14],[-16,24],[16,24],[-6,29],[7,28],[-11,9],[12,9]]){
      const at=t=>[24+dx*t,30-h*Math.sin(t*Math.PI*.68)/.99];
      for(let t=.1;t<=1;t+=.09){const[x,y]=at(t),s=3.6*(1-t)+1;b.ell(x,y,s,s,d).ell(x,y-1,s-1,s-1.5,m)}
      for(let t=0;t<=.95;t+=.04){const[x,y]=at(t);b.set(x,y-1,l)}}
    b.ell(24,28,8,4,d).ell(22,27,4,2,m);
    return b.fin()},
  ovoGigante(){const b=new Bmp(34,38);
    b.ell(17,18,13,17,'#f7a8b8').ell(14,14,8,11,'#fbc4d0').ell(11,10,3,5,'#ffe3ea');
    for(const[x,y,r]of[[21,9,3],[10,21,3],[23,23,4],[16,29,2],[16,4,1]])b.ell(x,y,r,r,'#ffffff',true);
    b.ell(17,33,16,4,'#b8892a').ell(17,32,14,2,'#e0b63c');
    for(let x=3;x<32;x+=4){b.rect(x,33,3,1,'#8a6a34').rect(x-1,30,1,3,'#e0b63c').set(x+2,35,'#f2d35a')}
    return b.fin()},
  ossada(){const b=new Bmp(46,32),c='#fff6e2',s='#e0cfae';
    for(const[x,h]of[[27,20],[35,17],[43,12]])                        // costelas em arco
      for(let t=0;t<=1;t+=.05){const px=x-Math.sin(t*Math.PI*.6)*4,py=30-t*h;b.rect(Math.round(px)-1,Math.round(py),3,2,t>.6?s:c)}
    box(b,20,27,26,5,c);for(let x=25;x<43;x+=4)b.rect(x,28,1,3,s);    // espinha
    b.ell(11,14,11,12,OL).ell(11,14,10,11,c).rect(3,19,17,13,OL).rect(4,19,15,12,c);
    b.over(17,6,5,25,s).ell(8,7,4,2,'#ffffff');
    for(const x of[7,15]){b.ell(x,14,2,3,'#5a4a5a').set(x-1,12,'#ffffff')}
    b.rect(2,18,3,2,'#f7a8b8').rect(18,18,3,2,'#f7a8b8').rect(9,19,1,2,s).rect(13,19,1,2,s);
    for(let x=7;x<=15;x++)b.set(x,23+Math.round(Math.sin((x-7)/8*Math.PI)*2),OL);
    for(const x of[8,12])b.rect(x,27,1,4,s);
    return b.fin()},
  pedraMusgo(){const b=new Bmp(42,30);
    b.ell(21,19,19,14,'#7d8394').ell(18,16,15,10,'#9aa1b0').ell(13,13,7,4,'#c3c9d4').cutBelow(28);
    b.ell(23,7,14,5,'#3fa34a',true).ell(19,6,9,3,'#6cc65a',true).ell(16,5,4,1,'#9be07a',true);
    for(const[x,h]of[[12,5],[24,7],[31,5],[35,4]])b.over(x,9,3,h,'#3fa34a');
    [[29,19],[30,20],[30,21],[9,21],[10,22],[11,22]].forEach(([x,y])=>b.set(x,y,'#5b6071'));
    for(const x of[4,37]){b.rect(x,24,1,4,'#2a7d3b').rect(x-2,23,2,2,'#6cc65a').rect(x+1,22,2,2,'#3fa34a')}
    return b.fin()},
  troncoOco(){const b=new Bmp(36,42),w='#8a5a34',l='#a86a3d',d='#6b4226';
    b.rect(5,7,26,33,w).rect(5,7,4,33,l).rect(25,7,6,33,d);
    b.tri(6,31,40,5,w).tri(30,31,40,5,d);
    for(const[x,y,h]of[[11,11,9],[21,9,7],[27,18,10],[8,23,8]])b.rect(x,y,1,h,d);
    b.ell(18,7,13,5,'#ecd09a').ell(18,7,9,3,'#3a2418').rect(27,2,3,5,w).rect(6,3,3,4,l);
    b.ell(18,30,7,9,d).ell(18,31,6,8,'#3a2418').rect(12,31,13,10,'#3a2418');
    b.rect(30,15,6,2,w).ell(33,13,3,2,'#3fa34a').ell(8,13,3,2,'#58a644',true);
    return b.fin()},

  /* ---- cidade */
  carro(){const b=new Bmp(48,28),c='#2f8fd8',l='#4aa3ff',d='#2a6fb0';
    b.ell(23,12,14,11,c).ell(20,8,8,4,l).cutBelow(13);
    b.rect(1,13,46,11,c).rect(2,12,44,1,l).rect(1,20,46,4,d);
    for(const x of[13,25]){b.rect(x,4,10,9,OL).rect(x+1,5,8,7,'#bfe3ff').rect(x+2,6,2,4,'#ffffff')}
    b.rect(43,15,4,3,'#ffd23f').rect(1,15,3,3,'#e8483f').rect(23,15,4,1,'#eaf1fb');
    for(const x of[11,36]){b.ell(x,22,6,5,OL).ell(x,22,4,3,'#5b6071').ell(x,22,2,1,'#c3c9d4')}
    return b.fin()},
  onibus(){const b=new Bmp(60,38),y='#ffd23f',l='#fbe88a',d='#e8a02e';
    box(b,0,0,59,33,y);b.rect(2,1,55,2,l).rect(1,24,57,8,d).rect(1,19,57,2,'#fff6e2');
    for(const x of[4,15,26,37]){box(b,x,6,10,11,'#bfe3ff');b.rect(x+2,8,2,5,'#ffffff')}
    box(b,48,6,9,26,'#5b6071');b.rect(49,8,3,12,'#bfe3ff').rect(53,8,3,12,'#bfe3ff');
    b.rect(56,24,3,4,'#fff6e2').rect(0,25,2,4,'#e8483f');
    for(const x of[12,39]){b.ell(x,32,6,5,OL).ell(x,32,4,3,'#5b6071').ell(x,32,2,1,'#c3c9d4')}
    return b.fin()},
  banca(){const b=new Bmp(44,42),g='#2f8f5e',l='#6cc65a',d='#1f6b4a';
    box(b,3,9,38,33,g);b.rect(4,10,2,31,l).rect(36,10,4,31,d);
    box(b,7,16,30,17,'#3a2418');
    const cols=['#e8483f','#ffd23f','#3aa0e0','#fff1d6','#f7a8b8'];
    for(let i=0;i<10;i++){const x=9+(i%5)*5.5|0,y=i<5?18:25;b.rect(x,y,4,6,cols[(i+(i>4?2:0))%5]).rect(x+1,y+1,2,2,'#ffffff')}
    box(b,5,32,34,4,'#c98a52');
    box(b,6,0,32,6,d);b.rect(11,2,22,2,'#fff1d6');
    for(let x=0;x<44;x++){const c=(x/6|0)%2?'#fff1d6':'#3fa34a';b.rect(x,6,1,(x%6>0&&x%6<5)?8:7,c)}
    b.rect(0,6,44,1,d);
    return b.fin()},
  lixeira(){const b=new Bmp(26,32),o='#f2a03d',l='#ffc27a',d='#c8742a';
    for(let y=8;y<31;y++){const hw=11-((y-8)/9|0);b.rect(13-hw,y,hw*2,1,o).rect(13+hw-4,y,4,1,d).rect(14-hw,y,2,1,l)}
    for(const x of[9,15])b.rect(x,12,1,15,d);
    box(b,0,5,26,5,o);b.rect(1,6,24,1,l);box(b,9,1,8,5,d);
    b.ell(13,19,4,4,'#fff6e2').rect(11,18,5,1,'#3fa34a').rect(12,20,3,2,'#3fa34a');
    return b.fin()},
  caixaCorreio(){const b=new Bmp(24,36),r='#e8483f',l='#f46a5c',d='#b5352e';
    b.ell(12,9,10,9,r).rect(2,9,21,21,r).rect(18,8,5,22,d).rect(4,6,2,23,l);
    box(b,6,12,12,4,'#3a2418');box(b,6,19,12,8,'#fff6e2');b.rect(8,21,8,1,d).rect(10,22,4,1,d).rect(11,23,2,1,d);
    box(b,1,29,22,4,d);box(b,4,32,16,4,'#5b6071');
    return b.fin()},
  arbustoPraca(){const b=new Bmp(42,30);
    b.ell(11,15,9,8,'#2a7d3b').ell(31,15,9,8,'#2a7d3b').ell(21,11,11,10,'#2a7d3b');
    b.ell(20,9,9,7,'#3fa34a').ell(10,13,6,4,'#3fa34a').ell(31,13,6,4,'#3fa34a').ell(17,6,4,2,'#6cc65a');
    for(const[x,y]of[[26,7],[8,14],[33,16],[18,14]])b.rect(x,y,2,2,'#fff6e2').set(x,y,'#ffd23f');
    box(b,2,19,38,10,'#9aa1b0');b.rect(3,20,36,2,'#c3c9d4').rect(3,26,36,2,'#7d8394');box(b,0,17,42,4,'#c3c9d4');
    return b.fin()},

  /* ---- jardim gigante */
  florGigante(){const b=new Bmp(40,52);
    b.rect(18,28,4,23,'#3fa34a').rect(21,28,1,23,'#2a7d3b');
    b.ell(9,44,9,4,'#3fa34a').ell(7,43,5,2,'#6cc65a').ell(30,40,9,4,'#3fa34a').ell(28,39,5,2,'#6cc65a').ell(20,50,8,1,'#2a7d3b');
    for(let i=0;i<7;i++){const a=(i/7-.25)*Math.PI*2,x=19.5+Math.cos(a)*11,y=17+Math.sin(a)*10;
      blob(b,x,y,7,6,i>1&&i<6?'#e8809c':'#f7a8b8');b.ell(x-2,y-2,3,2,'#fbc4d0')}
    blob(b,19.5,17,9,8,'#ffd23f');b.ell(17,14,4,3,'#fbe88a');
    for(const[x,y]of[[21,17],[24,20],[18,22],[15,18],[22,13],[25,15]])b.rect(x,y,2,2,'#e8a02e');
    return b.fin()},
  folhaGigante(){const b=new Bmp(46,40),d='#2a7d3b',m='#3fa34a',l='#6cc65a';
    for(let y=0;y<34;y++){const hw=Math.round(22*Math.pow(Math.sin(Math.PI*(y+2)/38),.8)),cx=23+Math.round((17-y)/6);
      b.rect(cx-hw,y,hw,1,y%9===0&&y>3?l:m).rect(cx,y,hw,1,d);
      b.rect(cx-hw+2,y,Math.max(0,hw/3|0),1,l)}
    for(let y=3;y<39;y++)b.rect(23+Math.round((17-y)/6),y,2,1,'#9be07a');
    for(const y of[9,17,25])for(let i=1;i<13;i++){const cx=23+Math.round((17-y)/6);b.over(cx-i,y-(i>>1),1,1,'#9be07a');b.over(cx+i+1,y-(i>>1),1,1,'#9be07a')}
    blob(b,13,22,2,2,'#8fd0ff');b.rect(12,21,2,1,'#ffffff');
    return b.fin()},
  regador(){const b=new Bmp(50,34),m='#2f8fd8',l='#4aa3ff',d='#2a6fb0';
    for(let t=0;t<=1;t+=.04){b.ell(30+t*13,26-t*17,2.5,2.5,d);b.ell(30+t*13,25-t*17,1.5,1.5,m)}
    blob(b,44,8,4,5,l);for(const[x,y]of[[45,5],[46,8],[45,11],[43,7],[43,10]])b.set(x,y,OL);
    b.ell(17,11,13,10,OL).ell(17,11,10,7,l).ell(17,12,8,6,null);
    b.rect(3,13,30,20,m).rect(5,14,4,18,l).rect(26,13,7,20,d).rect(3,31,30,2,d).rect(3,18,30,2,d);
    b.ell(17.5,13,15,3,d).ell(17.5,13,12,2,'#1c3048');
    b.ell(16,25,4,4,'#fff6e2').ell(16,25,1,1,'#ffd23f');
    return b.fin()},
  vasoTombado(){const b=new Bmp(46,30),m='#d97a4a',l='#e8926a',d='#a84e2c';
    for(let x=10;x<42;x++){const hh=14-Math.round((x-10)/8);b.rect(x,28-hh*2,1,hh*2,m).rect(x,29-hh*2,1,4,l).rect(x,22,1,6,d)}
    b.ell(41,18,3,9,m);
    b.ell(10,14,7,14,OL).ell(10,14,6,13,l).ell(11,14,4,10,'#3a2418');
    b.ell(9,27,9,3,'#6b4226').ell(5,26,4,2,'#8a5a34');
    b.rect(3,20,1,6,'#3fa34a').ell(1.5,20,2,1,'#6cc65a').ell(5,19,2,1,'#6cc65a');
    for(let x=16;x<40;x+=5)b.over(x,14,2,1,'#fff1d6').over(x+2,15,2,1,'#fff1d6');
    return b.fin()},
  morangoGigante(){const b=new Bmp(36,42),m='#e8483f',l='#ff7a6a',d='#b5352e';
    b.ell(17.5,17,17,12,m);
    for(let y=17;y<41;y++){const hw=Math.round(17*Math.sqrt(Math.max(0,1-((y-17)/24.5)**2)));b.rect(18-hw,y,hw*2,1,m).rect(18+hw-4,y,4,1,d)}
    b.ell(10,15,4,5,l).ell(9,13,1,2,'#ffc4b8');
    for(let y=14,n=0;y<38;y+=5,n++)for(let x=5+(n%2)*3;x<32;x+=7)if(b.get(x,y+1))b.rect(x,y,1,2,'#ffd23f');
    for(const[x,y,rx,ry]of[[9,9,7,3],[27,9,7,3],[13,12,3,4],[23,12,3,4],[18,7,7,3]])blob(b,x,y,rx,ry,'#3fa34a');
    b.rect(16,0,4,8,'#2a7d3b').ell(12,8,3,1,'#6cc65a').ell(22,7,3,1,'#6cc65a');
    return b.fin()},
  joaninha(){const b=new Bmp(48,30),m='#e8483f',l='#f46a5c',d='#b5352e';
    for(const x of[10,20,32,40])b.ell(x,27,3,2,'#3a3550');
    b.ell(28,19,18,17,m).cutBelow(26);b.ell(24,10,9,5,l).ell(21,8,3,2,'#ffc4b8').over(10,23,38,3,d);
    for(let y=2;y<26;y++)b.over(29+(y>13?1:0),y,1,1,OL);
    for(const[x,y,r]of[[23,17,3],[36,9,3],[40,19,3],[31,21,2]])b.ell(x,y,r,r,'#3a3550',true);
    blob(b,10,19,9,8,'#5a4a6a');b.ell(7,14,3,2,'#7d6a90');
    for(const x of[3,11])b.set(x,18,'#ffffff').rect(x+1,19,3,1,'#ffffff').set(x+4,18,'#ffffff');   // olhos fechados
    b.rect(2,21,2,2,'#f7a8b8').rect(15,21,2,2,'#f7a8b8').set(7,22,'#fff6e2').rect(8,23,3,1,'#fff6e2').set(11,22,'#fff6e2');
    for(const[x,s]of[[6,-1],[13,1]])for(let i=0;i<5;i++)b.set(x+s*(i>>1),11-i,'#3a3550');
    b.rect(3,6,2,2,'#3a3550').rect(15,6,2,2,'#3a3550');
    return b.fin()},
  pinha(){const b=new Bmp(32,40),m='#8a5a34',l='#c98a52',d='#6b4226';
    b.rect(14,0,4,6,d).ell(16,23,14,16,d);
    for(let y=9,n=0;y<39;y+=5,n++)for(let x=(n%2)*4;x<36;x+=8)
      if(b.get(x,y)){b.ell(x,y,4,3,d,true).ell(x,y-1,3,2,m,true).ell(x-1,y-2,1,.5,l,true)}
    b.ell(16,6,7,2,m).ell(14,5,3,1,l);
    return b.fin()},
  botaBorracha(){const b=new Bmp(36,42),m='#ffd23f',l='#fbe88a',d='#e8a02e';
    b.rect(4,3,18,30,m).ell(22,30,12,8,m).rect(4,30,18,9,m).cutBelow(38);
    b.rect(6,5,3,28,l).rect(18,4,4,23,d).ell(28,28,3,2,l);
    box(b,2,0,22,6,m);b.rect(3,1,20,2,l);
    box(b,3,36,32,5,'#8a5a34');for(let x=7;x<33;x+=5)b.rect(x,39,2,2,OL);
    b.ell(13,18,3,3,'#3fa34a').ell(12,17,1,1,'#9be07a');
    return b.fin()},
  trevo(){const b=new Bmp(42,38),d='#2a7d3b',m='#3fa34a',l='#6cc65a';
    for(let y=18;y<37;y++)b.rect(20+Math.round(Math.sin((y-18)/9)*2),y,3,1,d);
    for(const[x,y]of[[10,11],[31,11],[20.5,28]]){                     // três folhas, cada uma com seu contorno
      for(const[dx,dy]of[[-3.5,-2],[3.5,-2],[0,3]])b.ell(x+dx,y+dy,7,7,OL);
      for(const[dx,dy]of[[-3.5,-2],[3.5,-2],[0,3]])b.ell(x+dx,y+dy,6,6,m);
      b.ell(x-5,y-4,2,2,l).ell(x+2,y-4,2,2,l);
      for(let i=-4;i<=4;i++)b.set(x+i,y+2-Math.abs(i)*.6,'#9be07a')}
    blob(b,20.5,18,2,2,d);
    return b.fin()}
};
// contorno interno, para separar peças dentro da silhueta
function box(b,x,y,w,h,c){return b.rect(x,y,w,h,OL).rect(x+1,y+1,w-2,h-2,c)}
function blob(b,x,y,rx,ry,c){return b.ell(x,y,rx+1,ry+1,OL).ell(x,y,rx,ry,c)}
export const OBJ={};
export function obj(type){if(!OBJ[type]){const b=(T[type]||FURN[type]||HOUSES[type])();OBJ[type]={c:b.canvas(),d:b.dark().canvas(),w:b.w,h:b.h}}return OBJ[type]}
