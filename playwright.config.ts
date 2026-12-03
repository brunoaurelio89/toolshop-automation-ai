import { defineConfig, devices } from '@playwright/test';
import { environment, environmentName } from './src/config/env';

/**
 * Ambiente escolhido por TEST_ENV (normal | with-bugs), ver src/config/env.ts.
 * https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2, // site público e compartilhado: pouco paralelismo
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    // Allure 3: dados brutos em allure-results; o relatório é gerado com `npm run allure:gerar`
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        environmentInfo: {
          Ambiente: environmentName,
          UI: environment.uiURL,
          API: environment.apiURL,
        },
      },
    ],
  ],
  use: {
    baseURL: environment.uiURL,
    testIdAttribute: 'data-test', // o Toolshop usa data-test (E0, seção 3)
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    // login uma vez e sessão salva (pulado no CI: decisão do P-3)
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      // sem storageState aqui: o padrão é anônimo; o testLogado carrega a sessão
      dependencies: ['setup'],
    },
  ],
});
