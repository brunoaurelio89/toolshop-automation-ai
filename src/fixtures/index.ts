import { test as base } from '@playwright/test';
import { AUTH_FILE, MOTIVO_SEM_SESSAO, sessaoDisponivel } from '../config/env';
import { AccountPage } from '../pages/AccountPage';
import { LoginPage } from '../pages/LoginPage';

type Paginas = {
  loginPage: LoginPage;
  accountPage: AccountPage;
};

/** Teste anônimo (padrão): começa sem sessão. */
export const test = base.extend<Paginas>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  accountPage: async ({ page }, use) => {
    await use(new AccountPage(page));
  },
});

/**
 * Teste logado: começa com a sessão salva pelo setup.
 * Sem sessão (no CI, por causa do Cloudflare, ou sem credenciais no .env),
 * o teste é pulado com o motivo no relatório, antes de abrir o navegador.
 */
export const testLogado = test.extend({
  // o Playwright exige o primeiro parâmetro desestruturado, mesmo sem fixtures
  // eslint-disable-next-line no-empty-pattern
  storageState: async ({}, use, testInfo) => {
    testInfo.skip(!sessaoDisponivel, MOTIVO_SEM_SESSAO);
    await use(AUTH_FILE);
  },
});

export { expect } from '@playwright/test';
