/* Casas e móveis de cada bioma, num lugar só, para trocar quando a arte nova chegar. */
export const HOUSE_SCALE=2;                 // o desenho provisório da casa é pequeno; ampliado vira um alvo grande
const MOVEIS=['caixa','barril','bau','vaso'];
export const CONTENT={
  fazenda:{houses:['casinha'],furniture:MOVEIS},
  bosque:{houses:['casinha'],furniture:MOVEIS},
  praia:{houses:['casinha'],furniture:MOVEIS},
  neve:{houses:['cabana'],furniture:MOVEIS},
  deserto:{houses:['casinha'],furniture:MOVEIS}
};
const CASAS=new Set(Object.values(CONTENT).flatMap(c=>c.houses));
export const isHouse=type=>CASAS.has(type);
export const outdoorOf=objs=>objs.filter(t=>!CASAS.has(t));
