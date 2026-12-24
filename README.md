# Pique-Esconde

Jogo de pique-esconde em pixel art, no espírito dos videogames de 16 bits, feito para um adulto jogar com uma criança de uns 4 anos, que ainda não lê.

**Jogar agora: <https://marco-jardim.github.io/pique-esconde/>**

| | |
|---|---|
| ![Jardim gigante, com um formigueiro que é uma casa](docs/img/jardim.png) | ![Dentro de uma casa, com móveis para se esconder](docs/img/casa.png) |
| ![O Professor Besouro propõe levar cada besouro à flor da mesma cor](docs/img/missao.png) | ![Fase de plataforma dentro do cano](docs/img/plataforma.png) |

Funciona no navegador do celular, do tablet ou do computador. Não tem anúncio, compra, cadastro nem coleta de dados.

## Como se joga

1. Cada jogador escolhe um bichinho.
2. Um fecha os olhos e o outro escolhe um esconderijo, do lado de fora ou dentro de uma casa.
3. Depois da contagem até dez, quem fechou os olhos sai procurando.
4. Na rodada seguinte, os papéis se invertem.

Também dá para jogar contra o robô, que é atrapalhado e às vezes desiste. Enquanto ele procura, quem se escondeu pode dar uma risadinha para despistá-lo.

| Controle | Andar | Esconder, procurar, entrar | Pular |
|---|---|---|---|
| Toque ou mouse | tocar no lugar ou segurar | tocar no esconderijo ou na casa | botão de seta para cima |
| Teclado | setas ou WASD | espaço ou Enter | J (na plataforma, espaço) |
| Controle | direcional | qualquer botão de ação | o mesmo botão, longe de um esconderijo |

## O que tem no jogo

- **Oito cenários** que rolam nos quatro sentidos, com casas para entrar, e sete bichinhos.
- **Esconderijos vivos:** cada um reage do seu jeito quando é procurado. Da geladeira sai um pinguim; a pedra é uma tartaruga.
- **Disfarces** contra o robô: a máscara (tecla M) transforma o bichinho num objeto do cenário, que anda de fininho e congela quando o robô olha.
- **Surpresas escondidas** que viram figurinhas. O álbum recomeça a cada vez que o jogo abre.
- **Professor Besouro**, que aparece quando a busca demora e propõe uma de 11 mini-missões: contar formigas, combinar cores, labirinto, números e outras. São todas opcionais, e ninguém perde.
- **Cadê todo mundo?** Um modo em que a turma toda corre para se esconder, e a criança procura todos.
- **Labirintos** com chave, frutinhas e vaga-lume, em cinco temas. Têm um modo próprio no menu.
- **Fases de plataforma** curtas, sem vidas nem fim de jogo, dentro do cano verde ou direto pelo menu.
- **Chefão bonzinho:** a cada cinco fases, um lagartão gigante se esconde com o rabo ou a pata de fora.
- **Ajuste automático:** num aparelho novo, as novidades aparecem uma por partida, e a dificuldade acompanha a criança.
- **Tudo por símbolos e voz**, para quem ainda não lê. O botão de orelha repete a instrução.

## Para o adulto

A engrenagem do menu abre as opções: dicas, som, tempo, frutas e missões. O botão de escada alterna entre novidades aos poucos e tudo liberado. O de seta em círculo, segurado por 2 segundos, recomeça o progresso do zero.

Para jogar sem internet, abra o jogo uma vez com conexão e espere cerca de um minuto. Para instalar:

- **Android:** no menu do navegador, toque em "Instalar app" ou "Adicionar à tela inicial".
- **iPhone e iPad:** no Safari, toque em Compartilhar e em "Adicionar à Tela de Início".

Uma versão nova é baixada em segundo plano e entra quando o jogo é aberto de novo.

### Jogar no segundo monitor enquanto o adulto usa o computador (Windows)

O Windows só entrega o controle à janela em primeiro plano, então o jogo para de responder quando o adulto clica em outro programa. A versão especial abre o mesmo jogo no segundo monitor, com uma pequena ponte local que lê o controle por fora do navegador.

1. Baixe o [pique-esconde-segundo-monitor.zip](https://github.com/marco-jardim/pique-esconde/releases/latest/download/pique-esconde-segundo-monitor.zip) e descompacte tudo.
2. Abra o `Instalar` e use o atalho criado na Área de Trabalho. O arquivo não tem assinatura digital, então o Windows pode mostrar um aviso.

Quem tem o repositório pode criar o atalho com `tools\segundo-monitor\criar-atalho.ps1`.

- Funciona com controles de Xbox (XInput) e com controles comuns (D-input).
- **8BitDo M30 por Bluetooth:** ligue com **B + Start** (D-input). No modo de Xbox (X + Start), o driver do Windows pode falhar com o código 10, e aí nenhum programa recebe os botões.
- Na primeira vez, o navegador pode pedir acesso à rede local ou a apps deste dispositivo. É a ponte; permita.
- Não minimize a janela do jogo nem a cubra por inteiro, porque o navegador pausa janelas escondidas.
- A ponte só aceita conexões do próprio jogo, só envia o estado dos botões e fecha sozinha depois que o jogo é fechado.
## Para onde o jogo vai

O plano, com as decisões de design e o que já foi entregue, está em [docs/DESIGN.md](docs/DESIGN.md).

## Desenvolvimento

É HTML, CSS e JavaScript puros, sem framework. As dependências servem só para lint e testes. Precisa de Node 22 ou mais novo.

```sh
npm install
npm start          # http://127.0.0.1:8080
npm run lint
npm test
npm run build      # monta _site/
npx playwright install chromium firefox webkit
npm run test:e2e         # testa o que está em _site/ no Chromium
npm run test:e2e:todos   # também no Firefox e no WebKit, o motor do Safari
```

As falas ficam em `src/falas.js`. Ao mudar alguma, regrave com `node tools/voz/gravar.mjs` (pede `GEMINI_API_KEY` e ffmpeg).

Os ícones e as imagens deste README saem do próprio jogo, com `node tools/imagens.mjs`.

Cada push em `main` que passa na CI é publicado no GitHub Pages.

Quer ajudar? Leia o [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[GPL-3.0-or-later](LICENSE). Os gráficos e efeitos sonoros são gerados por código e seguem a mesma licença. As falas usam vozes sintéticas, geradas com o Gemini TTS e guardadas em `assets/voz`; o jogo não chama nenhum serviço de voz. A fonte Press Start 2P usa a [SIL Open Font License](assets/fonts/OFL.txt).

As surpresas escondidas são homenagens com desenhos originais. O projeto não tem vínculo com nenhuma marca ou estúdio.
