import {OL,mulberry} from '../util.js';
import {Bmp} from './bmp.js';

/* ------------------------------------------------------------------ móveis */
// Mesmo formato de T em spots.js. Todos têm onde esconder um bichinho de 16x20.
// Bloco com contorno interno, para separar as peças dentro da silhueta.
const box=(b,x,y,w,h,c)=>b.rect(x,y,w,h,OL).rect(x+1,y+1,w-2,h-2,c);

export const FURN={
  cama(){const b=new Bmp(46,30),w='#8a5a34',d='#6b4226',l='#a86a3d';
    box(b,0,0,9,30,w).rect(1,1,2,28,l).rect(6,1,2,28,d);
    box(b,37,11,9,19,w).rect(38,12,2,17,l);
    box(b,7,13,32,11,'#fff6e2').rect(8,21,30,2,'#e0cfae');
    b.ell(14,12,6,4,OL).ell(14,12,5,3,'#ffffff').rect(11,14,8,1,'#c9c9dd');       // travesseiro
    box(b,19,11,20,15,'#f27a9c').rect(20,12,18,2,'#f7a8b8').rect(20,22,18,3,'#d65a80');
    box(b,19,11,5,15,'#fff1d6');
    [[28,16],[34,19],[29,20]].forEach(([x,y])=>b.rect(x,y,2,2,'#ffd23f'));
    return b.fin()},
  armario(){const b=new Bmp(32,48),m='#a86a3d',l='#c98a52',d='#7d4a28';
    box(b,0,0,32,6,l).rect(1,4,30,1,d);
    box(b,2,5,28,39,m);
    for(const x of[4,16]){box(b,x,8,12,33,m).rect(x+1,9,10,2,l).rect(x+1,9,2,31,l).rect(x+9,11,2,29,d);
      box(b,x+3,13,6,10,d).rect(x+4,14,4,1,'#6b4226');box(b,x+3,27,6,10,d).rect(x+4,28,4,1,'#6b4226')}
    b.rect(13,24,2,4,'#ffd23f').rect(17,24,2,4,'#ffd23f');
    box(b,3,43,5,5,d);box(b,24,43,5,5,d);
    return b.fin()},
  sofa(){const b=new Bmp(46,30),g='#3fa34a',l='#6cc65a',d='#2a7d3b';
    box(b,5,0,36,19,g).rect(6,1,34,2,l).rect(22,2,2,16,d);
    box(b,7,15,17,10,g).rect(8,16,15,2,l).rect(8,22,15,2,d);
    box(b,23,15,16,10,g).rect(24,16,14,2,l).rect(24,22,14,2,d);
    for(const x of[0,37]){box(b,x,11,9,16,g).rect(x+1,12,7,3,l).rect(x+6,15,2,11,d)}
    box(b,8,24,30,3,d);
    for(const x of[3,39])box(b,x,26,4,4,'#8a5a34');
    b.ell(14,12,4,4,'#ffd23f').ell(13,11,2,2,'#fbe88a');
    return b.fin()},
  cortina(){const b=new Bmp(38,48),r='#e8483f',l='#f46a5c',d='#b5352e';
    box(b,0,1,38,3,'#c98a52');b.ell(1,2,2,2,'#ffd23f').ell(36,2,2,2,'#ffd23f');
    for(let y=4;y<47;y++){const t=y<28?(y-4)/24:1-(y-28)/30,hw=Math.round(18-5*Math.max(0,t));
      for(const[x0,dir]of[[1,1],[36,-1]])for(let i=0;i<hw;i++){const k=i%6;b.set(x0+dir*i,y,k<2?l:k<4?r:d)}}
    for(let x=1;x<37;x+=6)b.rect(x+1,47,4,1,d);
    for(const x of[1,24])b.rect(x,28,13,3,'#ffd23f').rect(x,30,13,1,'#e8a02e');
    box(b,2,4,34,5,r).rect(3,5,32,1,l);
    return b.fin()},
  banheira(){const b=new Bmp(46,30),w='#eaf1fb',s='#c3d3ea';
    for(const x of[7,33]){box(b,x,23,6,7,'#e8a02e').rect(x+1,24,2,3,'#ffd23f')}
    b.ell(23,9,20,17,OL).ell(23,9,19,16,w).cutAbove(10);
    b.over(32,10,14,18,s).over(6,23,34,4,s).over(6,13,3,8,'#ffffff');
    box(b,0,7,46,6,'#ffffff').rect(1,10,44,2,s);
    for(const[x,y,rr]of[[9,6,4],[16,4,4],[23,6,3],[30,5,4],[36,7,3]])b.ell(x,y,rr,rr-1,'#8fd0ff').ell(x-1,y-1,rr-2,rr-3,'#ffffff');
    b.ell(33,2,2,2,'#bfe3ff').set(32,1,'#ffffff');
    return b.fin()},
  mesa(){const b=new Bmp(46,32),y='#ffd23f',l='#fbe88a',d='#e8a02e';
    box(b,18,3,9,9,'#3aa0e0').rect(19,4,2,7,'#8fd0ff');
    b.ell(18,2,2,2,'#e8483f').ell(27,2,2,2,'#f7a8b8').ell(22,1,2,1,'#ffffff').set(18,2,y).set(27,2,y);
    box(b,1,11,44,7,l);
    for(let x=3;x<43;x++){const k=(x-3)%8,h=k<2?31:k<6?30:29;b.rect(x,17,1,h-17,k<2?l:k<6?y:d)}
    b.rect(2,18,1,11,d).rect(3,17,40,1,d).rect(3,25,40,2,'#ffffff');
    return b.fin()},
  geladeira(){const b=new Bmp(28,48),w='#eaf1fb',s='#c3d3ea';
    box(b,0,0,28,45,w).rect(2,2,3,41,'#ffffff').rect(22,1,5,43,s);
    b.rect(1,16,26,1,OL).rect(1,17,26,1,s);
    for(const[y,h]of[[6,8],[20,12]])box(b,19,y,4,h,'#9aa1b0');
    b.rect(7,4,4,4,'#e8483f').rect(12,8,3,3,'#ffd23f').rect(8,22,8,9,'#fff6e2').rect(10,24,4,3,'#6cc65a').rect(11,21,2,2,'#3aa0e0');
    box(b,2,44,5,4,'#7d8394');box(b,21,44,5,4,'#7d8394');
    return b.fin()},
  bauBrinquedos(){const b=new Bmp(38,32),a='#3aa0e0',l='#8fd0ff',d='#2a6fb0';
    box(b,2,0,34,9,d).rect(3,1,32,2,a);                                        // tampa aberta
    b.ell(10,12,6,6,OL).ell(10,12,5,5,'#e8483f').ell(8,10,2,2,'#ff9a85');       // bola
    b.ell(21,8,3,3,'#a86a3d').ell(29,8,3,3,'#a86a3d').ell(25,13,6,5,'#a86a3d').ell(21,8,1,1,'#e8c9a0').ell(29,8,1,1,'#e8c9a0');
    b.rect(23,12,1,2,OL).rect(27,12,1,2,OL);
    box(b,0,15,38,15,a).rect(1,16,36,2,l).rect(1,26,36,3,d);
    box(b,0,13,38,4,'#ffd23f');
    b.rect(18,19,2,7,'#ffd23f').rect(15,21,8,3,'#ffd23f').rect(17,20,4,5,'#ffd23f');
    for(const x of[2,31])box(b,x,29,5,3,'#8a5a34');
    return b.fin()},
  estante(){const b=new Bmp(34,48),m='#a86a3d',l='#c98a52',d='#6b4226';
    box(b,0,0,34,48,m).rect(1,1,32,2,l).rect(1,3,2,44,l);
    const cols=['#e8483f','#3aa0e0','#ffd23f','#3fa34a','#f7a8b8','#fff1d6','#f2a03d'],r=mulberry(11);
    for(const y of[4,18,32]){b.rect(4,y,26,12,d);
      for(let x=4;x<29;){const w=r()<.5?3:4,h=7+(r()*5|0),c=cols[r()*cols.length|0];if(x+w>30)break;
        b.rect(x,y+12-h,w,h,c).rect(x+w-1,y+12-h,1,h,OL).rect(x,y+14-h,w-1,1,'#fff6e2');x+=w}
      b.rect(3,y+12,28,2,l)}
    return b.fin()},
  cesto(){const b=new Bmp(32,30),m='#c98a52',l='#e0a468',d='#8a5a34';
    b.ell(16,6,13,5,OL).ell(16,6,12,4,m).ell(14,4,7,2,l).rect(14,0,5,2,d);
    b.rect(3,9,26,5,'#3a2418').ell(9,11,5,3,'#fff6e2').ell(22,12,4,2,'#f7a8b8').rect(23,12,4,8,'#f7a8b8');
    for(let y=13;y<30;y++){const hw=15-Math.max(0,(y-18)/4|0);
      for(let x=16-hw;x<16+hw;x++)b.set(x,y,((x>>2)+(y>>2))%2?m:(x<10?l:m))}
    for(let y=16;y<28;y+=4)b.over(0,y,32,1,d);
    for(let x=3;x<30;x+=4)b.over(x,14,1,15,d);
    box(b,0,13,32,3,l);b.rect(23,13,4,7,'#f7a8b8').rect(23,19,4,1,'#d65a80');
    return b.fin()},
  poltrona(){const b=new Bmp(36,36),o='#f2a03d',l='#ffc27a',d='#c8742a';
    b.ell(18,10,13,11,OL).ell(18,10,12,10,o).ell(14,6,6,4,l);
    box(b,6,10,24,14,o).rect(6,10,24,1,o).rect(27,11,2,12,d);
    box(b,7,21,22,10,o).rect(8,22,20,2,l).rect(8,28,20,2,d);
    for(const x of[0,27]){box(b,x,17,9,16,o).rect(x+1,18,7,3,l).rect(x+6,21,2,11,d)}
    box(b,8,30,20,3,d);
    for(const x of[2,30])box(b,x,32,4,4,'#8a5a34');
    for(const[x,y]of[[13,12],[22,12],[18,16]])b.rect(x,y,2,2,d);
    return b.fin()},
  planta(){const b=new Bmp(34,48),g='#3fa34a',d='#2a7d3b',l='#6cc65a';
    b.rect(16,20,2,16,d);
    for(const[x,y,rx,ry]of[[8,27,8,5],[26,26,8,5],[7,15,7,6],[27,14,7,6],[17,9,8,9],[17,23,9,7]]){
      b.ell(x,y,rx,ry,d).ell(x-1,y-1,rx-2,ry-2,g).ell(x-2,y-2,rx-5,ry-4,l);
      for(let i=-rx+3;i<rx-2;i++)b.set(x+i,y+(i>>2),d)}
    for(let y=35;y<48;y++){const hw=11-((y-35)/3|0);b.rect(17-hw,y,hw*2,1,'#c9643a');b.rect(17+hw-4,y,4,1,'#a84e2c');b.rect(18-hw,y,2,1,'#e8926a')}
    box(b,4,33,26,5,'#d97a4a');
    return b.fin()}
};
