/* Onde ficam os botões e o placar, e quanto a câmera passa da borda do mapa para nada ficar preso
   atrás deles. Tudo em pixels do jogo; U é a ampliação. Sem DOM: roda no Node. */
import {camera,bounds} from './world.js';

const medidas=U=>{const min=64/U;return{min,a:Math.max(min,22),p:Math.max(min,24),vao:Math.max(8/U,4),topo:Math.max(min,18)}};
const ret=(id,x0,y0,w,h)=>({id,x0,y0,x1:x0+w,y1:y0+h});
// tudo o que pode cobrir o mapa durante uma partida (o pior caso: todos ao mesmo tempo)
export function botoes(W,H,U,turma=false){
  const{min,a,p,vao,topo}=medidas(U),placar=Math.min(W-24,220);
  const banner=Math.max(min,Math.min(115,W-2*(topo+4)));                  // o maior: com o objetivo da missão
  const l=[ret('bHome',3,3,topo,topo),ret('bSnd',W-3-topo,3,topo,topo),ret('banner',(W-banner)/2,3,banner,Math.max(min,28)),
    ret('timer',(W-placar)/2,19,placar,18),ret('frutas',(W-84)/2,38,84,15),
    ret('bOuvir',3,H-3-a,a,a),ret('mSair',W-4-a,H-4-a,a,a),
    ret('bPulo',W-4-p,H-4-a-vao-p,p,p),ret('bDisf',W-4-p-vao-p,H-4-p,p,p)];
  if(turma)l.push(ret('turma',(W-117)/2,Math.max(53,min+5),117,23));
  return l;
}
// quanto a câmera pode passar de cada borda: esquerda, direita, cima e baixo
export function margens(W,H,U,turma=false){
  const{a,p,min}=medidas(U),hud=turma?Math.max(53,min+5)+23:Math.max(53,min+3)+3;
  return{e:Math.ceil(a+6),d:Math.ceil(p+8),c:Math.ceil(Math.max(24,hud-30)),b:Math.ceil(p+8)};
}
// fração do retângulo (na tela) que está à vista e sem botão em cima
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
