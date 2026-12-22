/* Casas e móveis de cada bioma. */
const LAR=['cama','armario','sofa','cortina','banheira','mesa','geladeira','bauBrinquedos','estante','cesto','poltrona','planta'];
const ACAMPAMENTO=['cama','bauBrinquedos','cesto','planta','mesa','cortina','caixa','barril','vaso','bau'];
export const CONTENT={
  fazenda:{houses:['casaVermelha','casaAzul'],furniture:LAR},
  bosque:{houses:['casaVermelha','casaAzul','chale'],furniture:LAR},
  praia:{houses:['cabanaPalha','casaAzul'],furniture:LAR},
  neve:{houses:['chale'],furniture:LAR},
  deserto:{houses:['tendaGrande'],furniture:ACAMPAMENTO},
  dinos:{houses:['caverna','cabanaPalha'],furniture:ACAMPAMENTO},
  cidade:{houses:['predio','casaAzul','casaVermelha'],furniture:LAR},
  jardim:{houses:['formigueiroGrande','casaCogumelo'],furniture:LAR}
};
