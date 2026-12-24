# Como contribuir

Obrigado pelo interesse. O público deste jogo é uma criança de 4 anos jogando com alguém da família, e isso decide quase toda dúvida de design.

## Princípios

- **Ninguém precisa ler.** Toda instrução para a criança tem ícone, animação ou voz. Texto é só apoio para o adulto.
- **Ninguém perde.** O fim do tempo ou um palpite errado gera algo engraçado, nunca bronca.
- **Nada assusta.** Monstro, dinossauro e robô gigante são simpáticos.
- **Alvo grande e toque simples.** Tudo tem que funcionar com um dedo, sem gesto complicado. O tamanho dos botões do jogo sai de `tamanhos()`, em `src/bordas.js`, conforme a tela e o toque; não fixe pixels no CSS.
- **A URL vem primeiro.** Qualquer pessoa abre a página e joga, em qualquer aparelho, sem instalar nada. Toda novidade entra nela. Versões especiais, como a do segundo monitor, abrem a mesma página e só acrescentam o que o navegador não consegue fazer; sem elas, o jogo continua completo.
- **Privacidade.** Nada de anúncio, rastreador, cadastro ou chamada a servidor de terceiros.

## Arte e personagens

Só aceito arte original ou com licença compatível com a GPLv3. Homenagens são bem-vindas, mas sem copiar sprites, músicas, logotipos ou nomes de marcas, inclusive no código e nos commits.

## Fluxo

1. Abra uma issue antes de mudanças grandes.
2. Crie um branch a partir de `main`.
3. Faça commits pequenos, em português, no formato `tipo: descrição` (`feat`, `fix`, `docs`, `test`, `refactor`, `chore`).
4. Rode `npm run lint`, `npm test`, `npm run build` e `npm run test:e2e`. A CI repete os testes no Firefox e no WebKit.
5. Abra o PR. O merge exige a CI verde.

## Código

- JavaScript puro em módulos ES, sem dependência em tempo de execução.
- Sprites são desenhados por código, na resolução nativa do jogo.
- A geração de fases usa semente: a mesma semente produz sempre o mesmo mapa. Não use `Math.random()` nela.
- Lógica sem DOM ganha teste em `test/unit`; fluxo de jogo ganha teste em `test/e2e`.

Ao contribuir, você concorda em licenciar sua contribuição sob a GPL-3.0-or-later.
