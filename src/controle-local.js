/* Controle sem foco: o Windows só entrega o controle à janela em primeiro plano. Aberto com
   ?controle=local, o jogo ouve a ponte de tools/segundo-monitor, que lê o controle por fora do navegador. */
const URL_PONTE='ws://127.0.0.1:47811/',VALIDADE=2000;       // sem notícia nesse prazo, solta tudo
let pads=[],visto=0;
function ligar(){
  let ws;
  try{ws=new WebSocket(URL_PONTE)}catch{setTimeout(ligar,2000);return}
  ws.onmessage=e=>{
    let l;try{l=JSON.parse(e.data)}catch{return}
    visto=performance.now();
    pads=l.map(p=>({index:p.i,id:'ponte',connected:true,mapping:'standard',axes:p.a,
      buttons:Array.from({length:16},(_,k)=>{const on=!!(p.b>>k&1);return{pressed:on,value:on?1:0}})}));
  };
  ws.onclose=()=>{pads=[];setTimeout(ligar,2000)};
}
if(new URLSearchParams(location.search).get('controle')==='local')ligar();
// null: sem ponte ou sem controle nela; vale o do navegador
export const padsLocais=()=>pads.length&&performance.now()-visto<VALIDADE?pads:null;
