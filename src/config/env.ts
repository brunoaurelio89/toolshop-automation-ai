import 'dotenv/config';

/**
 * Ambientes do Toolshop. A mesma suíte roda nos dois (E8).
 * Escolha com TEST_ENV=normal | with-bugs (padrão: normal).
 */
const ENVIRONMENTS = {
  normal: {
    uiURL: 'https://practicesoftwaretesting.com',
    apiURL: 'https://api.practicesoftwaretesting.com',
  },
  'with-bugs': {
    uiURL: 'https://with-bugs.practicesoftwaretesting.com',
    apiURL: 'https://api-with-bugs.practicesoftwaretesting.com',
  },
} as const;

export type EnvironmentName = keyof typeof ENVIRONMENTS;

function resolveEnvironment(): EnvironmentName {
  const name = process.env.TEST_ENV ?? 'normal';
  if (!(name in ENVIRONMENTS)) {
    const valid = Object.keys(ENVIRONMENTS).join(', ');
    throw new Error(`TEST_ENV inválido: "${name}". Use um destes: ${valid}.`);
  }
  return name as EnvironmentName;
}

export const environmentName = resolveEnvironment();
export const environment = ENVIRONMENTS[environmentName];

/**
 * Conta de teste própria (nunca a conta demo, que está bloqueada).
 * Vem do .env localmente e dos GitHub Secrets no CI.
 */
export const credentials = {
  email: process.env.USER_EMAIL ?? '',
  password: process.env.USER_PASSWORD ?? '',
};

export const hasCredentials = credentials.email !== '' && credentials.password !== '';

/** true no GitHub Actions (a variável CI é definida pelo próprio runner). */
export const isCI = !!process.env.CI;

/** Sessão da conta própria, gravada pelo tests/setup/auth.setup.ts (fora do Git). */
export const AUTH_FILE = 'playwright/.auth/user.json';

/**
 * Decisão do P-3 (E7a): no CI, o Cloudflare bloqueia a área da conta depois do login.
 * Lá o setup não faz login e os testes logados são pulados; localmente, tudo roda.
 */
export const sessaoDisponivel = hasCredentials && !isCI;

export const MOTIVO_SEM_SESSAO = isCI
  ? 'Cloudflare bloqueia a área da conta no CI (P-3, ver docs/e4-ci-cd.md)'
  : 'Defina USER_EMAIL e USER_PASSWORD no .env';
