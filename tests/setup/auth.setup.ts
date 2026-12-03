import { test as setup, expect } from '../../src/fixtures';
import { AUTH_FILE, MOTIVO_SEM_SESSAO, credentials, sessaoDisponivel } from '../../src/config/env';

// Login uma vez com a conta própria e sessão salva para os testes logados (testLogado).
// No CI não roda: o Cloudflare bloqueia a área da conta (decisão do P-3).
setup('salva a sessão da conta própria', async ({ loginPage, accountPage, page }) => {
  setup.skip(!sessaoDisponivel, MOTIVO_SEM_SESSAO);

  await loginPage.acessar();
  await loginPage.logar(credentials.email, credentials.password);

  // espera o login terminar antes de gravar a sessão
  await expect(page).toHaveURL(/\/account$/);
  await expect(accountPage.titulo).toHaveText('My account');

  await page.context().storageState({ path: AUTH_FILE });
});
