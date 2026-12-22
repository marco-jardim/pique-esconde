import {OL} from '../util.js';
import {Bmp} from './bmp.js';

/* --------------------------------------------------------------- surpresas */
// Cada estado é uma lista de quadros. Quadros podem ter tamanhos diferentes: ancorar pela base, ao centro.
const box=(b,x,y,w,h,c)=>b.rect(x,y,w,h,OL).rect(x+1,y+1,w-2,h-2,c);
const blob=(b,x,y,rx,ry,c)=>b.ell(x,y,rx+1,ry+1,OL).ell(x,y,rx,ry,c);
const eye=(b,x,y)=>b.rect(x,y,3,4,OL).set(x,y,'#ffffff');
function starAt(b,cx,cy,c,h){
  ['....y....','...yyy...','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.']
    .forEach((r,j)=>{for(let i=0;i<9;i++)if(r[i]==='y')b.set(cx-4+i,cy-4+j,j<4&&i<5?h:c)});
  return b}

/* ---- cano com cogumelinho */
function pipe(peek){const b=new Bmp(38,60),m='#3fa34a',l='#9be07a',l2='#6cc65a',d='#2a7d3b',base=60;
  const top=base-36;
  if(peek){const y=top+6-peek;                              // o cogumelinho sobe de dentro do cano
    blob(b,19,y,10,7,'#f2a03d');b.ell(16,y-2,5,3,'#ffc27a');
    for(const[x,yy]of[[13,-2],[21,-5],[25,1]])b.ell(x,y+yy,1,1,'#fff6e2');
    box(b,12,y+4,15,14,'#fff1d6');eye(b,15,y+6);eye(b,21,y+6);
    b.rect(18,y+11,3,1,OL).rect(13,y+10,2,1,'#f7a8b8').rect(24,y+10,2,1,'#f7a8b8');
    b.rect(0,top,38,base-top,null)}
  box(b,4,top+9,30,base-top-9,m);b.rect(7,top+10,4,25,l2).rect(8,top+10,2,25,l).rect(26,top+10,7,25,d);
  box(b,0,top,38,11,m);b.rect(3,top+1,4,9,l2).rect(4,top+1,2,9,l).rect(29,top+1,8,9,d).rect(1,top+1,36,1,l2);
  box(b,4,base-11,30,4,d);for(const x of[8,18,28])b.rect(x,base-10,2,2,'#ffd23f');
  if(peek)b.ell(19,top+1,13,1,d);
  return b.fin()}

/* ---- bloco dourado com estrela, e a moeda */
function block(state,glint){
  const squash=state==='batido'?4:0,w=24+squash,h=24-squash,b=new Bmp(w,h);
  const[m,l,d]=state==='vazio'?['#9aa1b0','#c3c9d4','#7d8394']:['#ffd23f','#fbe88a','#e8a02e'];
  b.rect(2,0,w-4,h,m).rect(0,2,w,h-4,m).rect(1,1,w-2,h-2,m);
  b.rect(2,0,w-4,2,l).rect(0,2,2,h-4,l).rect(2,h-2,w-4,2,d).rect(w-2,2,2,h-4,d);
  for(const[x,y]of[[2,2],[w-5,2],[2,h-5],[w-5,h-5]])b.rect(x+1,y,1,3,d).rect(x,y+1,3,1,d);
  if(state!=='vazio'){
    const cy=h>>1,cx=w>>1;
    for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])starAt(b,cx+dx,cy+dy,d,d);
    starAt(b,cx,cy,state==='batido'?'#ffffff':'#fff1d6','#ffffff');
  }else b.rect(8,9,8,6,d).rect(9,8,6,8,d).rect(9,10,6,4,m);
  if(glint)b.rect(4,5,1,3,'#ffffff').rect(3,6,3,1,'#ffffff').rect(w-6,h-6,2,2,'#ffffff');
  return b.fin()}
function coin(rx,star){const b=new Bmp(17,19);
  b.ell(8,9,rx,8,'#e8a02e').ell(8,9,Math.max(0,rx-2),6,'#ffd23f').ell(8-rx/2,6,Math.max(0,rx/4-1),2,'#fbe88a');
  if(star)starAt(b,8,9,'#e8a02e','#e8a02e');else b.rect(8,5,1,9,'#fff1d6');
  return b.fin()}

/* ---- lagartão simpático */
function lizard({arm=0,mouth=false,bubbles=0}={}){
  const b=new Bmp(62,70),m='#2fb3a0',l='#7fe0cc',d='#1f8070',belly='#fbe88a',plate='#f2a03d';
  // rabo, placas, corpo
  for(const[g,c]of[[1,OL],[0,m]])for(let t=0;t<=1;t+=.05)b.ell(40+t*17,60-Math.sin(t*2.4)*14*t,8-t*5+g,7-t*4+g,c);
  for(const[x,y,r]of[[40,9,5],[45,18,6],[48,29,6],[50,40,6],[57,44,3]]){b.tri(x,y-r,y+r,r,OL).tri(x,y-r+2,y+r-1,r-2,plate)}
  blob(b,31,46,17,19,m);blob(b,29,18,16,15,m);
  b.ell(31,45,16,18,m).ell(29,29,11,7,m).ell(30,51,11,14,belly);
  for(const y of[44,50,56,61])b.over(22,y,17,1,'#e8c97a');
  b.ell(22,9,6,3,l).ell(17,42,2,7,l);
  // cara
  b.ell(24,24,13,7,l);
  for(const x of[18,32]){b.ell(x,14,4,5,OL).ell(x,14,3,4,'#ffffff').rect(x-1,13,3,4,OL).set(x-1,13,'#ffffff')}
  b.rect(19,21,2,2,d).rect(27,21,2,2,d).ell(13,23,2,1,'#f7a8b8').ell(37,23,2,1,'#f7a8b8');
  if(mouth)blob(b,21,28,3,3,'#d65a80');
  else{for(let x=17;x<=31;x++)b.set(x,26+Math.round(Math.sin((x-17)/14*Math.PI)*3),OL);b.rect(22,29,5,2,'#f7a8b8')}
  // braços
  blob(b,45,42,3,6,m);
  if(arm){const hx=arm===1?7:11,hy=arm===1?31:29;
    for(let t=0;t<=1;t+=.2)blob(b,17+(hx-17)*t,42+(hy-42)*t,3,3,m);
    for(let t=0;t<=1;t+=.2)b.ell(17+(hx-17)*t,42+(hy-42)*t,3,3,m);
    blob(b,hx,hy,4,4,m);for(const dx of[-4,0,4])blob(b,hx+dx,hy-5,1,1,m);b.ell(hx,hy,2,2,l)}
  else{blob(b,16,46,4,7,m);b.rect(13,52,2,2,'#fff6e2').rect(17,52,2,2,'#fff6e2')}
  // pés
  for(const x of[18,43]){blob(b,x,63,8,4,m);for(const dx of[-5,0,5])b.ell(x+dx,65,1,1,'#fff6e2')}
  const dots=[[10,33,3,'#f7a8b8'],[7,20,4,'#8fd0ff'],[9,44,3,'#ffd23f'],[5,8,3,'#9be07a'],[5,54,3,'#f46a5c']];
  for(let i=0;i<bubbles;i++){const[x,y,r,c]=dots[i];blob(b,x,y,r,r,c);b.rect(x-r+1,y-r+1,2,2,'#ffffff')}
  return b}
// monte de terra: mesma largura em todos os quadros, para o bicho não "pular" de lado
function mound(b){b.ell(31,72,36,6,'#8a5a34').ell(20,68,9,1,'#a86a3d').ell(45,69,8,1,'#6b4226');return b.fin()}
function rising(k){const src=lizard(),b=new Bmp(62,70),dy=Math.round((1-k)*66);
  for(let y=0;y<70-dy;y++)for(let x=0;x<62;x++){const v=src.get(x,y);if(v)b.set(x,y+dy,v)}
  return mound(b)}

/* ---- caminhão que vira robô */
const lerp=(a,z,k)=>a.map((v,i)=>Math.round(v+(z[i]-v)*k));
function wheel(b,x,y){b.ell(x,y,7,7,OL).ell(x,y,5,5,'#5b6071').ell(x,y,3,3,'#c3c9d4').ell(x,y,1,1,'#5b6071')}
// k = 0: caminhão; k = 1: robô. As mesmas peças deslizam de um para o outro.
function truckbot(k,wave=0){
  const b=new Bmp(68,74),o='#f2a03d',ol='#ffc27a',od='#c8742a',t='#22b5b0',tl='#8fe8e0',td='#17807c';
  if(k>.3){
    const legH=Math.round(22*k);
    for(const x of[21,37]){box(b,x,66-legH,11,legH+1,t);b.rect(x+1,67-legH,2,legH-1,tl)}
  }
  const[bx,by,bw,bh]=lerp([2,38,42,22],[17,24,34,25],k);
  box(b,bx,by,bw,bh,o);b.rect(bx+1,by+1,bw-2,2,ol).rect(bx+1,by+bh-5,bw-2,4,od);
  if(k<.5)for(let x=bx+6;x<bx+bw-4;x+=7)b.rect(x,by+4,2,bh-10,od);
  else{box(b,bx+8,by+5,bw-16,11,t);starAt(b,bx+(bw>>1),by+10,'#ffd23f','#fbe88a');box(b,bx+4,by+bh-6,bw-8,6,td)}
  const[cx,cy,cw,ch]=lerp([45,42,20,18],[23,4,22,21],k);
  box(b,cx,cy,cw,ch,t);b.rect(cx+1,cy+1,cw-2,2,tl);
  if(k<.5){box(b,cx+7,cy+4,11,8,'#bfe3ff');b.rect(cx+9,cy+5,2,4,'#ffffff').rect(cx+cw-3,cy+13,2,3,'#ffd23f')}
  else{box(b,cx+3,cy+5,cw-6,10,'#2a3550');for(const x of[cx+6,cx+cw-9])b.rect(x,cy+7,3,4,'#5ff0ff').set(x,cy+7,'#ffffff');
    b.rect(cx+8,cy+17,cw-16,1,OL).rect(cx+9,cy+18,cw-18,1,OL);
    b.rect(cx+(cw>>1)-1,cy-3,2,3,td);blob(b,cx+(cw>>1),cy-3,1,1,'#ffd23f')}
  if(k>.3){
    const arm=(x,y,h)=>{box(b,x,y,8,h,t);b.rect(x+1,y+1,2,h-2,tl);blob(b,x+3,y+h+1,4,3,o)};
    arm(8,31,Math.round(17*k));
    if(wave){const top=wave===1?10:12,dx=wave===1?0:3;
      box(b,52,28,10,8,t);box(b,55+dx,top+4,7,22-top+6,t);blob(b,58+dx,top,4,4,o);for(const f of[-3,0,3])blob(b,58+dx+f,top-5,1,1,o)}
    else arm(52,31,Math.round(17*k));
  }
  const from=[[10,62],[24,62],[48,62],[58,62]],to=[[13,29],[24,66],[54,29],[43,66]];
  from.forEach((p,i)=>{const[x,y]=lerp(p,to[i],k);
    if(k>.5&&i%2){box(b,x-9,y-3,18,9,o);b.rect(x-8,y-2,16,2,ol).ell(x,y+2,2,2,'#5b6071')}else wheel(b,x,y)});
  return b.fin()}

/* ---- ovo e filhote */
function shell(b,cx,cy){b.ell(cx,cy,12,15,'#fff1d6').ell(cx-3,cy-4,6,8,'#fff6e2').ell(cx-5,cy-8,2,3,'#ffffff');
  for(const[x,y,r]of[[5,-7,2],[-7,4,3],[4,6,3],[-1,-12,1]])b.ell(cx+x,cy+y,r,r,'#22b5b0',true)}
function crackLine(b,cx,y,x0,x1){for(let x=x0;x<=x1;x++){const k=(x+600)%6;b.set(cx+x,y+(k<3?k:6-k),OL)}}
function egg(crack){const b=new Bmp(26,32);shell(b,13,16);
  if(crack===1)crackLine(b,13,14,-4,5);
  if(crack===2){crackLine(b,13,14,-12,12);b.rect(14,17,1,4,OL).rect(15,21,1,2,OL).rect(8,9,1,4,OL)}
  return b.fin()}
function babyHead(b,x,y){blob(b,x,y,9,8,'#7fd05a');b.ell(x-3,y-4,3,2,'#c8f08a').ell(x,y+3,6,3,'#c8f08a');
  eye(b,x-5,y-3);eye(b,x+3,y-3);b.rect(x-7,y+2,2,1,'#f7a8b8').rect(x+6,y+2,2,1,'#f7a8b8').rect(x-1,y+4,3,1,OL)}
function hatch(){const b=new Bmp(30,40);
  babyHead(b,15,16);
  const low=new Bmp(30,40);shell(low,15,23);low.cutAbove(21);
  for(let x=0;x<30;x++)for(let y=21;y<24-Math.abs((x%8)-4)+2;y++)low.set(x,y,null);
  const edge=low.outline();
  b.d=b.d.map((v,i)=>edge.get(i%30+1,(i/30|0)+1)||v);
  blob(b,19,6,6,3,'#fff1d6');b.ell(21,5,2,1,'#22b5b0');                       // casquinha na cabeça
  return b.fin()}
function baby(step){const b=new Bmp(32,30),g='#7fd05a',l='#c8f08a',d='#4fbf4a';
  for(let t=0;t<=1;t+=.12)blob(b,20+t*9,22-t*5,4-t*3,4-t*3,g);
  for(const[x,y]of[[21,14],[25,16]])b.tri(x,y-3,y+1,3,OL).tri(x,y-1,y+1,1,'#f2a03d');
  const up=step?[0,2]:[2,0];
  blob(b,13,25-up[0],3,3,d);blob(b,22,25-up[1],3,3,d);
  blob(b,17,19,7,6,g);b.ell(15,21,4,4,l);
  babyHead(b,11,10);
  b.ell(14,2,5,2,OL).ell(14,2,4,1,'#fff1d6');
  return b.fin()}

/* ---- herói de armadura */
function hero(state,f=0){
  const b=new Bmp(46,60),s='#b8c4d6',l='#eaf1fb',w='#ffffff',d='#7f8fa8',a='#5a5fd0',ad='#3d3f9a';
  for(let y=26;y<54;y++){const hw=9+((y-26)/4|0);b.rect(21-hw,y,hw*2,1,a).rect(21+hw-4,y,4,1,ad)}     // capa
  for(const x of[14,22]){box(b,x,42,8,16,s);b.rect(x+1,43,2,13,l).rect(x+1,50,6,2,a);box(b,x-1,54,10,6,d)}
  box(b,13,26,18,18,s);b.rect(14,27,3,15,l).rect(27,27,3,16,d);
  box(b,13,39,18,5,a);b.rect(20,40,4,3,'#ffd23f');
  starAt(b,22,32,'#5ff0ff','#ffffff');
  const armDown=x=>{box(b,x,29,7,13,s);b.rect(x+1,30,2,11,l);blob(b,x+3,43,3,3,a)};
  armDown(6);
  if(state==='espada'){
    const glow=f?'#8fd0ff':'#bfe3ff';
    b.ell(38,15,f?5:4,14,glow);
    for(let y=1;y<28;y++){const h=Math.min(2,(y-1)>>1);b.rect(38-h-1,y,h*2+3,1,OL);if(y>1)b.rect(38-h,y,h*2+1,1,'#fff6e2')}   // lâmina pontuda
    b.rect(38,3,1,23,w);
    box(b,32,27,13,4,'#ffd23f');box(b,36,30,5,8,ad);
    box(b,30,29,9,6,s);blob(b,38,33,3,3,a);
    if(f)for(const[x,y]of[[31,6],[44,19],[32,19]])b.rect(x-1,y,3,1,'#ffd23f').rect(x,y-1,1,3,'#ffd23f');
  }else if(state==='tchau'){
    const dx=f?3:0;box(b,29,28,9,7,s);box(b,33+dx,16,7,15,s);b.rect(34+dx,17,2,12,l);blob(b,36+dx,13,4,4,a);
    for(const k of[-3,0,3])blob(b,36+dx+k,8,1,1,a);
  }else armDown(31);
  for(const x of[11,33])blob(b,x,29,4,4,s),b.ell(x-1,27,2,1,w);
  blob(b,22,15,11,11,s);b.ell(18,10,5,3,l).ell(17,8,2,1,w).ell(28,18,3,5,d);
  b.tri(22,0,6,3,OL).tri(22,2,6,1,a);
  box(b,13,13,19,8,'#2a3550');b.rect(15,15,15,3,'#5ff0ff').rect(16,15,3,1,w);
  b.rect(18,23,9,1,d);
  for(const x of[10,32])box(b,x,13,3,7,a);
  return b.fin()}

export const SURPRISES={
  cano:{nome:'CANO',bioma:null,fala:'Olha! Tem alguém espiando no cano!',
    frames:{parado:[pipe(0)],espiando:[pipe(9),pipe(15),pipe(21)]}},
  blocoSurpresa:{nome:'BLOCO SURPRESA',bioma:null,fala:'Plim! Uma moeda dourada!',
    frames:{cheio:[block('cheio'),block('cheio',true)],batido:[block('batido')],vazio:[block('vazio')],
      moeda:[coin(7,true),coin(4),coin(1),coin(4)]}},
  lagartao:{nome:'LAGARTÃO',bioma:['dinos','bosque'],fala:'Uau! Um lagartão bonzinho!',
    frames:{subindo:[rising(.3),rising(.65),rising(1)],acenando:[mound(lizard({arm:1})),mound(lizard({arm:2}))],
      soprando:[1,3,5].map(n=>mound(lizard({mouth:true,bubbles:n})))}},
  caminhao:{nome:'CAMINHÃO ROBÔ',bioma:['cidade','deserto'],fala:'Olha só! O caminhão virou um robô!',
    frames:{caminhao:[truckbot(0)],transformando:[truckbot(.2),truckbot(.45),truckbot(.65),truckbot(.85)],
      robozao:[truckbot(1,1),truckbot(1,2)]}},
  ovo:{nome:'OVO',bioma:['dinos'],fala:'Uau! Um ovo de dinossauro!',
    frames:{inteiro:[egg(0)],rachando:[egg(1),egg(2),hatch()],dinoFilhote:[baby(0),baby(1)]}},
  heroi:{nome:'HERÓI',bioma:null,fala:'Viva! Um herói brilhante!',
    frames:{pose:[hero('pose')],espada:[hero('espada',0),hero('espada',1)],tchau:[hero('tchau',0),hero('tchau',1)]}}
};
const CACHE={};
export function surprise(id){
  if(!CACHE[id]){const S=SURPRISES[id],frames={};
    for(const k in S.frames)frames[k]=S.frames[k].map(b=>({c:b.canvas(),w:b.w,h:b.h}));
    CACHE[id]={nome:S.nome,bioma:S.bioma,fala:S.fala,frames}}
  return CACHE[id]}
