/* O lagartão gigante (mesmo visual e paleta do lagartão das surpresas, desenhado nesta escala), as
   partes que ficam de fora e os esconderijos enormes. Peças separadas para se mexerem; tudo em cache. */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

const M='#2fb3a0',L='#7fe0cc',D='#1f8070',BARRIGA='#fbe88a',FAIXA='#e8c97a',PLACA='#f2a03d',ROSA='#f7a8b8',BOCA='#d65a80',UNHA='#fff6e2',BRANCO='#ffffff';

// uma peça desenhada em coordenadas próprias (origem nos pés do bicho), com contorno
function peca(x0,y0,w,h,desenha,s=1){
  const b=new Bmp(Math.ceil(w*s),Math.ceil(h*s)),X=x=>Math.round((x-x0)*s),Y=y=>Math.round((y-y0)*s),R=v=>Math.max(0,v*s);
  const g={
    ell:(x,y,rx,ry,c)=>{b.ell(X(x),Y(y),R(rx),R(ry),c);return g},
    blob:(x,y,rx,ry,c)=>{b.ell(X(x),Y(y),R(rx)+1.5,R(ry)+1.5,OL).ell(X(x),Y(y),R(rx),R(ry),c);return g},
    rect:(x,y,rw,rh,c)=>{b.rect(X(x),Y(y),Math.max(1,Math.round(rw*s)),Math.max(1,Math.round(rh*s)),c);return g},
    over:(x,y,rw,rh,c)=>{b.over(X(x),Y(y),Math.round(rw*s),Math.max(1,Math.round(rh*s)),c);return g},
    tri:(x,top,base,hw,c)=>{b.tri(X(x),Y(top),Y(base),Math.round(hw*s),c);return g}
  };
  desenha(g);
  return{b:b.outline(),x:Math.round(x0*s)-1,y:Math.round(y0*s)-1};
}
const placa=(g,x,y,r)=>g.tri(x,y-r-2,y+r+1,r+1,OL).tri(x,y-r,y+r-1,r-1,PLACA);

/* ---- corpo em partes */
const rabo=k=>peca(20,-96,100,100,g=>{
  for(const[borda,c]of[[2,OL],[0,M]])for(let t=0;t<=1.001;t+=.04)g.ell(30+t*66,-22-Math.sin(t*2.6)*(26+k*10)*t,20-t*14+borda,18-t*13+borda,c);
  for(const t of[.35,.55,.75])placa(g,30+t*66,-40+t*14-Math.sin(t*2.6)*(26+k*10)*t,8-t*4);
});
const placas=()=>peca(0,-128,66,104,g=>{for(const[x,y,r]of[[26,-116,10],[40,-94,11],[48,-70,11],[50,-46,10]])placa(g,x,y,r)});
const corpo=()=>peca(-56,-100,112,102,g=>{
  g.blob(0,-52,43,45,M).ell(-24,-72,5,14,L).ell(26,-40,6,20,D);
  for(const x of[-29,29]){g.blob(x,-10,21,9,M);for(const dx of[-12,0,12])g.ell(x+dx,-6,3,2,UNHA)}
});
const barriga=()=>peca(-34,-80,64,74,g=>{
  g.ell(-2,-42,28,33,BARRIGA);
  for(const y of[-58,-44,-30,-18])g.over(-30,y,58,2,FAIXA);
});
function cara(g,expr){
  g.blob(-4,-124,40,35,M).ell(-4,-108,34,18,L).ell(-24,-146,11,6,L);
  for(const x of[-21,13]){
    if(expr==='escondido')for(let i=-7;i<=7;i++)g.rect(x+i,-134+Math.abs(i)*.7,2,3,OL);
    else if(expr==='gargalhando')for(let i=-6;i<=6;i++)g.rect(x+(x<0?1:-1)*(6-Math.abs(i))-3,-134+i,3,2,OL);
    else{
      const r=expr==='surpreso'?12:10;
      g.blob(x,-136,r,r+2,BRANCO).rect(x-4,-139,8,expr==='surpreso'?8:11,OL).rect(x-3,-138,3,3,BRANCO);
      if(expr==='cansado')g.rect(x-12,-149,24,13,M).rect(x-11,-136,22,2,OL);
    }
  }
  g.rect(-13,-117,4,4,D).rect(6,-117,4,4,D).ell(-32,-112,6,3,ROSA).ell(24,-112,6,3,ROSA);
  if(expr==='gargalhando')g.blob(-4,-101,16,10,BOCA).ell(-4,-96,9,4,ROSA).rect(-14,-109,6,4,UNHA).rect(1,-109,6,4,UNHA);
  else if(expr==='surpreso')g.blob(-4,-101,7,8,BOCA);
  else{
    for(let i=-19;i<=19;i++)g.rect(-4+i,-107+Math.cos(i/19*1.5)*8,2,3,OL);
    if(expr==='cansado')g.blob(3,-95,5,6,ROSA);
    else if(expr==='feliz')g.rect(-9,-99,10,4,ROSA);
  }
}
const cabeca=(expr,s=1,coroa=false)=>peca(-50,coroa?-190:-176,94,coroa?104:90,g=>{
  for(const[x,y,r]of[[-22,-158,7],[-4,-163,9],[15,-156,8]])placa(g,x,y,r);
  cara(g,expr);
  if(coroa){
    for(const x of[-22,-4,14]){g.tri(x,-188,-168,10,OL).tri(x,-184,-168,7,'#ffd23f')}
    g.rect(-32,-171,58,13,OL).rect(-30,-169,54,9,'#ffd23f').rect(-30,-163,54,3,'#e8a02e');
    for(const[x,c]of[[-20,'#f46a5c'],[-5,'#8fd0ff'],[10,'#f46a5c']])g.rect(x,-168,5,5,c);
  }
},s);
// braço: k=0 caído; 1 e 2, acenando
const braco=(lado,k)=>peca(lado<0?-86:20,-124,66,100,g=>{
  const ox=lado*36,hx=k?lado*(k===1?58:64):lado*46,hy=k?(k===1?-102:-94):-44;
  for(const[b,c]of[[2,OL],[0,M]])for(let t=0;t<=1.001;t+=.08)g.ell(ox+(hx-ox)*t,-70+(hy+70)*t,9+b,9+b,c);
  g.blob(hx,hy,12,12,M).ell(hx,hy,6,6,L);
  for(const dx of[-9,0,9])g.blob(hx+dx,hy+(k?-12:12),3,3,k?M:UNHA);
});

export const EXPRESSOES=['feliz','escondido','gargalhando','surpreso','cansado'];
export function pecas(){
  const cab={};for(const e of EXPRESSOES)cab[e]=cabeca(e);
  return{rabo:[rabo(0),rabo(1)],placas:placas(),corpo:corpo(),barriga:barriga(),cabeca:cab,
    esq:[braco(-1,0),braco(-1,1),braco(-1,2)],dir:braco(1,0)};
}
// o lagartão de coroa da figurinha
export const figurinha=()=>cabeca('feliz',.55,true).b.trim();

/* ---- o que fica de fora: cada parte no tamanho pedido, em dois quadros */
export function parteFora(parte,k,q,lado=1){
  const p={
    rabo:()=>peca(-28,-22,56,44,g=>{
      for(const[b,c]of[[1.5,OL],[0,M]])for(let t=0;t<=1.001;t+=.05)g.ell(-18+t*36,8-Math.sin(t*2.4)*(q?20:12)*t,10-t*7+b,10-t*7+b,c);
      placa(g,-6,-3,5);placa(g,6,q?-8:-3,4);
    },k),
    pata:()=>peca(-17,-12,34,24,g=>{
      g.blob(0,q?-2:1,14,8,M).ell(-2,q?-3:0,6,3,L);
      for(const dx of[-9,0,9])g.ell(dx,q?3:6,3,2,UNHA);
    },k),
    placas:()=>peca(-29,-13,58,26,g=>{
      g.ell(0,11,26,6,M);
      placa(g,-17,q?1:3,6);placa(g,0,q?-3:-1,8);placa(g,17,q?3:1,6);
    },k),
    olhos:()=>peca(-19,-12,38,24,g=>{
      g.blob(0,2,16,8,M).ell(-12,6,3,2,ROSA).ell(12,6,3,2,ROSA);
      for(const x of[-8,8]){
        if(q){g.blob(x,-2,6,6,M);g.rect(x-5,-2,11,2,OL)}
        else g.blob(x,-2,6,7,BRANCO).rect(x-2,-4,5,7,OL).rect(x-2,-4,2,2,BRANCO);
      }
    },k),
    barriga:()=>peca(-16,-24,32,48,g=>{
      g.blob(0,0,q?13:11,q?21:19,M).ell(q?2:1,2,q?9:7,q?17:15,BARRIGA);
      for(const y of[-8,0,8])g.over(-8,y,20,2,FAIXA);
    },k)
  }[parte]();
  if(lado<0){
    const b=new Bmp(p.b.w,p.b.h);
    for(let y=0;y<b.h;y++)for(let x=0;x<b.w;x++)b.d[y*b.w+x]=p.b.d[y*b.w+b.w-1-x];
    p.b=b;
  }
  return p.b;
}

/* ---- esconderijos enormes; aceso é a graça das janelas */
export function esconderijo(tipo,w,h,aceso=false){
  const b=new Bmp(w,h),m=w>>1;
  if(tipo==='montanha'){
    b.tri(m,4,h-1,m-3,'#8a86a8').tri(m-22,34,h-1,m-26,'#9d99bc').tri(m,4,30,20,'#fff6e2');
    for(const x of[-12,0,12])b.tri(m+x,28,38,4,'#fff6e2');
    b.ell(20,h-6,18,7,'#3fa34a').ell(w-24,h-5,20,6,'#2a7d3b');
  }else if(tipo==='predio'){
    b.rect(4,8,w-8,h-9,'#e8845c').rect(4,8,w-8,5,'#c8643c').rect(14,1,w-28,8,'#c8643c');
    for(let y=18;y<h-30;y+=18)for(let x=12;x<w-20;x+=20){b.rect(x,y,13,12,OL).rect(x+1,y+1,11,10,aceso?'#ffe566':'#8fd0ff');b.rect(x+2,y+2,3,4,BRANCO)}
    b.rect(m-9,h-22,18,21,OL).rect(m-7,h-20,14,19,'#7d4a28').rect(m+3,h-11,2,3,'#ffd23f');
  }else if(tipo==='arvore'){
    b.rect(m-12,h-52,24,51,'#8a5a34').rect(m-8,h-52,6,51,'#a86a3d').ell(m,h-3,22,3,'#6b4226');
    for(const[x,y,r,c]of[[-26,52,27,'#2a7d3b'],[26,50,27,'#2a7d3b'],[0,30,30,'#3fa34a'],[-30,42,18,'#3fa34a'],[30,40,18,'#3fa34a'],[-6,24,16,'#6cc65a']])b.ell(m+x,y,r,r*.85,c);
    for(const[x,y]of[[-28,48],[8,22],[30,52],[0,60]])b.ell(m+x,y,3,3,'#e8483f');
  }else if(tipo==='nuvem'){
    for(const[x,y,rx,ry]of[[0,32,52,16],[-24,22,22,19],[10,18,28,17],[34,28,18,13]])b.ell(m+x,y,rx,ry,'#f4f4f8');
    b.ell(m-12,14,9,5,BRANCO).ell(m,42,40,5,'#c9d8f0');
    for(const x of[-10,10])for(let i=-4;i<=4;i++)b.rect(m+x+i,30+(i*i>6?0:2),1,2,OL);
    b.ell(m-20,37,4,2,ROSA).ell(m+20,37,4,2,ROSA);
  }else if(tipo==='vulcao'){
    for(let y=12;y<h-1;y++){const hw=18+(y-12)*(m-21)/(h-13);b.rect(Math.round(m-hw),y,Math.round(hw*2),1,y<22?'#c8743c':'#8a5a54')}
    b.ell(m,13,18,5,'#f2a03d').ell(m,13,12,3,'#ffd23f');
    for(const x of[-10,8])b.ell(m+x,22,4,9,'#f2a03d');
    for(const x of[-16,16])for(let i=-6;i<=6;i++)b.rect(m+x+i,48+(i*i>14?0:2),1,2,OL);
    b.ell(m,62,6,3,ROSA);
  }else if(tipo==='barco'){
    b.rect(m-3,4,5,h-30,'#7d4a28').tri(m+24,8,40,22,'#fff6e2').tri(m-24,16,42,18,'#ffd23f').rect(m+1,2,16,9,'#e8483f');
    b.rect(m-30,34,50,18,'#f4f4f8');for(const x of[-22,-6,8])b.ell(m+x,43,4,4,'#8fd0ff');
    for(let y=50;y<h-6;y++){const hw=m-2-(y-50)*.8;b.rect(Math.round(m-hw),y,Math.round(hw*2),1,y<56?'#e8483f':'#a86a3d')}
    for(let x=6;x<w-6;x+=14)b.ell(x,h-6,10,4,'#5aa8e8').ell(x+3,h-8,3,1,'#bfe3ff');
  }else{
    b.rect(2,10,w-4,h-11,'#8a86a8').ell(14,14,14,11,'#3fa34a').ell(w-15,14,14,11,'#3fa34a');
    b.rect(m-24,8,48,h-14,'#5aa8e8');
    for(const x of[-18,-6,6,17])b.rect(m+x,12,3,h-24,'#bfe3ff');
    for(const x of[-24,-9,8,23])b.ell(m+x,h-7,11,6,'#f4f4f8');
  }
  return b.outline();
}
