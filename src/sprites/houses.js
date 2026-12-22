import {OL,mulberry} from '../util.js';
import {Bmp} from './bmp.js';

/* ------------------------------------------------------------------- casas */
// Todas são simétricas na largura e têm a porta centralizada, encostada na base.
const box=(b,x,y,w,h,c)=>b.rect(x,y,w,h,OL).rect(x+1,y+1,w-2,h-2,c);
// porta de 18x25 em arco, com maçaneta e degrau
function door(b,cx,base,c='#a86a3d',l='#c98a52',d='#7d4a28',frame='#fff1d6'){
  const y=base-27;
  b.ell(cx-.5,y+9,11,9,OL).rect(cx-12,y+9,23,18,OL).ell(cx-.5,y+9,10,8,frame).rect(cx-11,y+9,21,18,frame);
  b.ell(cx-.5,y+10,9,7,OL).rect(cx-10,y+10,19,17,OL).ell(cx-.5,y+10,8,6,c).rect(cx-9,y+10,17,17,c);
  b.rect(cx-9,y+10,2,15,l).rect(cx-3,y+7,1,18,d).rect(cx+3,y+7,1,18,d).rect(cx+4,y+16,3,3,'#ffd23f').set(cx+4,y+16,'#fff6e2');
  box(b,cx-13,base-3,26,3,'#c3c9d4');
}
// janela acesa
function win(b,x,y,w=14,h=13,frame='#fff1d6'){
  box(b,x,y,w,h,frame);box(b,x+2,y+2,w-4,h-4,'#ffd23f');
  b.rect(x+3,y+3,(w-6)>>1,2,'#fbe88a').rect(x+(w>>1),y+3,1,h-6,'#c8742a').rect(x+3,y+(h>>1),w-6,1,'#c8742a');
}
const flowerBox=(b,x,y)=>{box(b,x,y,16,4,'#a86a3d');for(let i=2;i<14;i+=4)b.rect(x+i,y-1,2,2,'#f7a8b8').set(x+i,y-1,'#ffffff')};

// casa de telhado em duas águas: parede (w/s/l) e telhado (r1/r2/r3)
function cottage({w,l,s,r1,r2,r3,planks,snow}){
  const b=new Bmp(72,66);
  box(b,49,4,9,20,'#c9643a').rect(50,5,7,3,'#e8926a').rect(50,13,7,1,'#a84e2c');
  box(b,6,28,60,38,w).rect(7,29,3,36,l).rect(58,29,7,36,s);
  if(planks)for(let y=34;y<64;y+=6)b.rect(7,y,58,1,s);
  for(let y=0;y<32;y++){const hw=5+Math.round(y);const k=Math.min(36,hw);
    b.rect(36-k,y,k*2,1,OL);if(y>0)b.rect(37-k,y,k*2-2,1,y%5===4?r3:y%5<2?r1:r2)}
  b.rect(0,31,72,1,OL);
  if(snow){for(let y=1;y<12;y++){const k=Math.min(35,4+y);b.rect(36-k,y,k*2,1,y<10?'#ffffff':'#eaf1fb')}
    for(let x=3;x<69;x+=7)b.rect(x,29,5,3,'#ffffff').rect(x+1,32,3,2,'#eaf1fb');
    for(let x=27;x<45;x+=6)b.rect(x,12,3,2,'#ffffff');b.rect(48,2,11,3,'#ffffff')}
  b.ell(36,19,7,7,OL).ell(36,19,6,6,'#fff1d6').ell(36,19,4,4,'#ffd23f').rect(36,15,1,9,'#c8742a').rect(32,19,9,1,'#c8742a');
  win(b,8,39);win(b,50,39);
  if(!snow){flowerBox(b,7,52);flowerBox(b,49,52)}
  door(b,36,66);
  return b.fin();
}

export const HOUSES={
  casaVermelha:()=>cottage({w:'#f2a59a',l:'#f9c4bc',s:'#d88a70',r1:'#f46a5c',r2:'#e8483f',r3:'#b5352e'}),
  casaAzul:()=>cottage({w:'#bfe3ff',l:'#eaf1fb',s:'#8fb8e8',r1:'#4aa3ff',r2:'#2f8fd8',r3:'#2a6fb0'}),
  chale:()=>cottage({w:'#a86a3d',l:'#c98a52',s:'#7d4a28',r1:'#8a5a34',r2:'#7d4a28',r3:'#5a3418',planks:true,snow:true}),
  cabanaPalha(){const b=new Bmp(72,64),p='#e0b63c',l='#f2d35a',d='#b8892a',w='#c98a52';
    box(b,9,28,54,36,w);for(let x=14;x<62;x+=5)b.rect(x,29,1,34,'#a86a3d').rect(x+1,29,1,34,'#e0a468');
    for(let y=0;y<32;y++){const hw=Math.min(36,5+Math.round(y*1.05));
      for(let x=-hw;x<hw;x++){const k=(x+72+(y>>3))%4;b.set(36+x,y+3,y%10>7?d:k===0?d:k===1?l:p)}}
    for(let x=0;x<72;x+=4)b.rect(x,35,2,3,d).rect(x+2,35,2,2,p);
    box(b,27,1,18,4,'#8a5a34');
    for(const x of[12,49]){b.ell(x+5,48,7,7,OL).ell(x+5,48,6,6,'#8a5a34').ell(x+5,48,4,4,'#ffd23f').ell(x+4,46,2,1,'#fbe88a').rect(x+5,44,1,9,'#c8742a')}
    door(b,36,64,'#8a5a34','#a86a3d','#6b4226','#e0b63c');
    return b.fin()},
  tendaGrande(){const b=new Bmp(84,66),a='#f2a03d',al='#ffc27a',c='#fff1d6',cs='#e0cfae';
    b.rect(41,0,2,10,'#6b4226').rect(43,1,10,6,'#3aa0e0').rect(43,1,8,2,'#8fd0ff');
    for(let y=8;y<32;y++){const hw=4+Math.round((y-8)*38/23);
      for(let x=-hw;x<hw;x++){const s=Math.floor((x+.5)/(hw+.01)*3.5+4);b.set(42+x,y,s%2?(x<0?al:a):(x<0?c:cs))}}
    for(let x=4;x<80;x++){const s=Math.floor((x-4)/11);box(b,x,31,1,1,OL);b.rect(x,32,1,34,s%2?(x<42?al:a):(x<42?c:cs))}
    b.rect(3,32,1,34,OL).rect(80,32,1,34,OL);
    for(let x=2;x<82;x+=10)b.rect(x,30,10,4,'#e8483f').rect(x+1,34,8,2,'#e8483f').rect(x+3,36,4,1,'#e8483f').rect(x+1,31,8,1,'#f46a5c');
    for(const x of[14,59])win(b,x,42,12,13,'#e8a02e');
    door(b,42,66,'#7d4a28','#a86a3d','#5a3418','#e8a02e');
    return b.fin()},
  caverna(){const b=new Bmp(82,60),d='#7d8394',m='#9aa1b0',l='#c3c9d4',k='#5b6071';
    b.ell(41,44,39,42,d).ell(13,46,13,16,d).ell(69,46,13,16,d).cutBelow(60);
    b.ell(37,36,30,30,m,true).ell(27,17,14,9,l,true).ell(22,13,5,2,'#e6e9ef',true);
    for(const[x,y,w]of[[9,40,9],[62,26,10],[56,14,6],[68,44,8],[5,52,8],[64,54,9],[15,29,6]])b.over(x,y,w,1,k).over(x+w,y+1,3,1,k);
    b.ell(28,5,10,3,'#58a644',true).ell(54,8,9,3,'#58a644',true).ell(27,4,5,1,'#6cc65a',true).ell(70,33,5,2,'#58a644',true);
    b.ell(41,37,17,18,OL).rect(24,37,35,23,OL).ell(41,37,15,16,k).rect(26,37,31,23,k);
    b.ell(41,39,12,13,'#3a2418').rect(29,39,25,21,'#3a2418');
    b.ell(41,50,8,9,'#c8742a').rect(33,50,17,10,'#c8742a').ell(41,53,5,6,'#f2a03d').rect(36,53,11,7,'#f2a03d').ell(41,56,3,3,'#ffd23f').rect(38,56,7,4,'#ffd23f');
    for(const x of[8,74]){b.rect(x,48,1,12,'#2a7d3b').ell(x-2,49,3,1,'#3fa34a').ell(x+2,53,3,1,'#3fa34a').ell(x,46,2,2,'#f7a8b8').set(x,46,'#ffd23f')}
    box(b,27,57,29,3,m);
    return b.fin()},
  formigueiroGrande(){const b=new Bmp(76,62),r=mulberry(31),m='#a86a3d',l='#c98a52',d='#7d4a28';
    b.ell(37.5,62,37,52,m).ell(33,50,26,34,l).ell(28,30,11,11,'#e0a468');
    for(let i=0;i<150;i++){const x=r()*76|0,y=6+r()*56|0;if(b.get(x,y))b.rect(x,y,2,1,i%3?d:'#ecd09a')}
    b.cutBelow(62);
    for(const[x,y]of[[18,42],[57,42],[37.5,19]]){b.ell(x,y,8,8,OL).ell(x,y,7,7,'#fff1d6').ell(x,y,5,5,'#ffd23f').rect(x,y-5,1,11,'#c8742a').rect(x-5,y,11,1,'#c8742a')}
    b.rect(37,0,2,11,'#6b4226').rect(39,1,11,6,'#e8483f').rect(39,1,11,1,'#ff9a85');
    door(b,38,62,'#8a5a34','#a86a3d','#6b4226','#ecd09a');
    return b.fin()},
  casaCogumelo(){const b=new Bmp(76,66),w='#fff1d6',s='#e0cfae';
    b.ell(37.5,31,37,30,OL).ell(37.5,31,36,29,'#e8483f').ell(31,23,23,16,'#f46a5c').cutBelow(34);
    b.rect(2,32,72,2,'#b5352e').rect(1,34,74,1,OL);
    for(let y=35;y<66;y++){const hw=25+Math.round((y-35)**2/180);b.rect(38-hw,y,hw*2,1,OL).rect(39-hw,y,hw*2-2,1,w).rect(38+hw-8,y,7,1,s)}
    for(const[x,y,rx,ry]of[[37.5,11,7,5],[16,21,5,4],[59,21,5,4],[5,29,2,2],[70,29,2,2],[27,27,3,2],[48,27,3,2]])b.ell(x,y,rx,ry,'#ffffff',true);
    for(const x of[17,58]){b.ell(x,47,7,7,OL).ell(x,47,6,6,'#a86a3d').ell(x,47,4,4,'#ffd23f').rect(x,43,1,9,'#c8742a').rect(x-4,47,9,1,'#c8742a')}
    door(b,38,66,'#a86a3d','#c98a52','#7d4a28',s);
    return b.fin()},
  predio(){const b=new Bmp(64,78),w='#f2a0b4',l='#f7c0ce',s='#d67a92';
    box(b,4,6,56,72,w).rect(5,7,3,70,l).rect(52,7,7,70,s);
    box(b,1,3,62,7,'#fff1d6').rect(2,7,60,2,'#e0cfae');
    box(b,23,0,18,4,'#9aa1b0');
    for(const y of[12,30])for(const x of[8,25,42])win(b,x,y);
    for(const y of[26,44])b.rect(5,y,54,1,s);
    for(let x=14;x<50;x++)b.rect(x,45,1,(x-14)%6<4?6:5,((x-14)/4|0)%2?'#fff1d6':'#3aa0e0');
    b.rect(14,45,36,1,OL);
    win(b,6,54,13,14);win(b,45,54,13,14);
    door(b,32,78,'#3aa0e0','#8fd0ff','#2a6fb0');
    return b.fin()}
};
