/* Timer da procura: só a lógica. Sem DOM: roda no Node. */
export const TEMPOS=[0,180,90];   // segundos: sem tempo (padrão), longo e curto
export const nextTempo=v=>TEMPOS[(TEMPOS.indexOf(v)+1)%TEMPOS.length];
export const mkTimer=total=>TEMPOS.includes(total)&&total>0?{total,t:0,done:false}:null;
// devolve true só no instante em que o tempo acaba
export function stepTimer(tm,dt,counting){
  if(!tm||tm.done||!counting)return false;
  tm.t=Math.min(tm.total,tm.t+dt);
  return tm.done=tm.t>=tm.total;
}
export const eaten=tm=>Math.min(1,tm.t/tm.total);
export const yawning=tm=>!tm.done&&eaten(tm)>=.8;
