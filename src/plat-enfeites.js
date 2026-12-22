/* Borboleta-guia e o final da fase: o bichinho escorrega por um arco-íris e estoura balões. */
import {px} from './biomes.js';

export const DUR_FIM=2.6;
export const BALOES=[{p:.3,cor:'#ff5a5a'},{p:.55,cor:'#5ff0ff'},{p:.8,cor:'#ffd23f'}];
// quanto do arco já foi percorrido depois de t segundos
export const posArco=t=>Math.min(1,t/(DUR_FIM-.5));
// ponto do arco: começa no alto, atrás do cano, e desce até o chão logo depois dele
export const arcoIris=(meta,p)=>[meta.x-44+p*108,meta.y-62+p*p*62];

export function borboleta(x,bx,by,asa){
  const X=Math.round(bx),Y=Math.round(by),a=asa?2:4;
  px(x,'#f7a8b8',X-a-1,Y-3,a,4);px(x,'#f7a8b8',X+2,Y-3,a,4);
  px(x,'#ffd23f',X-a,Y+1,a-1,2);px(x,'#ffd23f',X+2,Y+1,a-1,2);
  px(x,'#2b1b2e',X,Y-3,2,6);
}
