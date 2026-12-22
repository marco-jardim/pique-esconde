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
      px(x,'#c4924a',0,44,W,2);px(x,'#d9a858',0,46,W,3)}},
  dinos:{nome:'VALE DOS DINOS',base:'#7fb24a',pa:'#8cbe55',pb:'#70a242',trail:['#b98a5a','#9a6e3c'],
    objs:['samambaia','ovoGigante','ossada','pedraMusgo','troncoOco','palmeira','samambaia','arbusto','cogumelo','tronco','pedra'],
    crit:['liz','bird','frog'],
    paint(x,r){tufts(x,r,['#588a34','#a4d466']);flowers(x,r,['#f2a03d','#f7a8b8','#fff6e2'],2600);pebbles(x,r,'#9aa1b0','#7d8394',9000);
      scatter(r,W*H/3800,(a,b)=>fern(x,a,b));
      for(let n=Math.max(2,W*H/22000|0);n>0;n--)tracks(x,r,12+r()*(W-90),66+r()*(H-90));
      px(x,'#8fd0ff',0,0,W,18);px(x,'#bfe3ff',0,18,W,14);px(x,'#ffe2b8',0,32,W,16);
      for(let a=30+r()*40;a<W;a+=90+r()*70){const b=6+r()*8;fe(x,a,b,11,3,'#ffffff');fe(x,a+7,b-2,7,3,'#ffffff')}
      for(let a=-20;a<W+40;a+=46+(r()*24|0)){const h=13+(r()*8|0);       // morros: só a metade de cima
        for(let y=0;y<h;y++){const hw=Math.round(34*Math.sqrt(1-((h-y)/(h+.5))**2));px(x,'#6aa88a',a-hw,49-h+y,hw*2,1)}}
      volcano(x,Math.round(W*(.2+r()*.14)),10,72);
      if(W>520)volcano(x,Math.round(W*(.68+r()*.16)),18,48);
      for(let b=-4;b<W+12;b+=12)fe(x,b,48+(r()*3|0),9,5,'#2a7d3b');
      for(let b=4;b<W;b+=22+(r()*16|0))fern(x,b,50+(r()*3|0));
      for(let b=18;b<W;b+=110+(r()*80|0)){px(x,'#7d5a30',b,24,3,26);
        for(const d of[-1,1])for(let i=0;i<13;i++)px(x,i%3?'#2a7d3b':'#3fa34a',b+1+d*i,23-Math.sin(i/12*Math.PI)*5+i*i/22,2,3)}}},
  cidade:{nome:'CIDADE',base:'#cdc8bd',pa:'#d5d1c7',pb:'#c4bfb3',
    objs:['carro','onibus','banca','lixeira','caixaCorreio','arbustoPraca','carro','caixa','arbustoFlor','vaso','presente'],
    crit:['bird','fly'],
    paint(x,r){
      for(let b=56;b<H;b+=12){px(x,'#b9b4a8',0,b,W,1);for(let a=(b/12%2)*10;a<W;a+=20)px(x,'#b9b4a8',a,b,1,12)}
      // praças: canteiros de grama com flores e caminho
      for(let a=14+(r()*30|0);a<W-60;a+=190+(r()*60|0)){
        const w=80+(r()*40|0),top=H-58-(r()*8|0),h=H-top-6;
        px(x,'#8a8578',a-2,top-2,w+4,h+4);px(x,'#ecd09a',a-1,top-1,w+2,h+2);px(x,'#62b24b',a,top,w,h);
        for(let i=0;i<w*h/45;i++)px(x,r()<.5?'#4c973d':'#7fcc62',a+r()*(w-1),top+r()*(h-2),1,2);
        for(let i=0;i<w*h/320;i++){const fx=a+2+r()*(w-5)|0,fy=top+2+r()*(h-5)|0;px(x,['#fff6e2','#ffd23f','#f7a8b8'][r()*3|0],fx-1,fy,3,1);px(x,'#e8a02e',fx,fy)}
        fe(x,a+w/2,top+h/2,13,8,'#9aa1b0');fe(x,a+w/2,top+h/2,10,6,'#4aa8e8');fe(x,a+w/2,top+h/2,2,2,'#eaf1fb')}
      // rua com faixa e faixa de pedestres
      const y0=Math.round(H*.46);
      if(y0>140)for(let a=90+(r()*50|0);a<W-60;a+=210+(r()*60|0)){   // canteiros com árvore, vista de cima
        const top=74+(r()*(y0-134)|0);
        px(x,'#8a8578',a-2,top-2,48,32);px(x,'#ecd09a',a-1,top-1,46,30);px(x,'#62b24b',a,top,44,28);
        fe(x,a+22,top+14,11,9,'#2a7d3b');fe(x,a+20,top+12,8,6,'#3fa34a');fe(x,a+18,top+10,4,3,'#6cc65a')}
      px(x,'#8a8578',0,y0-3,W,34);px(x,'#eaf1fb',0,y0-3,W,2);px(x,'#eaf1fb',0,y0+29,W,2);px(x,'#5b6071',0,y0,W,28);
      for(let i=0;i<W*28/90;i++)px(x,i%2?'#676c7e':'#52576a',r()*W,y0+r()*27,2,1);
      for(let a=4;a<W;a+=22)px(x,'#ffd23f',a,y0+13,11,2);
      for(let a=40+(r()*60|0);a<W-30;a+=260){px(x,'#5b6071',a-3,y0,30,28);for(let b=y0+2;b<y0+26;b+=6)px(x,'#eaf1fb',a,b,24,3)}
      // prédios ao fundo
      px(x,'#8fd0ff',0,0,W,24);px(x,'#bfe3ff',0,24,W,22);
      for(let a=-6;a<W;){const w=22+(r()*22|0),top=3+(r()*18|0),[c,d]=[['#f2a59a','#d88a70'],['#f2d35a','#d9a858'],['#9be07a','#6cc65a'],['#b8c4d6','#7f8fa8'],['#f7a8b8','#d67a92'],['#ffc27a','#e8a02e']][r()*6|0];
        px(x,OL,a,top-1,w,48-top);px(x,c,a+1,top,w-2,46-top);px(x,d,a+w-5,top,4,46-top);px(x,d,a+1,top,w-2,2);
        for(let wy=top+5;wy<38;wy+=8)for(let wx=a+4;wx<a+w-7;wx+=7){px(x,'#5b6071',wx,wy,4,5);px(x,r()<.45?'#ffd23f':'#eaf1fb',wx+1,wy+1,2,3)}
        a+=w}
      px(x,'#9aa1b0',0,46,W,3);px(x,'#eaf1fb',0,46,W,1)}},
  jardim:{nome:'JARDIM GIGANTE',base:'#b48c5c',pa:'#bf9966',pb:'#a67f51',trail:['#d9b382','#c2a070'],
    objs:['florGigante','folhaGigante','regador','vasoTombado','morangoGigante','joaninha','pinha','botaBorracha','trevo','cogumelo','florGigante'],
    crit:['fly','frog','liz'],
    paint(x,r){
      // tufos de grama sobre a terra
      scatter(r,W*H/1700,(a,b)=>{fe(x,a,b,7+r()*12|0,3+r()*4|0,'#7fb84a')});
      tufts(x,r,['#5f9a38','#9bd05e']);pebbles(x,r,'#d9c2a0','#8a6a48',5000);
      // pétalas caídas
      scatter(r,W*H/2600,(a,b)=>{const c=['#f7a8b8','#fff6e2','#ffd23f'][r()*3|0];px(x,c,a,b,3,1);px(x,c,a-1,b+1,5,2);px(x,c,a,b+3,4,1);px(x,c,a+2,b+4,2,1);px(x,'#ffffff',a,b+1,2,1)});
      // gotas de orvalho
      scatter(r,W*H/3000,(a,b)=>{px(x,'#4f8fc0',a,b+1,3,2);px(x,'#bfe3ff',a,b,3,2);px(x,'#bfe3ff',a+1,b-1);px(x,'#ffffff',a,b)});
      // trilhas de formiguinhas
      for(let n=Math.max(2,W*H/20000|0);n>0;n--)antTrail(x,r,r()*(W-90),66+r()*(H-90));
      // ao fundo: céu, cerca vista de baixo, grama e margaridas enormes
      px(x,'#8fd0ff',0,0,W,22);px(x,'#bfe3ff',0,22,W,26);
      for(let a=4+(r()*14|0);a<W;a+=34){for(let y=0;y<46;y++){const w=8+Math.round(y*14/46),l=a+11-(w>>1);
        px(x,OL,l-1,y,w+2,1);px(x,'#d9b382',l,y,w,1);px(x,'#ecd09a',l,y,3,1);px(x,'#b98a5a',l+w-4,y,4,1)}}
      px(x,OL,0,20,W,9);px(x,'#c9a066',0,21,W,7);px(x,'#e6c088',0,21,W,2);
      for(let b=-4;b<W+8;b+=7+(r()*7|0))blade(x,b,52,20+(r()*30|0),(r()*17|0)-8,r()<.5?'#3f8a34':'#56a83e');
      for(let a=24+(r()*40|0);a<W;a+=80+(r()*60|0))daisy(x,a,12+(r()*14|0));
      for(let b=0;b<W+8;b+=5+(r()*6|0))blade(x,b,54,7+(r()*11|0),(r()*9|0)-4,r()<.5?'#6cc04a':'#8fd05a')}}
};
// lâmina de grama: larga na base, curvando até a ponta
function blade(x,a,base,h,lean,col){for(let i=0;i<h;i++){const t=i/h,w=Math.max(1,Math.round(5*(1-t))),p=a+Math.round(lean*t*t)-(w>>1);
  px(x,'#2a6b2e',p-1,base-i,w+2,1);px(x,col,p,base-i,w,1)}}
function daisy(x,a,b){px(x,'#2a6b2e',a-2,b,5,52-b);px(x,'#56a83e',a-1,b,2,52-b);
  for(let i=0;i<10;i++){const g=i*Math.PI/5,cx=a+Math.cos(g)*10,cy=b+Math.sin(g)*8;fe(x,cx,cy,5,4,'#9aa1b0');fe(x,cx,cy,4,3,'#ffffff')}
  fe(x,a,b,7,6,'#e8a02e');fe(x,a-1,b-1,5,4,'#ffd23f');px(x,'#fbe88a',a-3,b-3,3,2)}
// fila de formiguinhas bem pequenas, cada uma com cabeça, meio e bumbum
function antTrail(x,r,a,b){const ph=r()*6,dir=r()<.5?-1:1;
  for(let i=0;i<10;i++){const p=a+i*9|0,q=b+Math.sin(i*.6+ph)*5|0,c='#5a2a1c';
    px(x,c,p,q,3,3);px(x,c,p+dir*3+(dir<0?1:0),q+1,2,1);px(x,c,p+(dir>0?5:-3),q,2,2);
    px(x,c,p,q+3);px(x,c,p+3,q+3);px(x,'#e8805a',p,q)}}
function fern(x,a,b){for(const[d,c]of[[-1,'#2a7d3b'],[1,'#2a7d3b']])for(let i=0;i<7;i++){px(x,c,a+d*i,b-Math.round(Math.sin(i/6*Math.PI*.8)*5),2,2)}
  for(let i=0;i<8;i++)px(x,'#3fa34a',a,b-i,2,1);px(x,'#9be07a',a,b-8,2,1)}
// pegadas de três dedos, em fila
const FOOT=['.....###.','...####..','.####....','#########','#########','.####....','...####..','.....###.'];
function tracks(x,r,a,b){const dir=r()<.5?-1:1;
  for(let i=0;i<5;i++){const fx=a+i*15|0,fy=b+(i%2)*9+i*dir*2|0;
    FOOT.forEach((row,j)=>{for(let k=0;k<9;k++)if(row[k]==='#')px(x,'#4f7a2c',fx+k,fy+j)})}}
function volcano(x,cx,top,hw){const base=50;
  for(let y=top;y<base;y++){const k=Math.round(7+(y-top)/(base-top)*hw);
    px(x,OL,cx-k-1,y,k*2+2,1);px(x,'#8a5a4a',cx-k,y,k*2,1);px(x,'#a86a55',cx-k,y,k*.7,1);px(x,'#6b4238',cx+k*.45,y,k*.55,1)}
  fe(x,cx,top,8,2,'#f2a03d');px(x,'#ffd23f',cx-4,top,8,1);
  for(const[d,h]of[[-6,9],[-1,5],[4,12]]){px(x,'#e8483f',cx+d,top+1,3,h);px(x,'#f2a03d',cx+d,top+1,1,h-2)}
  for(const[dx,dy,rr,c]of[[1,-4,3,'#d6dbe6'],[6,-6,4,'#eaf1fb'],[14,-5,5,'#eaf1fb'],[23,-7,3,'#ffffff']]){fe(x,cx+dx,top+dy,rr+1,rr,c);px(x,'#ffffff',cx+dx-2,top+dy-rr+1,3,1)}
}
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
