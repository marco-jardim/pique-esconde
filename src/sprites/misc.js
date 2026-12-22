import {OL} from '../util.js';
import {Bmp} from './bmp.js';

export const MISC={};
export function buildMisc(){
  const m=(rows,pal)=>Bmp.from(rows,pal).outline().canvas();
  const bird=p=>[m(['...ww...','..wwww..','.bbbbbby','.bbbbeb.','..bbbb..'],p),m(['........','.bbbbbby','.bbbbeb.','..wwww..','...ww...'],p)];
  const hop=p=>[m(['.w....w.','geggggeg','gggggggg','.gllllg.','gg....gg'],p),m(['.w....w.','geggggeg','gggggggg','.gllllg.','.g....g.','g......g'],p)];
  MISC.bird=bird({b:'#4aa3ff',w:'#bfe3ff',y:'#ffd23f',e:OL});
  MISC.gull=bird({b:'#f4f4f8',w:'#c9c9dd',y:'#f2a03d',e:OL});
  MISC.frog=hop({g:'#4fbf4a',l:'#c8f08a',w:'#ffffff',e:OL});
  MISC.crab=hop({g:'#e8483f',l:'#ff9a85',w:'#ffffff',e:OL});
  MISC.liz=hop({g:'#d98a3a',l:'#f6d596',w:'#ffffff',e:OL});
  MISC.fly=[m(['pp.o.pp','ppppppp','.pp.pp.'],{p:'#ff8fd0',o:OL}),m(['.p.o.p.','.ppppp.','..p.p..'],{p:'#ff8fd0',o:OL})];
  MISC.x=m(['r...r','.r.r.','..r..','.r.r.','r...r'],{r:'#ff5a5a'});
  MISC.arrow=m(['yyyyyyy','.yyyyy.','..yyy..','...y...'],{y:'#ffd23f'});
  MISC.note=m(['wwwwwww','wwwnnnw','wwwnwnw','wwwnwnw','wnnnwnw','wnnnnnw','wwwwwww'],{w:'#ffffff',n:OL});
  const st=new Bmp(11,11);
  ['.....y.....','.....y.....','....yyy....','yyyyyyyyyyy','.yyyyyyyyy.','..yyyyyyy..','..yyyyyyy..','.yyyy.yyyy.','.yy.....yy.']
    .forEach((r,y)=>{for(let x=0;x<11;x++)if(r[x]==='y')st.set(x,y,y<5&&x<6?'#ffe98a':'#ffd23f')});
  MISC.star=st.trim().outline().canvas().toDataURL();
}
