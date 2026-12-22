/* Preparo comum dos testes: um aparelho em que já se jogava antes do ritmo, ou seja, com dados salvos
   e sem S.ritmo. O jogo então começa com tudo apresentado e dificuldade média. Os testes do próprio
   ritmo importam direto de @playwright/test para começar como aparelho novo. */
import { test as base, expect } from '@playwright/test';

export { expect };
export const test = base.extend({
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      if (localStorage.getItem('pique-esconde') === null) localStorage.setItem('pique-esconde', '{}');
    });
    await use(context);
  },
});
