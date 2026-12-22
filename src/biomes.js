import {OL,clamp,mkCanvas,mulberry} from './util.js';

// tamanho do mapa que está sendo pintado
let W=0,H=0;

export function fe(x,cx,cy,rx,ry,col){x.fillStyle=col;
  for(let yy=-ry;yy<=ry;yy++){const hw=Math.round(rx*Math.sqrt(Math.max(0,1-(yy*yy)/(ry*ry+.01))));if(hw>0)x.fillRect(Math.round(cx-hw),Math.round(cy+yy),hw*2,1)}}

/* ---- peças de cenário usadas pelos biomas */
export const px=(x,c,a,b,w=1,h=1)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h)};
export function scatter(r,n,fn){for(let i=0;i<n;i++)fn(r()*W|0,56+r()*(H-62)|0)}
export function tufts(x,r,cols){scatter(r,W*H/110,(a,b)=>{const c=cols[r()*cols.length|0];px(x,c,a,b,1,2);px(x,c,a+2,b+1)})}
export function dots(x,r,cols,den=140){scatter(r,W*H/den,(a,b)=>px(x,cols[r()*cols.length|0],a,b,r()<.3?2:1,1))}
export function flowers(x,r,cols,den=1500){scatter(r,W*H/den,(a,b)=>{const c=cols[r()*cols.length|0];px(x,c,a-1,b,3,1);px(x,c,a,b-1,1,3);px(x,'#e8a02e',a,b)})}
export function pebbles(x,r,c1,c2,den=5000){scatter(r,W*H/den,(a,b)=>{px(x,c2,a,b+1,3,1);px(x,c1,a,b,3,1);px(x,c1,a+1,b-1)})}
export function trail(x,r,col,edge){
  const y0=74+r()*(H-96),amp=5+r()*12,f=.014+r()*.02,ph=r()*6,wd=4+(r()*3|0);
  const yy=p=>clamp(y0+Math.sin(p*f+ph)*amp+Math.sin(p*f*2.7+ph)*amp*.3,60,H-8);
  for(let p=-4;p<W+4;p+=2)fe(x,p,yy(p),3,wd+1,edge);
  for(let p=-4;p<W+4;p+=2)fe(x,p,yy(p),3,wd-1,col);
}
export function fence(x,snow){const fy=33;
  px(x,'rgba(20,40,40,.25)',0,fy+14,W,3);
  px(x,OL,0,fy+2,W,4);px(x,OL,0,fy+8,W,4);px(x,'#ecd09a',0,fy+3,W,2);px(x,'#ecd09a',0,fy+9,W,2);px(x,'#c9a066',0,fy+4,W,1);px(x,'#c9a066',0,fy+10,W,1);
  for(let p=5;p<W;p+=16){px(x,OL,p-1,fy-1,6,17);px(x,OL,p,fy-2,4,1);px(x,'#ecd09a',p,fy,4,15);px(x,'#c9a066',p+3,fy,1,15);if(snow)px(x,'#ffffff',p,fy-1,4,2)}
  if(snow){px(x,'#ffffff',0,fy+2,W,1);px(x,'#ffffff',0,fy+8,W,1)}
}
export function forest(x,r,d,m,l){
  px(x,d,0,0,W,30);
  for(let b=-4;b<W+12;b+=13)fe(x,b,26+(r()*4|0),10,8,d);
  for(let b=-4;b<W+12;b+=13){fe(x,b+r()*6,15+r()*9,7,5,m);fe(x,b+r()*8-2,8+r()*8,4,2,l)}
}
// Cada bioma: cores do chão, borda do topo, enfeites e a lista de esconderijos que podem aparecer.
export const BIO={
  fazenda:{nome:'FAZENDA',base:'#62b24b',pa:'#6dbd54',pb:'#58a644',trail:['#d9b382','#c2a070'],
    objs:['arvore','arbusto','pedra','barril','caixa','feno','barraca','casinha','poco','vaso','tronco','cogumelo'],
    crit:['bird','frog','fly'],
    paint(x,r){tufts(x,r,['#4c973d','#7fcc62']);flowers(x,r,['#fff6e2','#ffd23f','#f7a8b8','#bfe3ff']);forest(x,r,'#1f5a34','#2c7a41','#3f9950');fence(x)}},
  bosque:{nome:'BOSQUE',base:'#9aa648',pa:'#a8b452',pb:'#8a963e',trail:['#c9a066','#b08a54'],amb:'leaf',
    objs:['arvoreOutono','arvoreAmarela','arbustoOutono','cogumelo','tronco','pedra','barraca','feno','caixa','poco','arvoreOutono'],
    crit:['bird','frog','fly'],
    paint(x,r){tufts(x,r,['#7a8736','#bcc866']);dots(x,r,['#e8483f','#f2a03d','#ffd23f','#c8742a'],90);
      scatter(r,W*H/5000,(a,b)=>{px(x,'#fff1d6',a,b,1,2);px(x,'#e8483f',a-1,b-1,3,1);px(x,'#e8483f',a,b-2)});
      forest(x,r,'#6e2c14','#c8562a','#f2a03d');fence(x)}},
  praia:{nome:'PRAIA',base:'#ecd9a0',pa:'#f4e4b4',pb:'#e2cb8c',
    objs:['palmeira','guardasol','castelo','barco','bau','pedra','barril','arbustoFlor','caixa','palmeira'],
    crit:['gull','crab','fly'],
    paint(x,r){dots(x,r,['#d4bb7c','#fff4d0']);pebbles(x,r,'#c9c9dd','#9aa1b0',7000);
      scatter(r,W*H/2600,(a,b)=>{const c=['#f7a8b8','#fff6e2','#ffc27a'][r()*3|0];px(x,c,a,b,3,2);px(x,c,a+1,b-1);px(x,'#d4bb7c',a,b+2,3,1)});
      scatter(r,W*H/9000,(a,b)=>{px(x,'#f2a03d',a-2,b,5,1);px(x,'#f2a03d',a,b-2,1,5);px(x,'#f2a03d',a-1,b-1,3,3);px(x,'#ffd27a',a,b)});
      px(x,'#2f8fd8',0,0,W,26);px(x,'#4aa8e8',0,26,W,18);
      for(let i=0;i<W/5;i++)px(x,i%3?'#8fd0ff':'#bfe3ff',r()*W,3+r()*36,3+r()*7|0,1);
      const ph=r()*6;
      for(let p=0;p<W;p++){const e=40+Math.round(Math.sin(p/11+ph)*2+Math.sin(p/4.3+ph)*1);
        px(x,'#4aa8e8',p,36,1,e-36);px(x,'#ffffff',p,e,1,3);px(x,'#bfe3ff',p,e+3,1,1);px(x,'#d6c088',p,e+4,1,5)}}},
  neve:{nome:'NEVE',base:'#eaf1fb',pa:'#f8fbff',pb:'#dbe6f5',trail:['#d6e2f3','#c3d3ea'],amb:'snow',
    objs:['pinheiro','boneco','iglu','presente','monteNeve','pedraNeve','troncoNeve','cabana','barril','pinheiro'],
    crit:['bird','fly','gull'],
    paint(x,r){dots(x,r,['#cfdcf0','#ffffff'],170);pebbles(x,r,'#9aa1b0','#7d8394',9000);
      scatter(r,W*H/7000,(a,b)=>{const rx=8+r()*10|0,ry=3+r()*3|0;fe(x,a,b,rx+1,ry+1,'#a9bedb');fe(x,a,b,rx,ry,'#cfe6fb');px(x,'#ffffff',a-rx/2,b-1,rx/2|0,1);px(x,'#ffffff',a+2,b+1,3,1)});
      scatter(r,W*H/6000,(a,b)=>{px(x,'#8a5a34',a,b,5,1);px(x,'#8a5a34',a+2,b-1,1,1);px(x,'#8a5a34',a+3,b+1,2,1)});
      px(x,'#1c4f4a',0,0,W,34);
      for(let b=-6;b<W+12;b+=11){const ap=4+(r()*9|0),hw=8;for(let y=ap;y<36;y++){const k=1+Math.round((y-ap)/(36-ap)*hw);px(x,'#236b5a',b-k,y,k*2,1);px(x,'#2f8f6e',b-k+1,y,Math.max(1,k/2|0),1);if(y<ap+4)px(x,'#ffffff',b-k,y,k*2,1)}}
      for(let b=-6;b<W+12;b+=9)fe(x,b,40+(r()*3|0),9,5,'#ffffff');
      for(let b=0;b<W+12;b+=14)fe(x,b,45,10,3,'#eaf1fb');fence(x,true)}},
  deserto:{nome:'DESERTO',base:'#e7b96a',pa:'#efc67d',pb:'#d9a858',trail:['#d9a858','#c4924a'],
    objs:['cacto','pedraVermelha','barracaAzul','vaso','poco','bau','arbustoSeco','caixa','barril','tronco','cacto'],
    crit:['liz','bird','fly'],
    paint(x,r){dots(x,r,['#c99a4e','#f6d596']);pebbles(x,r,'#c9643a','#a84e2c',6000);
      scatter(r,W*H/5000,(a,b)=>{px(x,'#c4924a',a,b,4,1);px(x,'#c4924a',a+3,b+1,3,1);px(x,'#c4924a',a+1,b-1,1,1)});
      scatter(r,W*H/7000,(a,b)=>{px(x,'#9a8a3c',a,b-2,1,3);px(x,'#9a8a3c',a-2,b-1,1,2);px(x,'#9a8a3c',a+2,b-1,1,2)});
      px(x,'#ffd9a0',0,0,W,14);px(x,'#ffc88a',0,14,W,10);px(x,'#f6b26a',0,24,W,10);
      fe(x,W*(.2+r()*.6),12,7,7,'#fff6e2');
      for(let b=-10;b<W;){const w=24+(r()*40|0),top=10+(r()*14|0);
        px(x,'#b5552e',b,top,w,46-top);px(x,'#d97a4a',b,top,w,2);px(x,'#c9643a',b,top+2,3,46-top);
        for(let y=top+6;y<44;y+=5)px(x,'#96421f',b,y,w,1);
        px(x,'#96421f',b+w-3,top+2,3,46-top);b+=w+(r()*26|0)}
      px(x,'#c4924a',0,44,W,2);px(x,'#d9a858',0,46,W,3)}}
};
// Pinta o chão de um mapa de w x h pixels.
export function mkBG(Lv,w,h){
  W=w;H=h;
  const c=mkCanvas(W,H),x=c.getContext('2d'),r=mulberry(Lv.seed*7+3),B=BIO[Lv.biome];
  px(x,B.base,0,0,W,H);
  for(let i=0;i<W*H/2600;i++)fe(x,r()*W,54+r()*(H-54),10+r()*16|0,4+r()*6|0,B.pa);
  for(let i=0;i<W*H/4200;i++)fe(x,r()*W,54+r()*(H-54),8+r()*10|0,3+r()*4|0,B.pb);
  if(B.trail&&r()<.65)trail(x,r,B.trail[0],B.trail[1]);
  B.paint(x,r);
  return c;
}
