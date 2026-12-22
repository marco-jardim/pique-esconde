/* ------------------------------------------------------------------ frutas */
import {OL} from '../util.js';
import {Bmp} from './bmp.js';

const PAL={o:OL,r:'#e8483f',k:'#ff9a85',y:'#ffd23f',d:'#e8a02e',g:'#3fa34a',m:'#8a5a34',p:'#8a55c8',q:'#b58ae8',w:'#fff6e2'};
export const FRUIT_ROWS={
  maca:['.....mgg.','....m.g..','.rrrmrrr.','rkkrrrrrr','rkrrrrrrr','rrrrrrrrr','rrrrrrrrr','.rrrrrrr.','..rr.rr..'],
  banana:['.......mm','.......yy','......yyd','......yyd','.....yyyd','yy..yyyd.','yyyyyydd.','.yyyydd..','..ddd....'],
  morango:['...gmg...','.ggggggg.','rrgrgrgrr','rwrrrwrrr','rrrwrrrwr','.rrrrrrr.','.rwrrwrr.','..rrrrr..','....r....'],
  uva:['....m.gg.','....mgg..','.qpqpqpp.','ppppppppp','.qpqpqpp.','.ppppppp.','..qpqpp..','...ppp...','....p....']
};
export const FRUIT={};   // por tipo: desenho, silhueta do contador e os endereços
export function buildFruits(){
  for(const k in FRUIT_ROWS){
    const b=Bmp.from(FRUIT_ROWS[k],PAL).fin(),s=new Bmp(b.w,b.h);
    s.d=b.d.map(c=>c?(c===OL?'#fff6e2':'#4a4358'):null);
    const img=b.canvas();FRUIT[k]={img,sil:s.canvas(),url:img.toDataURL()};
  }
}
