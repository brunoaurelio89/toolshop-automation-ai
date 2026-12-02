# Métricas de uso de IA

Registro de **quanto a IA acerta e onde ela erra** ao gerar casos de teste e código neste projeto. Cada PR que usa IA ganha uma linha na tabela de registro. Os números são copiados da seção **"Uso de IA"** do PR.

Estes dados alimentam a etapa **E9 – Métricas e resultados** e a seção de resultados do README.

## Como preencher

1. Ao abrir um PR que usou IA, preencha a seção "Uso de IA" do modelo de PR.
2. Logo depois do merge, copie os números para uma nova linha da tabela de registro.
3. Classifique cada erro da IA com um dos **códigos de erro** abaixo, para que os erros possam ser contados no fim do projeto.

**Definições:**

| Coluna      | O que contar                                          |
| ----------- | ----------------------------------------------------- |
| Gerados     | Casos de teste ou trechos de código entregues pela IA |
| Sem mudança | Usados exatamente como a IA gerou                     |
| Corrigidos  | Usados depois de alguma correção sua                  |
| Descartados | Não usados                                            |

A soma de **Sem mudança + Corrigidos + Descartados** deve ser igual a **Gerados**.

## Códigos de erro da IA

| Código | Erro                      | Exemplo                                                                 |
| ------ | ------------------------- | ----------------------------------------------------------------------- |
| SEL    | Seletor frágil            | CSS por classe ou posição na lista, em vez de `getByRole`/`getByTestId` |
| LIM    | Valor-limite esquecido    | Testou CVV com 3 dígitos, mas não com 2 e 5                             |
| PAR    | Partição esquecida        | Não testou nome com acento no titular do cartão                         |
| NEG    | Cenário negativo faltando | Só o caminho feliz do pagamento                                         |
| REG    | Regra inventada           | Assumiu uma regra de negócio que não existe na aplicação                |
| ASS    | Asserção fraca ou ausente | Teste sem `expect`, ou que valida só que a página abriu                 |
| ESP    | Espera fixa               | Uso de `waitForTimeout`                                                 |
| ARQ    | Fora da arquitetura       | Seletor dentro do teste ou asserção dentro do Page Object               |
| API    | Código inválido           | Método ou opção que não existe no Playwright                            |
| OUT    | Outro                     | Descrever na coluna de erros                                            |

## Registro por PR

| Data       | PR                                    | Etapa | Ferramenta                             | Gerados | Sem mudança | Corrigidos | Descartados | Erros (códigos)                             | Observação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------- | ------------------------------------- | ----- | -------------------------------------- | ------- | ----------- | ---------- | ----------- | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-22 | #6 docs/general (casos CT-01 a CT-67) | E5    | Claude Code (skill `qa-test-designer`) | 67      | 55          | 12         | 0           | PAR × 9, OUT × 4, ASS × 3, LIM × 2, NEG × 1 | **Registro retroativo**, feito na revisão da E5 (passos 6 a 9, de 28/11 a 01/12). Corrigidos: CT-06, 12, 13, 19, 25, 29, 31, 42, 45, 46, 50 e 52 (comparação linha a linha com o arquivo do PR #6). Os 19 defeitos estão nos modelos de partição, valor-limite, decisão e transição (seção 5 do `e5-casos-de-teste.md`). As seções de análise estática, risco e pontos críticos foram geradas e removidas na revisão humana do próprio PR #6                                                                                                                                           |
| 2026-11-27 | #11 feat/e3-setup-playwright          | E3    | Claude Code                            | 8       | 5           | 3          | 0           | OUT, OUT, OUT                               | Sem mudança: LoginPage, AccountPage, fixture, `env.ts`, `playwright.config.ts`. Corrigidos: 2 testes (tag `@RN02` no login válido; negativo: o plano usava a conta real com senha errada (CT-04) até 26/11 às 20h51, corrigido para e-mail inexistente antes da branch; teste ligado ao CT-05) e regra de lint (`test.skip` só com condição). Nenhum erro SEL ou ARQ                                                                                                                                                                                                                   |
| 2026-11-28 | #13 fix/e3-docs-review                | E3    | Claude Code                            | 4       | 4           | 0          | 0           | —                                           | Revisão da E3 contra o Notion: 3 correções de docs (`arquitetura.md` e `e3-setup-playwright.md`) e remoção de 2 dependências não usadas. Uma das correções foi revista depois: a nova descrição do CT-04 ignorou o histórico de versões do plano no Notion (ver `e3-setup-playwright.md`)                                                                                                                                                                                                                                                                                              |
| 2026-11-28 | #16 ci/e4-github-actions              | E4    | Claude Code                            | 7       | 7           | 0          | 0           | —                                           | Gerados: `pr.yml`, `regressao.yml`, `docs/e4-ci-cd.md`, selo no README, guia de secrets, guia do ruleset e o skip do login válido no CI. A validação do plano do Notion pegou 4 lacunas antes do código (o `playwright.yml` duplicava execuções, faltavam as `permissions`, as actions eram v4 e faltava o "sem bypass"). O plano não previu o Cloudflare bloqueando o IP do CI: descoberto na 1ª execução e tratado com skip provisório. Validação do bloqueio no PR #17, fechado sem merge                                                                                           |
| 2026-11-28 | #20 docs/e5-casos-de-teste            | E5    | Claude Code                            | 6       | 6           | 0          | 0           | —                                           | Passos 1 a 6: revisão estática (26 RE), 12 user stories com critérios de aceite, spec v5 (17 RE respondidos, SC-01 a SC-08) e partições (CT-68 a CT-79). Merge sem edição humana. Erros da própria sessão corrigidos antes do commit: contagens escritas antes de contar e a afirmação de que não havia user stories oficiais                                                                                                                                                                                                                                                          |
| 2026-11-28 | #20 (passo 5, subagente)              | E5    | Claude Code (subagente isolado)        | 49      | 0           | 3          | 46          | OUT × 4, ASS, ARQ                           | User stories geradas só a partir das RN, para comparação (cenários Gherkin). 0 regras inventadas. 3 ideias aproveitadas (RE-26, titular com acento, endereço pré-preenchido). Saída bruta em `e5-ia-user-stories.md`                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-12-01 | #21 docs/e5-tecnicas-caixa-preta      | E5    | Claude Code                            | 5       | 5           | 0          | 0           | OUT × 2                                     | Passos 7 a 11: valor-limite (50 valores), tabelas de decisão (22 colunas), transição de estado (3 máquinas), caixa-branca e seção 5. Merge sem edição humana. Os 2 OUT são da própria sessão (100% em "todas as transições" contando só as testáveis; validade numa condição só na DT-3), corrigidos antes do merge depois da comparação do passo 11                                                                                                                                                                                                                                   |
| 2026-12-01 | #21 (passo 11, subagente)             | E5    | Claude Code (subagente isolado)        | 4       | 0           | 4          | 0           | PAR, OUT, NEG                               | Um modelo por técnica (partição, valor-limite, decisão, transição), para comparação. Cada um trouxe uma ideia adotada: CVV com letra, virada de ano, DT-3 com 6 colunas, cobertura estrita de 35%. Comparação não cega: o resumo da spec já tinha respostas dos passos 2 a 6. Saída bruta em `e5-ia-tecnicas.md`                                                                                                                                                                                                                                                                       |
| 2026-12-01 | #22 docs/e5-experiencia-e-entrega     | E5    | Claude Code                            | 6       | 6           | 0          | 0           | —                                           | Passos 12 a 17: ataques de falha (CT-101 a CT-109), checklist, cartas e sessão S-1 (achados D-01 e M-01), prioridade por risco, rastreabilidade (CT-110 a CT-123), métricas e README. **Números confirmados no merge** (squash `b1fb9d7`, 01/12): sem edição humana, igual à branch. Erros da própria sessão corrigidos antes do commit: checklist inserido no lugar errado; a 1ª execução da S-1 supôs o produto em estoque; trocas Gift → Card que pareciam reproduzir o bug, mas não provavam                                                                                       |
| 2026-12-01 | #24 ci/allure-report                  | Extra | Claude Code                            | 3       | 3           | 0          | 0           | —                                           | Allure 3 (reporter, `allurerc.mjs`, scripts, metadados de funcionalidade e severidade), publicação da regressão normal no Pages (job `publicar` com permissões só dele) e `docs/extra-allure.md`. Merge sem edição humana. A validação do plano do Notion pegou 8 ajustes antes do código. Erros da própria sessão corrigidos antes do commit: seguiu o README do Allure 3 e apontou o relatório para `awesome/` (a 3.33.0 gera na raiz); `process` sem importação no `allurerc.mjs`. Publicação verificada nas execuções 46768452338 (normal) e 46768653210 (with-bugs, sem publicar) |
| 2026-12-01 | #26 docs/e6-plano-de-testes           | E6    | Claude Code                            | 4       | 4           | 0          | 0           | ASS, OUT × 3                                | Plano de testes (10 seções, CTFL cap. 5). Merge sem edição humana. Erros da própria sessão, corrigidos antes do merge: o total esperado do carrinho vinha do preço mostrado no próprio carrinho (oráculo autorreferente, ASS: achado pela revisão do subagente); riscos que já tinham acontecido tratados como riscos; "a E4 levou ~2h30" (a sessão cobria mais trabalho); "E2E" como nível e definições de pirâmide e de teste de confirmação                                                                                                                                         |
| 2026-12-01 | #26 (passo 5, subagente)              | E6    | Claude Code (subagente isolado)        | 26      | 0           | 21         | 5           | —                                           | Revisão das seções de riscos e abordagem: 26 sugestões, 21 aproveitadas com adaptação (riscos R12 a R20, problemas P-1 a P-4, oráculo do R2, oráculo da E8, conceitos do CTFL) e 5 descartadas (critérios que já existiam nas seções que ele não viu, fundir R7 com R15 e 3 que ele mesmo descartou). Nenhum fato inventado                                                                                                                                                                                                                                                            |
| 2026-12-01 | #28 docs/e1-remove-auto-delete        | E1    | Claude Code                            | 1       | 1           | 0          | 0           | —                                           | Removida do `e1-repositorio.md` a linha "Branch do PR depois do merge: apagada automaticamente": o repositório tem `delete_branch_on_merge: false`. Achado ao conferir as configurações do GitHub para o post da E1. Merge sem edição humana (squash `6862f10`, 01/12)                                                                                                                                                                                                                                                                                                                 |

## Resumo por etapa

Preencher ao concluir cada etapa. **Aproveitamento** = Sem mudança ÷ Gerados.

| Etapa                       | Ferramenta                                                    | Gerados | Sem mudança | Corrigidos | Descartados | Aproveitamento | Erro mais comum               |
| --------------------------- | ------------------------------------------------------------- | ------- | ----------- | ---------- | ----------- | -------------- | ----------------------------- |
| E3 – Setup e smoke de login | Claude Code                                                   | 12      | 9           | 3          | 0           | 75%            | OUT                           |
| E5 – Cenários               | Claude Code (sessão, skill `qa-test-designer` e 2 subagentes) | 137     | 72          | 19         | 46          | 53%            | OUT (11), seguido de PAR (10) |
| E7a – Login e catálogo      |                                                               |         |             |            |             |                |                               |
| E7b – Carrinho e checkout   |                                                               |         |             |            |             |                |                               |

## Bugs encontrados com ajuda da IA

Contar as issues com **"Como foi encontrado: Caso de teste sugerido por IA"**.

| Etapa         | Bugs encontrados no total | Sugeridos por IA | Issues |
| ------------- | ------------------------- | ---------------- | ------ |
| E8 – Execução |                           |                  |        |

## Conclusões

Preencher na E9:

- Aproveitamento geral da IA:
- Erros mais frequentes:
- Comparação entre ferramentas (IA gratuita x Claude Code):
- O que a revisão humana pegou que a IA não pegou:
