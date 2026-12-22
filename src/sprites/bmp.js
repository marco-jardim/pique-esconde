import {OL,mkCanvas} from '../util.js';

/* ------------------------------------------------- bitmap de pixels (sprites) */
export class Bmp{
  constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(null)}
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c;return this}
  get(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:null}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this}
  over(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(this.get(x+i,y+j))this.set(x+i,y+j,c);return this}   // pinta só onde já há pixel
  ell(cx,cy,rx,ry,c,mask){
    for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){
      const dx=(x-cx)/(rx+.35),dy=(y-cy)/(ry+.35);if(dx*dx+dy*dy<=1&&(!mask||this.get(x,y)))this.set(x,y,c)}
    return this}
  tri(cx,top,base,hw,c){for(let y=top;y<=base;y++){const k=1+Math.round((y-top)/(base-top)*hw);this.rect(cx-k,y,k*2,1,c)}return this}
  cutBelow(y){for(let j=y;j<this.h;j++)for(let i=0;i<this.w;i++)this.d[j*this.w+i]=null;return this}
  cutAbove(y){for(let j=0;j<y;j++)for(let i=0;i<this.w;i++)this.d[j*this.w+i]=null;return this}
  outline(c=OL){
    const n=new Bmp(this.w+2,this.h+2);
    for(let y=0;y<n.h;y++)for(let x=0;x<n.w;x++){
      const v=this.get(x-1,y-1);
      if(v)n.d[y*n.w+x]=v;
      else if(this.get(x,y-1)||this.get(x-2,y-1)||this.get(x-1,y)||this.get(x-1,y-2))n.d[y*n.w+x]=c}
    return n}
  trim(){
    let x0=this.w,y0=this.h,x1=-1,y1=-1;
    for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(this.get(x,y)){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    const n=new Bmp(x1-x0+1,y1-y0+1);
    for(let y=0;y<n.h;y++)for(let x=0;x<n.w;x++)n.d[y*n.w+x]=this.get(x+x0,y+y0);
    return n}
  fin(){return this.outline().trim()}
  dark(f=.62){
    const n=new Bmp(this.w,this.h);
    n.d=this.d.map(c=>{if(!c)return null;const v=parseInt(c.slice(1),16),r=v>>16,g=v>>8&255,b=v&255,m=(r+g+b)/3;
      const q=k=>Math.round((k*.5+m*.5)*f).toString(16).padStart(2,'0');return '#'+q(r)+q(g)+q(b)});
    return n}
  canvas(){
    const c=mkCanvas(this.w,this.h),x=c.getContext('2d');
    for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const v=this.d[j*this.w+i];if(v){x.fillStyle=v;x.fillRect(i,j,1,1)}}
    return c}
  static from(rows,pal){
    const b=new Bmp(rows[0].length,rows.length);
    rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=pal[r[x]];if(c)b.d[y*b.w+x]=c}});
    return b}
}
