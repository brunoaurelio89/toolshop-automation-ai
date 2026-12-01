# Projeto Extra – Relatório Allure no CI

Relatório **Allure 3** da regressão completa, publicado no **GitHub Pages**. O PR continua com o relatório HTML do Playwright, que é mais rápido; a regressão ganha o Allure, com gráficos, severidade e agrupamento por funcionalidade.

Relatório publicado: <https://brunoaurelio89.github.io/toolshop-automation-ai/> (ambiente normal, última regressão).

## Como funciona

```txt
npm test ──▶ allure-results/ (dados brutos) ──▶ npm run allure:gerar ──▶ allure-report/ (site)
                                                                              │
                          regressão no CI (ambiente normal) ──▶ GitHub Pages ◀┘
```

| Onde                  | Relatório                                                                 |
| --------------------- | ------------------------------------------------------------------------- |
| PR (`pr.yml`)         | HTML do Playwright, como artefato                                         |
| Regressão `normal`    | HTML do Playwright e Allure como artefatos; o **Allure vai para o Pages** |
| Regressão `with-bugs` | HTML do Playwright e Allure como artefatos; **não publica no Pages**      |

O Pages hospeda um site só, e cada publicação substitui a anterior. Por isso só o ambiente normal publica: o link do README nunca mostra as falhas esperadas da versão com bugs. O Allure da with-bugs fica no artefato `allure-report-with-bugs` da execução, para a E8.

## Configuração

| Arquivo                           | O que faz                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `playwright.config.ts`            | Reporter `allure-playwright`, com o ambiente e as URLs de UI e API em "Environment"                    |
| `allurerc.mjs`                    | Nome do relatório com o ambiente (`Toolshop Automation AI – normal` ou `– with-bugs`) e pasta de saída |
| `package.json`                    | `npm run allure:gerar` (gera `allure-report/`) e `npm run allure:abrir` (abre no navegador)            |
| `.gitignore`                      | `allure-results/` e `allure-report/` fora do Git                                                       |
| `.github/workflows/regressao.yml` | Gera e guarda o Allure nos dois ambientes; prepara o Pages e publica (job `publicar`) só no normal     |

Pacotes: `allure` 3.33.0 (CLI, só Node, sem Java), `allure-playwright` 3.15.0 e `allure-js-commons` 3.15.0.

**Atenção à documentação do Allure 3:** o README diz que o relatório fica em `allure-report/awesome/`. Na versão 3.33.0, com a configuração padrão, o `index.html` sai na **raiz** de `allure-report/` (verificado em 01/12/2026). O Pages e o `allure:abrir` usam a raiz.

## Metadados nos testes

Cada teste leva, com o `allure-js-commons`:

- **funcionalidade** (`allure.feature`) e **user story** (`allure.story`), da [`e5-user-stories.md`](e5-user-stories.md);
- **severidade** (`allure.severity`), tirada da prioridade da E5: **P1 → critical**, **P2 → normal**, **P3 → minor**, **P4 → trivial**.

As tags `@smoke`, `@RNxx` e `@CT-xx` viram tags do Allure sem configuração extra.

```ts
test.beforeEach(async () => {
  await allure.feature('Login');
  await allure.story('US-01 Entrar na conta');
});

test('entra com credenciais válidas', { tag: ['@RN01', '@CT-01'] }, async (/* ... */) => {
  await allure.severity(allure.Severity.CRITICAL); // CT-01: P1
  // ...
});
```

A funcionalidade e a user story ficam no `beforeEach` para que o teste pulado no CI (login válido, por causa do Cloudflare) também apareça agrupado.

## Permissões e segurança

- O workflow continua com `contents: read`. `pages: write` e `id-token: write` ficam **só no job `publicar`** (permissões mínimas, decisão da E4).
- **O relatório é público.** No CI, o login válido é pulado (Cloudflare), então nenhuma senha é digitada nos testes que geram o relatório. Os outros testes usam só dados fictícios (e-mail inexistente, convidado de teste).
- `npm audit` depois da instalação: 6 vulnerabilidades moderadas na cadeia do `allure` (`glob`, `minimatch`), só em ferramentas de desenvolvimento. Há também 1 crítica (`cross-spawn` 7.0.6), que **já existia** antes do Allure: vem do `cross-env` e do `eslint`. Fica como pendência separada.

## Para ligar o GitHub Pages (uma vez)

Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**. Sem isso, o job `publicar` falha. Depois, rode a regressão manual com o ambiente `normal` (Actions → Regressão completa → Run workflow).

## Resultado

| Item                                           | Resultado                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run allure:gerar` e `allure:abrir` locais | ✅ 01/12: relatório gerado com os 2 testes, funcionalidade, user story, severidade e tags                                                                                                                                                                                                        |
| Regressão manual publica no Pages              | ✅ 01/12, [execução 46768452338](https://github.com/brunoaurelio89/toolshop-automation-ai/actions/runs/46768452338): jobs `regressao` e `publicar` ok; relatório "Toolshop Automation AI – normal" no ar, com 2 testes (1 passou, 1 pulado: login válido no CI, Cloudflare)                      |
| Regressão `with-bugs` gera o artefato Allure   | ✅ 01/12, [execução 46768653210](https://github.com/brunoaurelio89/toolshop-automation-ai/actions/runs/46768653210): `regressao` falhou como esperado (404 do `/auth/login`, ver E4), `publicar` **pulado**, artefato `allure-report-with-bugs` gerado; o Pages continuou com o relatório normal |
| Pull Request                                   | [#24](https://github.com/brunoaurelio89/toolshop-automation-ai/pull/24)                                                                                                                                                                                                                          |
