import {OL,mkCanvas,mulberry} from './util.js';
import {fe,px} from './biomes.js';

// Pinta um cômodo: parede com papel e janela (até y=56), piso de madeira e tapete.
export function paintRoom(seed,w,h){
  const c=mkCanvas(w,h),x=c.getContext('2d'),r=mulberry(seed);
  const [wall,stripe]=[['#f2d9a8','#e8c88c'],['#bfe0d0','#a6d0be'],['#f4c6cf','#eab0bc'],['#c4d4f2','#adc0e8']][r()*4|0];
  const [rug,rim]=[['#e8483f','#ffd23f'],['#3aa0e0','#fff6e2'],['#3fa34a','#ffd23f']][r()*3|0];
  px(x,'#c98a52',0,0,w,h);
  for(let y=56;y<h;y+=9){px(x,'#a86a3d',0,y+8,w,1);for(let p=r()*40|0;p<w;p+=40+(r()*30|0))px(x,'#a86a3d',p,y,1,8)}
  px(x,wall,0,0,w,52);
  for(let p=4;p<w;p+=14)px(x,stripe,p,0,5,52);
  px(x,'#8a5a34',0,50,w,6);px(x,OL,0,56,w,1);
  const n=w>270?2:1;
  for(let i=0;i<n;i++){
    const a=Math.round(w*(i+1)/(n+1))-18;
    px(x,OL,a-2,8,40,32);px(x,'#fff6e2',a-1,9,38,30);px(x,'#8fd0ff',a+2,12,32,24);
    fe(x,a+10,19,6,3,'#ffffff');fe(x,a+25,30,8,3,'#ffffff');
    px(x,'#fff6e2',a+17,12,2,24);px(x,'#fff6e2',a+2,23,32,2);
    px(x,rug,a-7,7,7,36);px(x,rug,a+36,7,7,36);px(x,OL,a-9,5,54,2);
  }
  const cx=w/2,cy=Math.round(h*.64),rx=w*.24|0,ry=h*.14|0;
  fe(x,cx,cy,rx,ry,rim);fe(x,cx,cy,rx-4,ry-3,rug);fe(x,cx,cy,rx*.45|0,ry*.45|0,rim);
  px(x,'#6b4226',0,56,5,h-56);px(x,'#6b4226',w-5,56,5,h-56);px(x,'#6b4226',0,h-4,w,4);
  return c;
}
