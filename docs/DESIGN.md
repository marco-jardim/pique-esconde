# Design

## O que o protótipo já acerta

Arte gerada por código, cinco biomas, noite, fases por semente, modo robô, voz em pt-BR, toque, teclado e controle.

## O que limita a diversão aos 4 anos

| Problema | Resposta |
|---|---|
| A fase cabe em uma tela, então procurar é só tocar em tudo | Mapas maiores que a tela, com câmera |
| Todo esconderijo funciona igual | Casas com cômodos e móveis por dentro |
| Instruções e resultado em texto | Ícones, animação e voz |
| A dica é sempre a mesma espiada | Pistas faladas de cor e de lugar |
| O robô sempre acha a criança | O robô é atrapalhado e às vezes desiste |
| Pouco motivo para mais uma rodada | Surpresas escondidas e álbum de figurinhas |

## 1. Mundo grande e casas

- O mapa cresce com a fase: 1,5 × 2 telas na primeira, até 3 × 2,5 telas. Rola nos quatro sentidos.
- A câmera segue o jogador com suavidade e para nas bordas. Segurar o dedo faz o personagem continuar andando.
- Um mapa é uma lista de **áreas**. A área 0 é o lado de fora; cada casa é outra área, com um ou dois cômodos e móveis como esconderijos (cama, armário, sofá, cortina, banheira, mesa, geladeira, baú de brinquedos).
- Entra-se pela porta. Um tapete com seta marca a saída. A transição é um círculo que fecha e abre.
- Quem se esconde também pode entrar nas casas, e o robô sabe procurar nelas.
- Casa que já foi toda procurada ganha uma marca do lado de fora.

## 2. Timer visual

Três opções, escolhidas por ícone: sem tempo (padrão), tempo longo e tempo curto.

O tempo é uma lagarta que come uma folha no alto da tela. Quando a folha está acabando, a música de fundo não acelera e nada pisca em vermelho: a lagarta só boceja. No fim ela vira borboleta e pousa no esconderijo, e quem estava escondido sai comemorando.

## 3. Surpresas

Homenagens com desenho original, disparadas ao tocar em objetos do cenário. Cada uma vira figurinha no álbum, que mostra a silhueta das que faltam.

- Cano verde e bloco surpresa que solta moedas.
- Lagartão gigante que sai do mar ou de trás dos prédios e dá tchau.
- Caminhão que se transforma em robô.
- Ovo que choca um dinossauro, que passa a seguir o jogador.
- Herói metálico com espada de luz.

Dois biomas novos: vale dos dinossauros e cidade.

## 4. Aprender brincando

- **Pistas faladas.** Em vez de só espiar, quem se escondeu diz "estou atrás de uma coisa vermelha" ou "estou dentro de uma casa". A cor ou o lugar também aparece num balão.
- **Contar de verdade.** Na contagem, cada número acende bolinhas, para ligar o número à quantidade.
- **Missão de contar.** Algumas fases têm de 2 a 5 frutas espalhadas. A voz conta junto a cada fruta. É opcional.

## Entregas

- [x] Protótipo publicado, CI e Pages
- [x] Código em módulos
- [x] Mundo com câmera e casas
- [x] Biomas e móveis
- [ ] Surpresas e álbum
- [ ] Timer, pistas e contagem
