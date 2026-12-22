/* ------------------------------------------------------------------ util */
export const OL='#2b1b2e';
export const $=id=>document.getElementById(id);
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const rnd=(a,b)=>a+Math.random()*(b-a);
export const pick=a=>a[Math.random()*a.length|0];
export function shuffle(a,r=Math.random){for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// gerador com semente: a mesma semente sempre produz o mesmo mapa
export function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
