# Pique-Esconde

Jogo de pique-esconde em pixel art, no espírito dos videogames de 16 bits, feito para um adulto jogar com uma criança de uns 4 anos, que ainda não lê.

**Jogar agora: <https://marco-jardim.github.io/pique-esconde/>**

Funciona no navegador do celular, do tablet ou do computador. Não tem anúncio, compra, cadastro nem coleta de dados.

## Como se joga

1. Cada jogador escolhe um bichinho.
2. Um fecha os olhos e o outro escolhe um esconderijo.
3. Depois da contagem até dez, quem fechou os olhos sai procurando.
4. Na rodada seguinte, os papéis se invertem.

Também dá para jogar contra o robô.

| Controle | Andar | Esconder ou procurar |
|---|---|---|
| Toque ou mouse | tocar no lugar | tocar no esconderijo |
| Teclado | setas ou WASD | espaço ou Enter |
| Controle | direcional | qualquer botão de ação |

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
npx playwright install chromium
npm run test:e2e   # testa o que está em _site/
```

As falas ficam em `src/falas.js`. Ao mudar alguma, regrave com `node tools/voz/gravar.mjs` (pede `GEMINI_API_KEY` e ffmpeg).

Cada push em `main` que passa na CI é publicado no GitHub Pages.

Quer ajudar? Leia o [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

[GPL-3.0-or-later](LICENSE). Os gráficos e efeitos sonoros são gerados por código e seguem a mesma licença. As falas usam vozes sintéticas, geradas com o Gemini TTS e guardadas em `assets/voz`; o jogo não chama nenhum serviço de voz. A fonte Press Start 2P usa a [SIL Open Font License](assets/fonts/OFL.txt).

As surpresas escondidas são homenagens com desenhos originais. O projeto não tem vínculo com nenhuma marca ou estúdio.
