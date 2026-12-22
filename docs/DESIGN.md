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

## 5. Mini-missões do Professor Besouro

Quando a busca demora ou acumula palpites errados, um besouro de capa desce do céu num facho de luz e propõe um desafio curto. É sempre opcional, nunca dá para errar de vez, e o prêmio é uma ajuda forte para achar quem se escondeu, mais uma figurinha.

| Missão | O que a criança faz | O que treina |
|---|---|---|
| Formigas perdidas | Junta as formigas em fila e leva ao formigueiro | Contar |
| Besouros e flores | Leva cada besouro à flor da mesma cor | Cores |
| Corrida do tatu-bola | Corre bem rápido por uma trilha de argolas | Coordenação |
| Rodas do caminhão | Coloca as rodas da menor para a maior | Tamanho e ordem |
| Sombra do lagartão | Descobre de quem é a sombra | Formas |
| Pegadas do filhote | Segue as pegadas até o ninho | Observação |
| Cristais do herói | Acende os cristais espalhados | Explorar o mapa |
| Labirinto | Leva o bichinho até o fim do caminho | Planejar |
| Letra do bicho | Acha a primeira letra do nome do bichinho | Letras |
| Quantos são? | Conta e toca no número | Quantidade |
| Pedras do lago | Pisa nas pedras em ordem | Sequência |

O jardim gigante é um bioma em que os bichinhos ficam do tamanho de insetos, entre flores, folhas e um regador enormes.

## 6. Plataforma

Quem procura e entra no cano verde passa por uma fase curta, vista de lado, antes de sair pelo outro cano. O pulo perdoa atraso, não há vidas, e uma bolha traz de volta quem cai. Depois de três quedas no mesmo lugar, surge uma ponte.

## 7. Brincadeira mais viva

- **Esconderijos vivos.** Cada esconderijo reage do seu jeito quando é procurado: a geladeira solta um pinguim, a banheira transborda de bolhas, o barril sai rolando. Errar o palpite também tem graça.
- **Disfarces.** Contra o robô, quem se esconde pode virar um objeto do cenário, com olhinhos, e andar de fininho enquanto o robô não olha. Quando ele olha, é "estátua!".
- **Jogo que se ajusta sozinho.** As primeiras partidas são pequenas e simples. As novidades aparecem uma de cada vez, conforme a criança domina.
- **Chefão bonzinho.** A cada cinco fases, um lagartão gigante brinca de se esconder com o rabo de fora.

- **Cadê todo mundo?** A turma dança, corre e some na poeira, sem revelar os esconderijos. A criança procura de 3 a 6 bichinhos, e quem é achado entra na fila.
- **Labirintos e plataforma no menu.** São os favoritos de quem inspirou o jogo. As missões de juntar letras, seguir pontinhos e repetir luzes saíram de circulação porque ele não gostou; o código continua no repositório.

## Entregas
- [x] Protótipo publicado, CI e Pages
- [x] Código em módulos
- [x] Mundo com câmera e casas
- [x] Biomas e móveis
- [x] Surpresas e álbum
- [x] Timer, pistas, contagem e frutas
- [x] Narrador com mini-missões
- [x] Jardim gigante, com formiga e besouro jogáveis
- [x] Pulo e fases de plataforma dentro do cano
- [x] Robô trapalhão, com mais suspense
- [x] Menus só com símbolos
- [x] Labirinto, letras e números
- [x] Voz com personalidade e sotaque carioca
- [x] Jogo instalável, que abre sem internet
- [x] Esconderijos vivos
- [x] Disfarces
- [x] Modo Cadê todo mundo?
- [x] Modos de labirinto e de plataforma
- [ ] Jogo que se ajusta sozinho
- [ ] Chefão bonzinho
