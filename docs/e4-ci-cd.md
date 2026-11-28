# E4 – CI/CD com GitHub Actions

Como a suíte roda no GitHub Actions. São dois workflows com papéis diferentes: o do PR é rápido e bloqueia o merge, e o da regressão roda a suíte completa nos dois ambientes do Toolshop. A divisão segue a [arquitetura da E2](arquitetura.md): **PR: `@smoke` · manual/agendado: suíte completa**.

## Os dois workflows

| Workflow                                                        | Quando roda                                                      | O que faz                                                                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [pr.yml](../.github/workflows/pr.yml) – CI do PR                | Em todo PR para a `main` e a cada merge                          | Lint + smoke tests (`@smoke`) no ambiente normal. Bloqueia o merge se falhar |
| [regressao.yml](../.github/workflows/regressao.yml) – Regressão | Manual (`normal` ou `with-bugs`) e toda segunda às 6h (Brasília) | Suíte completa + relatório HTML. Na `with-bugs`, falhar é o esperado (E8)    |

A regressão agendada roda uma vez por semana para poupar o site público. O antigo `playwright.yml` (modelo gerado pelo `npm init playwright`) foi removido: ele rodava a suíte completa em todo push e PR.

## Decisões

| Decisão                                  | Motivo                                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------------------------- |
| `permissions: contents: read`            | Permissão mínima: os workflows só leem o código                                           |
| `concurrency` cancela só execuções de PR | Um push novo no PR substitui a execução antiga; na `main`, cada merge roda até o fim      |
| Só o chromium instalado                  | É o único projeto do `playwright.config.ts`; instalar todos os navegadores só gasta tempo |
| `cache: npm` no `setup-node`             | Acelera o `npm ci`                                                                        |
| Credenciais nos GitHub Secrets           | `USER_EMAIL` e `USER_PASSWORD` nunca ficam no repositório; o GitHub os mascara no log     |
| Relatório como artefato (14 dias)        | Evidência de cada execução, com trace, screenshot e vídeo das falhas                      |
| Actions na major atual (v7)              | A v4 roda em Node 20, que o GitHub está descontinuando                                    |

## Regra da main (complementa a E1)

- Exigir PR antes do merge (E1)
- Exigir que a checagem **smoke** passe (novo)
- Exigir que a branch esteja atualizada com a `main` (novo)
- Não permitir bypass, nem para administradores (novo: sem isso, o dono do repositório faz merge com o check vermelho)
- Bloquear force push e exigir histórico linear (E1)

## Pontos de atenção

- O repositório é público: qualquer usuário logado no GitHub pode baixar os artefatos. O trace e o vídeo podem mostrar o e-mail e a senha digitados, por isso o CI usa só a conta de teste própria, nunca uma conta pessoal.
- O GitHub desativa workflows agendados depois de 60 dias sem atividade no repositório.
- Sem os secrets, o teste de login válido aparece como _skipped_, e não como falha.

## Resultado

| Item                         | Resultado |
| ---------------------------- | --------- |
| Check `smoke` no PR          | ⏳        |
| PR com teste quebrado        | ⏳        |
| Regressão manual `normal`    | ⏳        |
| Regressão manual `with-bugs` | ⏳        |
| Pull Request                 | ⏳        |
