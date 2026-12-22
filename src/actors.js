/* Atores: andar, atravessar portas e a transição em círculo. */
import {clamp} from './util.js';
import {G,follow} from './state.js';
import {bounds,inDoor} from './world.js';
import {sfx} from './audio.js';

export const SPD=62;
export function mkActor(ch,x,y,area=0){return{char:ch,x,y,area,speed:SPD,tx:null,ty:null,goal:null,vis:true,t:0,moving:false,z:0,joy:false,cover:false,ph:Math.random()*9}}

// walkOver: controlado direto (teclas, controle ou dedo segurado) entra ao pisar na porta, andando para dentro dela
export function stepActor(a,dt,kx,ky,walkOver){
  let vx=0,vy=0;const v=a.speed;
  if(kx||ky){a.tx=null;a.goal=null;const l=Math.hypot(kx,ky);vx=kx/l*v;vy=ky/l*v}
  else if(a.tx!=null){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);
    if(d<=v*dt+.5){a.x=a.tx;a.y=a.ty;a.tx=null;const g=a.goal;a.goal=null;if(g)g()}
    else{vx=dx/d*v;vy=dy/d*v}}
  const area=G.world.areas[a.area],b=bounds(area);
  a.x=clamp(a.x+vx*dt,b.x0,b.x1);a.y=clamp(a.y+vy*dt,b.y0,b.y1);
  a.moving=!!(vx||vy);if(a.moving)a.t+=dt;else a.t=0;
  if(walkOver&&a.moving){const d=area.doors.find(d=>inDoor(d,a.x,a.y)&&vx*d.dir[0]+vy*d.dir[1]>v*.5);if(d)enter(a,d)}
}
export function walkTo(a,x,y,goal){const b=bounds(G.world.areas[a.area]);a.tx=clamp(x,b.x0,b.x1);a.ty=clamp(y,b.y0,b.y1);a.goal=goal||null}

function transition(a,move,then){
  G.hold=null;
  const d=matchMedia('(prefers-reduced-motion:reduce)').matches?0:.5;
  if(!d){move();follow(Infinity);if(then)then();return}
  G.trans={t:0,d,a,move,moved:false,then};
}
export function stepTransition(dt){
  const T=G.trans;if(!T)return;
  T.t+=dt;
  if(!T.moved&&T.t>=T.d/2){T.moved=true;T.move();follow(Infinity)}
  if(T.t>=T.d){G.trans=null;if(T.then)T.then()}
}
export function enter(a,door,then){
  const move=()=>{a.area=door.to;a.x=door.tx;a.y=door.ty;a.tx=null;a.goal=null;a.moving=false};
  a.tx=null;a.goal=null;a.moving=false;
  if(a!==G.focus){move();if(then)then();return}
  if(G.trans)return;
  sfx.hide();transition(a,move,then);
}
// passa a câmera para outro ator, com o círculo quando ele está em outra área
export function lookAt(a,then){
  if(a.area===G.view){G.focus=a;if(then)then();return}
  transition(a,()=>{G.focus=a},then);
}
