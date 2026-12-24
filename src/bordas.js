/* Onde ficam os botões e o placar, e quanto a câmera passa da borda do mapa para nada ficar preso
   atrás deles. Tudo em pixels do jogo; U é a ampliação. Sem DOM: roda no Node. */
import {camera,bounds} from './world.js';

/* Tamanho dos botões do jogo, em pixels de CSS, conforme o aparelho. Com o dedo, o alvo cresce com a
   tela (celular, tablet pequeno, tablet grande); sem toque, o botão é só um lembrete. Entre o mínimo e
   o teto, acompanha a ampliação do jogo. É daqui que saem o CSS (--alvo e --teto), o placar e a câmera. */
export function tamanhos(vw,vh,toque){
  const lado=Math.min(vw,vh),alvo=!toque?36:lado<480?52:lado<700?60:68;
  return{alvo,teto:Math.round(alvo*1.4)};
}
const medidas=(W,H,U,toque)=>{
  const{alvo,teto}=tamanhos(W*U,H*U,toque),t=n=>Math.min(teto/U,Math.max(alvo/U,n));
  return toque?{a:t(22),p:t(24),vao:Math.max(8/U,4),topo:t(18)}:{topo:t(12)};
};
const ret=(id,x0,y0,w,h)=>({id,x0,y0,x1:x0+w,y1:y0+h});
/* Onde vai cada parte do placar. Deitada, tudo numa linha: a turma à esquerda do banner e as frutas à
   direita; sem lugar ao lado, descem juntas para a segunda linha. Em pé, uma embaixo da outra, entre os
   botões de cima, e a barra do tempo, que é larga, depois deles. */
export function placar(W,H,U,{toque=false,missao=false,timer=false,turma=0,frutas=0}={}){
  const r={timer:null,turma:null,frutas:null,h:0},topo=medidas(W,H,U,toque).topo,meia=v=>Math.round((W-v)/2);
  if(W<=H){
    let y=23;const larg=turma*17+1;
    if(turma){r.turma={x:meia(larg),y,passo:17};r.h=y+15;y+=17}
    if(frutas){r.frutas={x:meia(frutas),y};r.h=y+15;y+=17}
    if(timer){const w=Math.min(W-24,220);r.timer={x:meia(w),y:Math.max(y,Math.ceil(topo)+5),w};r.h=r.timer.y+13}
    return r;
  }
  const lado=topo+7,vaga=W/2-(missao?50:18)-lado-3,linha2=timer?38:23;
  if(timer){r.timer={x:meia(120),y:23,w:120};r.h=36}
  const passo=turma?Math.min(17,Math.floor((vaga-3)/turma)):0,cabeT=passo>=14,cabeF=frutas<=vaga,larg=turma*17+1;
  const juntas=turma&&!cabeT&&frutas&&!cabeF,x0=juntas?meia(larg+4+frutas):0;
  if(turma)r.turma=cabeT?{x:Math.ceil(lado),y:4,passo}:{x:juntas?x0:meia(larg),y:linha2,passo:17};
  if(frutas)r.frutas=cabeF?{x:Math.floor(W-lado-frutas),y:4}:{x:juntas?x0+larg+4:meia(frutas),y:linha2};
  for(const k of[r.turma,r.frutas])if(k)r.h=Math.max(r.h,k.y+15);
  return r;
}
// tudo o que pode cobrir o mapa durante uma partida com toque (o pior caso: todos ao mesmo tempo)
export function botoes(W,H,U,turma=false){
  const{a,p,vao,topo}=medidas(W,H,U,true),banner=Math.min(115,W-2*(topo+4));    // o maior: com o objetivo da missão
  const P=placar(W,H,U,{toque:true,missao:true,timer:true,turma:turma?6:0,frutas:84});
  const l=[ret('bHome',3,3,topo,topo),ret('bSnd',W-3-topo,3,topo,topo),ret('banner',(W-banner)/2,3,banner,20),
    ret('timer',P.timer.x-2,P.timer.y-4,P.timer.w+4,18),ret('frutas',P.frutas.x,P.frutas.y,84,15),
    ret('bOuvir',3,H-3-a,a,a),ret('mSair',W-4-a,H-4-a,a,a),
    ret('bPulo',W-4-p,H-4-a-vao-p,p,p),ret('bDisf',W-4-p-vao-p,H-4-p,p,p)];
  if(turma)l.push(ret('turma',P.turma.x,P.turma.y,6*P.turma.passo+1,15));
  return l;
}
// quanto a câmera pode passar de cada borda: esquerda, direita, cima e baixo
export function margens(W,H,U,turma=false){
  const{a,p}=medidas(W,H,U,true),hud=Math.max(53,placar(W,H,U,{toque:true,missao:true,timer:true,turma:turma?6:0,frutas:84}).h+3);
  return{e:Math.ceil(a+6),d:Math.ceil(p+8),c:Math.ceil(Math.max(24,hud-30)),b:Math.ceil(p+8)};
}// fração do retângulo (na tela) que está à vista e sem botão em cima
export function livre(r,W,H,cobre){
  let total=0,soltos=0;
  for(let y=r.y0+1;y<r.y1;y+=2)for(let x=r.x0+1;x<r.x1;x+=2){
    total++;
    if(x>=0&&x<=W&&y>=0&&y<=H&&!cobre.some(b=>x>=b.x0&&x<=b.x1&&y>=b.y0&&y<=b.y1))soltos++;
  }
  return total?soltos/total:1;
}
// há uma posição do jogador em que pelo menos "minimo" do alvo (no mapa) fica livre?
export function alcancavel(area,alvo,{W,H,U,margem,turma=false,minimo=.6}){
  const cobre=botoes(W,H,U,turma),b=bounds(area),cam={x:0,y:0};
  const tenta=(x,y)=>{
    camera(cam,{x,y},area,W,H,Infinity,null,margem);
    return livre({x0:alvo.x0-cam.x,x1:alvo.x1-cam.x,y0:alvo.y0-cam.y,y1:alvo.y1-cam.y},W,H,cobre)>=minimo;
  };
  const passos=(a,z)=>{const l=[];for(let v=a;v<z;v+=8)l.push(v);l.push(z);return l};
  if(tenta(Math.min(b.x1,Math.max(b.x0,(alvo.x0+alvo.x1)/2)),Math.min(b.y1,Math.max(b.y0,alvo.y1))))return true;
  return passos(b.y0,b.y1).some(y=>passos(b.x0,b.x1).some(x=>tenta(x,y)));
}
