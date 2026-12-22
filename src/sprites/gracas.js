/* Bichos e coisas que saem dos esconderijos. Luz de cima à esquerda; contorno OL por fora (fin). */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

const nova=(w,h)=>new Bmp(w,h);
// dois olhinhos e bochechas
const cara=(b,x1,x2,y,boca=true)=>{b.rect(x1,y,1,2,OL).rect(x2,y,1,2,OL).set(x1-1,y+2,'#f7a8b8').set(x2+1,y+2,'#f7a8b8');
  if(boca)b.rect((x1+x2)>>1,y+3,2,1,OL);return b};

const pinguim=gorro=>()=>{const b=nova(14,17);
  b.ell(6.5,9,5,7,'#3a3550').ell(4,5,2,2,'#5b5478').ell(7,11,3,4,'#ffffff').ell(6.5,6,3,2,'#ffffff');
  cara(b,5,8,5,false).rect(6,8,2,2,'#f2a03d').rect(3,15,3,2,'#f2a03d').rect(8,15,3,2,'#f2a03d').rect(0,9,2,4,'#3a3550').rect(12,9,2,4,'#3a3550');
  if(gorro)b.rect(3,1,8,3,'#e8483f').rect(3,3,8,1,'#fff6e2').rect(6,0,2,1,'#ffd23f').rect(3,9,8,2,'#ffd23f');
  return b.fin()};
const pato=(c,l)=>()=>{const b=nova(11,11);
  b.ell(4,7,4,3,c).ell(7,3,3,3,c).ell(6,2,1,1,l).ell(3,6,2,1,l).rect(8,3,1,2,OL).rect(9,5,2,1,'#f2a03d').rect(10,4,1,1,'#f2a03d');
  return b.fin()};
const peixe=(c,l,d)=>()=>{const b=nova(15,10);
  b.ell(6,4.5,5,4,c).ell(4,3,2,1,l).tri(12,4,8,2,d).rect(10,3,2,3,c).rect(2,3,1,2,OL).set(1,6,OL).rect(6,6,3,1,d);
  return b.fin()};
const palhaco=(chapeu,gola)=>()=>{const b=nova(14,16);
  b.ell(6.5,9,4,4,'#ffd9b8').ell(2,8,2,2,'#f2a03d').ell(11,8,2,2,'#f2a03d').tri(7,0,5,4,chapeu).rect(6,0,2,2,'#fff6e2').rect(5,3,2,1,'#ffffff');
  b.rect(5,8,1,2,OL).rect(8,8,1,2,OL).rect(6,10,2,2,'#e8483f').rect(5,12,4,1,'#b5352e').ell(6.5,14,5,1,gola).rect(3,14,2,1,'#ffffff');
  return b.fin()};
const camisa=(c,l,d)=>()=>{const b=nova(12,11);
  b.rect(3,0,6,11,c).rect(0,1,12,4,c).rect(3,0,2,10,l).rect(8,4,1,7,d).rect(0,4,3,1,d).rect(9,4,3,1,d).rect(5,0,2,2,null).rect(5,5,3,2,'#fff6e2');
  return b.fin()};
const meia=(c,l)=>()=>{const b=nova(9,11);
  b.rect(1,0,4,8,c).rect(1,7,7,3,c).rect(1,0,4,2,'#fff6e2').rect(1,2,1,7,l).rect(6,8,2,2,l).rect(2,4,3,1,'#ffffff');
  return b.fin()};
const gato=(c,l,d)=>()=>{const b=nova(14,14);
  b.tri(3,0,5,2,c).tri(11,0,5,2,c).ell(6.5,8,6,5,c).ell(4,5,2,1,l).rect(3,2,1,2,'#f7a8b8').rect(10,2,1,2,'#f7a8b8');
  b.rect(3,7,3,1,OL).rect(8,7,3,1,OL).set(6,9,'#f7a8b8').ell(6.5,11,2,2,'#5a2a3a').rect(6,12,2,1,'#f46a5c').rect(1,9,2,1,d).rect(11,9,2,1,d).rect(6,3,2,2,d);
  return b.fin()};
const coelho=(c,l,d)=>()=>{const b=nova(12,17);
  b.rect(2,0,3,9,c).rect(7,0,3,9,c).rect(3,2,1,5,'#f7a8b8').rect(8,2,1,5,'#f7a8b8').ell(5.5,11,5,5,c).ell(3,9,2,1,l).rect(9,11,2,3,d);
  return cara(b,4,7,10).fin()};
const sapo=()=>{const b=nova(14,11),c='#4fbf4a';
  b.ell(3,2,2,2,c).ell(10,2,2,2,c).ell(6.5,6,6,4,c).ell(4,4,2,1,'#c8f08a').ell(6.5,8,3,2,'#c8f08a').rect(3,1,1,2,OL).rect(10,1,1,2,OL).rect(4,6,6,1,OL).rect(0,9,3,2,'#3a9a3a').rect(11,9,3,2,'#3a9a3a');
  return b.fin()};
const fantasma=(c,s,l)=>()=>{const b=nova(14,17);
  b.ell(6.5,6,6,6,c).rect(1,6,12,9,c).rect(10,6,3,9,s).ell(4,4,2,2,l).rect(0,9,1,3,c).rect(13,7,1,3,s);
  for(const x of[1,5,9])b.rect(x,15,3,2,c);
  return cara(b,4,9,6,false).ell(6.5,11,2,1,OL).rect(6,11,2,1,'#f46a5c').fin()};
const flor=(c,l)=>()=>{const b=nova(11,13);
  b.rect(5,7,1,6,'#2a7d3b').rect(6,10,3,2,'#3fa34a');
  for(const[x,y]of[[5,1],[2,4],[8,4],[5,7]])b.ell(x,y+.5,2,2,c);
  b.ell(5,4.5,2,2,'#ffd23f').set(2,3,l).set(5,0,l).set(4,4,'#fff6e2');
  return b.fin()};
const bola=(c,l)=>()=>{const b=nova(9,9);b.ell(4,4,4,4,c).over(0,4,9,1,'#fff6e2').ell(2,2,1,1,l).ell(5,6,2,1,c);return b.fin()};
const esquilo=()=>{const b=nova(17,15),c='#c8742a',l='#f2a03d';
  b.ell(12,6,4,6,c).ell(11,3,2,2,l).ell(6,10,4,4,c).ell(5,5,4,3,c).rect(2,0,2,3,c).rect(6,0,2,3,c).ell(5,11,2,3,'#f6d596').ell(3,4,1,1,l);
  return b.rect(3,4,1,2,OL).set(0,6,OL).set(2,7,'#f7a8b8').rect(3,14,3,1,'#8a5a34').rect(8,14,2,1,'#8a5a34').fin()};
const passarinho=()=>{const b=nova(13,11),c='#4aa3ff';
  b.ell(5.5,5,4,4,c).ell(4,3,2,1,'#bfe3ff').ell(5,8,2,1,'#fff6e2').tri(11,4,7,1,'#2a6fb0').rect(8,4,3,3,'#2a6fb0').rect(2,4,1,2,OL).rect(0,6,2,1,'#ffd23f').rect(4,10,1,1,'#f2a03d').rect(7,10,1,1,'#f2a03d');
  return b.fin()};
const fruta=(c,l,d)=>()=>{const b=nova(8,9);b.ell(3.5,5,3,3,c).ell(2,4,1,1,l).rect(5,5,2,2,d).rect(3,0,1,2,'#6b4226').rect(4,1,2,1,'#3fa34a');return b.fin()};
const noz=(c,l,tampa)=>()=>{const b=nova(7,9);b.ell(3,5,3,3,c).rect(0,1,7,3,tampa).rect(3,0,1,1,tampa).set(1,5,l).set(1,6,l);return b.fin()};
const macaco=()=>{const b=nova(16,15),c='#8a5a34';
  b.ell(2,6,2,2,c).ell(13,6,2,2,c).ell(7.5,6,6,6,c).ell(5,3,2,1,'#a86a3d').ell(5.5,6,2,3,'#f6d596').ell(9.5,6,2,3,'#f6d596').ell(7.5,9,4,3,'#f6d596');
  b.rect(5,5,1,2,OL).rect(10,5,1,2,OL).rect(6,10,4,1,OL).ell(7.5,13,3,1,c);
  return b.fin()};
const coco=()=>{const b=nova(9,9);b.ell(4,4,4,4,'#7d4a28').ell(2,2,1,1,'#c98a52').set(4,3,OL).set(6,3,OL).set(5,5,OL);return b.fin()};
const cabeca=(c,l)=>()=>{const b=nova(11,9);b.ell(5,4,5,4,c).ell(3,2,2,1,l);return cara(b,3,7,3).fin()};
const pezinho=(c,l)=>()=>{const b=nova(7,5);b.ell(3,2,3,2,c).rect(1,1,2,1,l).set(1,4,'#fff6e2').set(3,4,'#fff6e2').set(5,4,'#fff6e2');return b.fin()};
const foca=(c,l,d)=>()=>{const b=nova(20,12);
  b.ell(6,5,5,5,c).ell(11,8,7,3,c).tri(17,4,9,2,d).ell(4,2,2,1,l).rect(9,9,4,3,d).rect(3,4,1,2,OL).rect(7,4,1,2,OL).rect(4,7,3,1,'#fff6e2').rect(5,6,2,1,OL);
  return b.fin()};
const dino=()=>{const b=nova(14,14),c='#6cc65a';
  b.ell(6,6,5,5,c).rect(3,9,7,5,c).ell(3,3,2,1,'#c8f08a').rect(6,0,2,2,'#f2a03d').rect(10,3,2,2,'#f2a03d').rect(10,7,2,2,'#f2a03d').ell(6,12,2,2,'#fbe88a');
  return cara(b,3,8,5).fin()};
const osso=(c,s)=>()=>{const b=nova(7,13);
  for(const[x,y]of[[1.5,1.5],[4.5,1.5],[1.5,10.5],[4.5,10.5]])b.ell(x,y,1.5,1.5,c);
  return b.rect(2,2,3,9,c).rect(4,3,1,7,s).rect(2,3,1,7,'#ffffff').fin()};
const inseto=(c,l,listra)=>()=>{const b=nova(14,11);
  b.ell(5,2,3,2,'#eaf1fb').ell(10,2,2,2,'#c3d3ea').ell(7.5,7,5,3,c).ell(2.5,7,2,2,'#3a3550').ell(7,5,2,1,l).set(1,6,'#ffffff');
  if(listra)b.over(6,4,2,7,OL).over(10,4,2,7,OL);else b.over(7,4,1,7,OL).over(5,8,2,2,OL).over(9,6,2,2,OL);
  return b.fin()};
const bandeira=(c,l,d)=>()=>{const b=nova(14,11);
  b.rect(1,0,12,7,c).rect(1,0,12,1,l).rect(1,6,12,1,d).rect(11,2,2,3,null).rect(5,2,3,3,'#fff6e2').set(6,3,'#ffd23f').rect(0,0,1,11,'#6b4226');
  return b.fin()};
const caixa=(n,c,l,d,fita)=>()=>{const b=nova(n,n),m=n>>1;
  b.rect(0,0,n,n,c).rect(0,0,n,2,l).rect(0,0,2,n,l).rect(0,n-2,n,2,d).rect(n-2,0,2,n,d);
  if(fita)b.rect(m-1,0,2,n,fita).rect(0,m-1,n,2,fita);else for(let i=2;i<n-2;i++)b.set(i,i,d);
  return b.fin()};
const borboleta=(c,l)=>()=>{const b=nova(11,9);
  b.ell(2,2,2,2,c).ell(8,2,2,2,c).ell(2.5,6,2,1.5,c).ell(7.5,6,2,1.5,c).set(1,1,l).set(8,1,l).rect(5,1,1,7,OL).set(4,0,OL).set(6,0,OL);
  return b.fin()};
const coruja=(c,l,d)=>()=>{const b=nova(14,16);
  b.tri(3,0,4,2,d).tri(11,0,4,2,d).ell(6.5,9,6,6,c).ell(3,6,2,1,l).ell(6.5,12,3,3,'#f6d596').ell(4,7,2,2,'#ffffff').ell(9,7,2,2,'#ffffff');
  b.rect(4,7,1,2,OL).rect(9,7,1,2,OL).rect(6,9,2,2,'#f2a03d').rect(0,9,2,4,d).rect(12,9,2,4,d);
  return b.fin()};
const galinha=(c,s,l)=>()=>{const b=nova(15,15);
  b.ell(7,9,6,4,c).ell(5,5,3,3,c).tri(13,4,9,1,s).ell(9,9,3,2,s).ell(4,3,1,1,l).rect(4,0,3,2,'#e8483f').rect(4,4,1,2,OL).rect(0,6,2,2,'#f2a03d').rect(2,8,1,2,'#e8483f').rect(5,13,1,2,'#f2a03d').rect(9,13,1,2,'#f2a03d');
  return b.fin()};
const ovo=()=>{const b=nova(7,9);b.ell(3,4.5,3,3.5,'#fff6e2').rect(4,5,2,2,'#e0cfae').set(1,3,'#ffffff');return b.fin()};
const cachorro=(c,l,orelha)=>()=>{const b=nova(15,14);
  b.ell(7,7,5,5,c).ell(2,6,2,4,orelha).ell(12,6,2,4,orelha).ell(5,4,2,1,l).ell(7,10,3,2,'#fff6e2').rect(5,6,1,2,OL).rect(9,6,1,2,OL).rect(6,9,3,2,OL).rect(6,12,3,2,'#f46a5c');
  return b.fin()};
const bolinha=(c,l,focinho)=>()=>{const b=nova(14,14);          // ursinho e toupeira: cabeça redonda
  b.ell(2.5,3,2,2,c).ell(10.5,3,2,2,c).ell(6.5,8,6,5,c).ell(4,5,2,1,l).ell(6.5,10,3,2,focinho).rect(4,7,1,2,OL).rect(9,7,1,2,OL).rect(6,9,2,2,OL);
  return b.fin()};
const caranguejo=(c,l)=>()=>{const b=nova(17,11),cl=(x,y)=>b.ell(x,y,2,2,c).set(x,y-2,null);
  cl(2,2);cl(14,2);b.ell(8,6,6,3,c).ell(5,5,2,1,l).rect(3,3,1,3,c).rect(13,3,1,3,c);
  for(const x of[3,6,10,13])b.rect(x,9,1,2,c);
  return b.rect(6,4,1,2,OL).rect(10,4,1,2,OL).rect(7,7,3,1,OL).fin()};
const polvo=(c,l,d)=>()=>{const b=nova(17,16);
  b.ell(8,6,6,6,c).ell(5,3,2,2,l).rect(3,8,11,3,c);
  for(const x of[1,5,10,14])b.rect(x,10,2,4,c).rect(x+(x<8?-1:1),13,2,2,d);
  return cara(b,6,10,6).fin()};
const jornal=(c,s)=>()=>{const b=nova(13,10);
  b.rect(0,0,13,10,c).rect(7,0,6,10,s).rect(2,2,4,1,OL).rect(2,4,4,1,'#5b6071').rect(2,6,4,1,'#5b6071').rect(8,2,3,3,'#8fd0ff').rect(8,7,3,1,'#5b6071').rect(6,0,1,10,'#9aa1b0');
  return b.fin()};
const rato=(c,l)=>()=>{const b=nova(17,11);
  b.ell(8,7,5,3,c).ell(4,6,3,3,c).ell(5,2,2,2,c).set(5,2,'#f7a8b8').ell(8,5,2,1,l).rect(13,8,3,1,'#f7a8b8').rect(15,6,1,2,'#f7a8b8').rect(3,5,1,2,OL).set(0,7,'#f7a8b8');
  return b.rect(5,10,2,1,'#f7a8b8').rect(10,10,2,1,'#f7a8b8').fin()};
const carta=(c,s,selo)=>()=>{const b=nova(12,9);
  b.rect(0,0,12,9,c).rect(10,1,2,8,s).rect(0,8,12,1,s);for(let i=0;i<6;i++)b.set(i,i>>1,s).set(11-i,i>>1,s);
  return b.rect(5,3,2,2,selo).fin()};
const lagarta=(c,l)=>()=>{const b=nova(20,11);
  for(const[x,y]of[[16,7],[13,6],[10,7],[7,6]])b.ell(x,y,3,3,OL).ell(x,y,2,2,c).set(x-1,y-1,l);
  b.ell(4,5,4,4,c).ell(2,3,1,1,l).rect(2,0,1,2,OL).rect(6,0,1,2,OL);
  return cara(b,2,5,4).fin()};
const formiga=(c,l)=>()=>{const b=nova(15,10);
  b.ell(11,5,3,2.5,c).ell(7,5,2,2,c).ell(3,4,3,3,c).set(2,2,l).set(10,3,l).rect(2,3,1,2,'#ffffff').set(2,4,OL).rect(1,0,1,2,OL).rect(4,0,1,2,OL);
  for(const x of[5,7,10,12])b.rect(x,7,1,3,c);
  return b.fin()};
const livro=(capa,l)=>()=>{const b=nova(15,9);
  b.rect(0,2,15,7,capa).rect(0,2,15,1,l).rect(1,0,6,7,'#fff6e2').rect(8,0,6,7,'#fff6e2').rect(12,1,2,6,'#e0cfae');
  for(const y of[2,4])b.rect(2,y,4,1,'#9aa1b0').rect(9,y,3,1,'#9aa1b0');
  return b.fin()};
const fantoche=(c,l,olho)=>()=>{const b=nova(12,16);
  b.rect(2,5,7,11,c).ell(5.5,5,5,5,c).rect(2,3,1,11,l).ell(3,2,2,2,'#ffffff').ell(8,2,2,2,'#ffffff').rect(3,2,1,2,olho).rect(8,2,1,2,olho).rect(3,7,6,2,'#5a2a3a').rect(5,8,3,2,'#f46a5c');
  return b.rect(2,12,7,1,'#fff6e2').rect(2,14,7,1,'#fff6e2').fin()};
const cartola=()=>{const b=nova(14,9);b.rect(2,0,10,8,'#3a3550').rect(3,1,2,5,'#5b5478').rect(2,5,10,2,'#e8483f').rect(0,7,14,2,OL);return b.fin()};
const gorro=()=>{const b=nova(14,9);b.tri(7,1,7,6,'#2f8fd8').rect(3,4,3,2,'#4aa3ff').rect(0,6,14,3,'#fff6e2').ell(7,1,2,1,'#ffd23f');return b.fin()};
const tampa=()=>{const b=nova(24,8);b.rect(0,4,24,4,'#f2a03d').ell(12,5,9,3,'#f2a03d').rect(1,4,22,1,'#ffc27a').rect(9,0,6,3,'#c8742a').rect(18,6,6,2,'#c8742a');return b.fin()};

export const GS={
  pinguim:pinguim(false),pinguimGorro:pinguim(true),patinho:pato('#ffd23f','#fbe88a'),pintinho:pato('#fbe88a','#ffffff'),
  peixe:peixe('#f2a03d','#ffc27a','#c8742a'),peixeAzul:peixe('#4aa3ff','#bfe3ff','#2a6fb0'),
  palhaco:palhaco('#e8483f','#ffd23f'),palhacoAzul:palhaco('#2f8fd8','#9be07a'),
  camisa:camisa('#e8483f','#f46a5c','#b5352e'),camisaAzul:camisa('#2f8fd8','#4aa3ff','#2a6fb0'),
  meia:meia('#f27a9c','#f7a8b8'),meiaVerde:meia('#3fa34a','#9be07a'),
  gatinho:gato('#f2a03d','#ffc27a','#c8742a'),gatinhoCinza:gato('#9aa1b0','#c3c9d4','#5b6071'),
  coelhinho:coelho('#eaf1fb','#ffffff','#c3d3ea'),raposa:coelho('#e8803a','#ffc27a','#c8562a'),sapinho:sapo,
  fantasma:fantasma('#eaf1fb','#c3d3ea','#ffffff'),fantasmaRosa:fantasma('#f7a8b8','#d67a92','#fbc4d0'),
  flor:flor('#f27a9c','#fbc4d0'),florAzul:flor('#4aa3ff','#bfe3ff'),bola:bola('#e8483f','#ff9a85'),bolaAzul:bola('#2f8fd8','#8fd0ff'),
  esquilo,passarinho,maca:fruta('#e8483f','#ff9a85','#b5352e'),laranja:fruta('#f2a03d','#ffd27a','#c8742a'),
  noz:noz('#c98a52','#e0a468','#7d4a28'),bolota:noz('#a86a3d','#c98a52','#6b4226'),macaco,coco,
  cabecaVerde:cabeca('#6cc65a','#c8f08a'),cabecaMel:cabeca('#e0b63c','#fbe88a'),
  pezinhoVerde:pezinho('#6cc65a','#c8f08a'),pezinhoMel:pezinho('#e0b63c','#fbe88a'),
  foca:foca('#9aa1b0','#e6e9ef','#7d8394'),focaBranca:foca('#eaf1fb','#ffffff','#c3d3ea'),dinoBebe:dino,
  osso:osso('#fff6e2','#e0cfae'),ossoRosa:osso('#fbc4d0','#d67a92'),
  joaninhaVoa:inseto('#e8483f','#ff9a85',false),abelha:inseto('#ffd23f','#fbe88a',true),
  bandeira:bandeira('#e8483f','#f46a5c','#b5352e'),bandeiraAzul:bandeira('#2f8fd8','#4aa3ff','#2a6fb0'),
  caixaM:caixa(14,'#c98a52','#e0a468','#8a5a34'),caixaP:caixa(10,'#c98a52','#e0a468','#8a5a34'),caixinha:caixa(6,'#c98a52','#e0a468','#8a5a34'),
  presenteM:caixa(14,'#e8483f','#f46a5c','#b5352e','#ffd23f'),presenteP:caixa(10,'#3fa34a','#6cc65a','#2a7d3b','#fff6e2'),presentinho:caixa(6,'#2f8fd8','#4aa3ff','#2a6fb0','#ffd23f'),
  borboleta:borboleta('#f27a9c','#ffffff'),borboletaAzul:borboleta('#4aa3ff','#ffffff'),
  coruja:coruja('#a86a3d','#c98a52','#7d4a28'),corujaCinza:coruja('#9aa1b0','#c3c9d4','#5b6071'),
  galinha:galinha('#c98a52','#a86a3d','#e0a468'),galinhaBranca:galinha('#eaf1fb','#c3d3ea','#ffffff'),ovinho:ovo,
  cachorrinho:cachorro('#c98a52','#e0a468','#7d4a28'),cachorrinhoBranco:cachorro('#eaf1fb','#ffffff','#a86a3d'),
  ursinho:bolinha('#a86a3d','#c98a52','#e8c9a0'),toupeira:bolinha('#7d5a6a','#9a7a8a','#f7a8b8'),toupeiraCinza:bolinha('#7d8394','#9aa1b0','#f7a8b8'),
  caranguejo:caranguejo('#e8483f','#ff9a85'),caranguejoLaranja:caranguejo('#f2a03d','#ffd27a'),
  polvo:polvo('#f27a9c','#fbc4d0','#d65a80'),polvoRoxo:polvo('#9a6ac8','#c8a8e8','#7a4aa8'),
  jornal:jornal('#fff6e2','#e0cfae'),jornalRosa:jornal('#fbc4d0','#f7a8b8'),
  ratinho:rato('#9aa1b0','#c3c9d4'),ratinhoBranco:rato('#eaf1fb','#ffffff'),
  carta:carta('#fff6e2','#c9a066','#e8483f'),cartaRosa:carta('#fbc4d0','#d67a92','#2f8fd8'),
  lagartinha:lagarta('#6cc65a','#c8f08a'),lagartinhaRosa:lagarta('#f27a9c','#fbc4d0'),
  formiguinha:formiga('#7d4a28','#c98a52'),formiguinhaVermelha:formiga('#c8432f','#ff9a85'),
  livro:livro('#e8483f','#f46a5c'),livroVerde:livro('#3fa34a','#6cc65a'),
  fantoche:fantoche('#f2a03d','#ffc27a',OL),fantocheAzul:fantoche('#2f8fd8','#4aa3ff',OL),
  cartola,gorro,tampa
};
const CACHE=new Map();
export function spr(nome){let c=CACHE.get(nome);if(!c){c=GS[nome]().canvas();CACHE.set(nome,c)}return c}
