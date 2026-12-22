/* O que está ao alcance do bichinho. Mede de corpo a corpo, por qualquer lado: criança pequena não
   se posiciona com precisão e acha que "embaixo" de um item que flutua é atrás dele. Sem DOM. */
export const ALCANCE=22;                     // folga entre o corpo e o desenho do objeto
export const FOLGA_TOQUE=9;                  // toque com o dedo um pouco fora do objeto
const CORPO=a=>({x0:a.x-6,x1:a.x+6,y0:a.y-16,y1:a.y});
const vao=(a,b)=>Math.hypot(Math.max(0,b.x0-a.x1,a.x0-b.x1),Math.max(0,b.y0-a.y1,a.y0-b.y1));
export const caixa=o=>({x0:o.x-o.w/2,x1:o.x+o.w/2,y0:o.y-o.h,y1:o.y+4});

/* cand: {t, caixa, x, y, alcance?, pena?}. x,y desempata quando vários encostam;
   pena deixa o objeto para depois (já procurado). */
export function maisPerto(a,cands){
  let best=null,bn=1e9;const c=CORPO(a);
  for(const k of cands){
    const d=vao(c,k.caixa);if(d>(k.alcance??ALCANCE))continue;
    const n=d+(k.pena||0)+Math.hypot(a.x-k.x,a.y-k.y)*.15;
    if(n<bn){bn=n;best=k.t}
  }
  return best;
}
// objeto mais perto de um toque que não acertou nada em cheio
export function pertoDoToque(x,y,cands){
  let best=null,bd=FOLGA_TOQUE;
  for(const k of cands){const d=vao({x0:x,x1:x,y0:y,y1:y},k.caixa);if(d<=bd){bd=d;best=k.t}}
  return best;
}
// encostar num item do chão ou que flutua: vale a sombra e também o corpo do item (alt px acima dela)
export function encosta(p,o,raio,alt=16){
  const dy=p.y<o.y?Math.max(0,o.y-p.y-alt):p.y-o.y;
  return Math.hypot(p.x-o.x,dy*1.2)<=raio;
}
