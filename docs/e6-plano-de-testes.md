# E6 – Plano de testes

Plano de testes da automação do Toolshop, no modelo do CTFL 4.0 (capítulo 5). Ele parte do que as etapas anteriores entregaram: a exploração ([E0](e0-exploracao.md)), a arquitetura ([E2](arquitetura.md)), o CI ([E4](e4-ci-cd.md)), os 123 casos e as user stories ([E5](e5-casos-de-teste.md), [user stories](e5-user-stories.md)) e o [relatório Allure](extra-allure.md). Cada seção aplica um tópico do capítulo 5.

## 1. Contexto (5.1.1)

| Item            | Valor                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Objeto de teste | Loja Toolshop ([practicesoftwaretesting.com](https://practicesoftwaretesting.com)), build v2.5 de 26/11/2026 (rodapé do site) |
| Base de teste   | Spec oficial v5 (comportamento pretendido) e RN01–RN29 da E0 (comportamento observado, oráculo da automação)                  |
| Objetivo        | Automatizar os testes E2E de maior risco, com foco em pagamento, e medir onde a IA acerta e erra ao gerar casos e código      |
| Nível de teste  | Sistema (E2E), pela interface; a API só prepara cenários                                                                      |
| Ferramentas     | Playwright + TypeScript, GitHub Actions, Allure 3, Claude Code com revisão humana                                             |
| Equipe e ritmo  | Uma pessoa, com IA; 2h30 por semana planejadas (o histórico real está na seção 7)                                             |

## 2. Escopo (5.1.1)

O escopo segue a prioridade por risco da E5 (passo 15, seção "Prioridade por risco e fases da automação").

| Dentro                                                       | Fase       | Histórias    |
| ------------------------------------------------------------ | ---------- | ------------ |
| Login, bloqueio de conta e sessão salva                      | E7a        | US-01        |
| Catálogo: busca, filtros e ordenação                         | E7a        | US-05        |
| Produto e favoritos                                          | E7a        | US-06        |
| Carrinho e total (incluindo o desconto de 15% da spec)       | E7b        | US-07        |
| Checkout: identificação (login e convidado) e endereço       | E7b        | US-08        |
| Pagamento: as 5 formas                                       | E7b        | US-09, US-10 |
| Faturas                                                      | Fim da E7b | US-11        |
| Execução nas versões normal e com bugs; registro de defeitos | E8         | —            |

| Fora                                                                | Por quê                                                                                           |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Registro, troca e recuperação de senha, contato, Rentals, paginação | Risco baixo (P3/P4); **backlog**, depois da E8. Os casos já existem (E5)                          |
| Área administrativa, 2FA, chat, desconto por localização, idiomas   | Fora do foco de pagamento (decisão de 28/11, na E5)                                               |
| Outros navegadores e mobile                                         | Só o Chromium, por tempo; o foco é a regra de negócio, não a compatibilidade                      |
| Performance, acessibilidade, regressão visual, testes de API        | Fases extras (depois da E9), com o Toolshop em Docker                                             |
| Teste de segurança                                                  | Fora do escopo. Achados de segurança que aparecerem nos testes funcionais viram defeito (ex.: R9) |

## 3. Riscos (5.2)

**Nível = probabilidade × impacto**, de 1 a 3 cada: 1–2 baixo, 3–4 médio, 6–9 alto. Risco de **produto** é o software falhar; risco de **projeto** é o trabalho de teste dar errado. O rascunho de 22/11 tinha R1 a R7 como exemplos; aqui cada risco tem a evidência das etapas.

| Risco | Descrição                                                          | Tipo    | Prob. | Impacto | Nível        | Evidência                                                                                               | Resposta                                                                                                |
| ----- | ------------------------------------------------------------------ | ------- | ----- | ------- | ------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| R8    | Pagamento liberado com campos vazios depois de trocar de forma     | Produto | 3     | 3       | **9 – Alto** | Observado por 2 caminhos: E0 (Gift Card → Credit Card) e sessão S-1 da E5 (Bank Transfer → Credit Card) | Mitigar com teste: CT-52 (P1) na E7b; issue na E8                                                       |
| R1    | Cartão aceita dados inválidos                                      | Produto | 2     | 3       | **6 – Alto** | Na S-1, os campos inválidos desabilitaram o botão; o clique no pagamento ainda não foi testado          | Mitigar: DT-3 e valores-limite do cartão (CT-40 a CT-51, CT-70, CT-100) na E7b                          |
| R2    | Total do carrinho ou da fatura calculado errado                    | Produto | 2     | 3       | **6 – Alto** | Soma e quantidade corretas na S-1; o desconto de 15% ainda não foi observado                            | Mitigar: DT-2 (CT-26 a CT-29, CT-91 a CT-94), CT-107 e faturas (CT-115, CT-116)                         |
| R9    | Bloqueio de conta e "Forgot password" revelam se o e-mail existe   | Produto | 3     | 2       | **6 – Alto** | Confirmado no código (`UserService.php`) e na spec (Forgot Password AC4)                                | Registrar como defeito (E8); CT-108                                                                     |
| R6    | Site público bloqueia ou atrasa o CI                               | Projeto | 3     | 2       | **6 – Alto** | **Aconteceu:** o Cloudflare bloqueia a área da conta para o IP do GitHub Actions (E4)                   | Aceitar por ora (login válido pulado no CI, coberto localmente); mitigar depois com Docker              |
| R10   | A conta de teste é bloqueada ou tem a senha trocada e derruba o CI | Projeto | 2     | 3       | **6 – Alto** | RN27 (bloqueio sem prazo) e "Forgot password" que troca a senha (código)                                | Mitigar: casos de bloqueio e senha só com conta descartável (CT-97 a CT-99, CT-117 a CT-121)            |
| R11   | A massa pública muda (estoque, preços) e quebra os testes          | Projeto | 3     | 2       | **6 – Alto** | **Aconteceu:** Combination Pliers ficou sem estoque (M-01, E5)                                          | Mitigar: escolher o produto em estoque na hora e calcular o esperado pelo preço da tela (regra 5 da E2) |
| R7    | Código gerado por IA com seletores frágeis ou fora da arquitetura  | Projeto | 2     | 2       | 4 – Médio    | E3: nenhum erro SEL ou ARQ; E5: a IA pôs IDs técnicos no Gherkin (ARQ)                                  | Mitigar: ESLint das regras 1 e 2 da E2 e revisão em todo PR                                             |
| R3    | Checkout como convidado não conclui                                | Produto | 1     | 3       | 3 – Médio    | O fluxo de convidado chegou ao pagamento na S-1                                                         | Mitigar: CT-35 a CT-37 em P1, por dependência (o pagamento no CI só roda pelo convidado)                |
| R4    | Sessão de login perdida no meio do checkout                        | Produto | 1     | 2       | 2 – Baixo    | Sem evidência                                                                                           | CT-105 (logout em outra aba)                                                                            |
| R5    | Filtro ou busca retorna produtos errados                           | Produto | 2     | 1       | 2 – Baixo    | Busca correta na E0 (`plier`, `zzzzz`)                                                                  | CT-65 a CT-67, CT-86, CT-87, CT-110 a CT-112                                                            |

**Mudanças em relação ao rascunho de 22/11:** R6 subiu de 4 para 6 (aconteceu); R7 caiu de 6 para 4 (nenhum seletor frágil até agora); R8 a R11 entraram com a E5.

## 4. Abordagem (5.1.5 a 5.1.7)

**Níveis e tipos:**

- **Nível de sistema (E2E):** é o nível de toda a suíte. O código do Toolshop não está sob nosso controle, então testes de componente não se aplicam (CTFL 4.3, ver [E5](e5-casos-de-teste.md#caixa-branca-por-que-não-se-aplica-ctfl-43)).
- **Funcional:** as regras RN01–RN29 e os critérios de aceite das user stories.
- **Não funcional mínimo:** clique duplo no pagamento (CT-64), entrada maliciosa na busca e no contato (CT-67, CT-103). Performance e acessibilidade ficam nas fases extras.
- **Confirmação e regressão:** o smoke roda em todo PR (`pr.yml`); a regressão completa roda toda segunda-feira e sob demanda nos dois ambientes (`regressao.yml`). Bug corrigido ganha teste de confirmação.

**Técnicas (da E5):** partição de equivalência, valor-limite de 2 e 3 valores, tabela de decisão e transição de estado; suposição de erro, checklist e exploratório. A cobertura de cada técnica está na seção 4 da [E5](e5-casos-de-teste.md#4-rastreabilidade-e-cobertura-passo-16).

**Ordem por risco (5.2):** os **60 casos P1** vão primeiro, dentro de cada fase. Na E7b, os riscos R8, R1 e R2 vêm antes do resto. A exceção é a **dependência**: o que é pré-condição de outros sobe (sessão salva e checkout como convidado).

**Pirâmide de testes (5.1.6):** pelo CTFL, as camadas mais baixas têm testes menores, mais rápidos e mais isolados, e as mais altas têm testes maiores e mais lentos. Aqui a pirâmide é **truncada**, porque só há a camada de cima (E2E) sob nosso controle. Para compensar:

- a **API prepara os cenários** (carrinho, pedido) e a tela é usada só onde o usuário interage (decisão da E2);
- os testes de API dedicados ficam para a fase extra.

**Quadrantes (5.1.7):**

| Quadrante                                           | No projeto                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------- |
| Q1 – tecnologia, apoio ao time (unidade)            | Não se aplica: o código do Toolshop não é nosso                     |
| Q2 – negócio, apoio ao time (funcional)             | **O núcleo do projeto:** os testes automatizados da E7a e da E7b    |
| Q3 – negócio, crítica ao produto (exploratório)     | E0, a sessão S-1 da E5 e a comparação normal × com bugs da E8       |
| Q4 – tecnologia, crítica ao produto (não funcional) | Fases extras: performance com K6, acessibilidade e regressão visual |

**Automação e IA:** a IA gera Page Objects e testes a partir dos critérios de aceite da E5. Todo código entra por PR, com a seção "Uso de IA" preenchida (regra 7 da E2). O ESLint barra seletor em teste e asserção em Page Object (regras 1 e 2).

## 5. Critérios de entrada e saída (5.1.3)

**Entrada** (para começar cada fase da automação):

| Critério                                                         | E7a | E7b | E8  | Situação em 01/12                                                                                                                                                                 |
| ---------------------------------------------------------------- | --- | --- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Casos da fase revisados (E5)                                     | ✓   | ✓   | ✓   | ✅ 123 casos com prioridade e fase                                                                                                                                                |
| Conta de teste própria e secrets no CI                           | ✓   | ✓   | ✓   | ✅ desde a E4                                                                                                                                                                     |
| CI verde na `main` e regra da `main` com o check `smoke`         | ✓   | ✓   | ✓   | ✅                                                                                                                                                                                |
| **Decisão sobre a sessão salva no CI** (R6)                      | ✓   |     |     | ⏳ o `auth.setup.ts` faz login com a conta real, e o Cloudflare bloqueia esse login no CI. Opções: pular o setup no CI e rodar lá só os testes sem login; ou o Toolshop em Docker |
| Conta descartável criada para os casos de bloqueio e senha (R10) | ✓   |     |     | ⏳                                                                                                                                                                                |
| Produto em estoque escolhido na hora da execução (R11)           |     | ✓   |     | ⏳ a implementar nos Page Objects ou no cliente de API                                                                                                                            |
| Suíte da E7a e da E7b na `main`                                  |     |     | ✓   | ⏳                                                                                                                                                                                |

**Saída** (para considerar a fase pronta):

| Critério                                                                                                                                                   | E7a | E7b | E8                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ------------------------------------ |
| 100% dos casos **P1** da fase automatizados, ou cada exceção justificada no documento da fase                                                              | ✓   | ✓   |                                      |
| Regressão do ambiente normal sem falhas, ou cada falha explicada. O login válido pulado no CI (R6) conta como explicado, desde que passe na execução local | ✓   | ✓   | ✓                                    |
| Nenhum `waitForTimeout` e o lint sem erros                                                                                                                 | ✓   | ✓   |                                      |
| Métricas de IA do PR registradas no `metricas-ia.md`                                                                                                       | ✓   | ✓   | ✓                                    |
| Defeitos da versão com bugs registrados como issues, com severidade e prioridade                                                                           |     |     | ✓                                    |
| Relatório Allure publicado                                                                                                                                 |     |     | ✅ atendido no Projeto Extra (01/12) |

## 6. Ambientes e dados de teste (5.1.1)

| Ambiente          | UI                                              | API                                                 | Uso                                                                                            |
| ----------------- | ----------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `normal` (padrão) | `https://practicesoftwaretesting.com`           | `https://api.practicesoftwaretesting.com`           | Desenvolvimento, PR e regressão; publica o Allure no Pages                                     |
| `with-bugs`       | `https://with-bugs.practicesoftwaretesting.com` | `https://api-with-bugs.practicesoftwaretesting.com` | Regressão manual e E8; falhar é o esperado                                                     |
| Local em Docker   | (a configurar)                                  | (a configurar)                                      | Mitigação de R6 e R11: sem Cloudflare e com massa controlada; também é a base das fases extras |

**Diferença entre local e CI:** localmente, o login com a conta própria funciona. No CI, o Cloudflare bloqueia a área da conta (E4), e o teste de login válido é pulado.

**Dados de teste:**

| Dado              | Onde fica                               | Regra                                                                           |
| ----------------- | --------------------------------------- | ------------------------------------------------------------------------------- |
| Conta própria     | `.env` (local) e GitHub Secrets (CI)    | Nunca nos casos de bloqueio, de troca de senha nem no "Forgot password" (R10)   |
| Conta descartável | Criada para o teste                     | Só para os casos `@conta-descartavel` (RN27, senha)                             |
| Convidado         | `<nome>@example.com`                    | Domínio reservado; nunca um e-mail real                                         |
| Pagamento         | `src/data/` (partições e limites da E5) | Só valores fictícios (`1111-1111-1111-1111`, `Test Bank`). Nunca um cartão real |
| Produto           | Escolhido em estoque na hora (R11)      | O esperado é calculado pelo preço lido na tela, não por valor fixo              |

A massa do site é pública: outras pessoas criam e alteram dados. Os testes não dependem de nomes de marca, contagens absolutas nem da conta demo (regra 5 da E2).

## 7. Estimativa de três pontos (5.1.4)

**E = (otimista + 4 × mais provável + pessimista) ÷ 6** e **desvio padrão = (pessimista − otimista) ÷ 6**.

**Base histórica** (registro de horas do Notion, estimado pelos commits):

- **E0 a E4:** cerca de 11 h no total.
- **E3:** planejada em 2h20. A sessão real (E2 + E3) levou cerca de 1 h.
- **E4:** planejada em 2h05. A sessão de 28/11 à noite levou cerca de 2h25, mas cobriu a E4, ajustes de docs e os passos 1 a 6 da E5. O bloqueio do Cloudflare, que não estava previsto, entrou nesse tempo.
- **Padrão:** a IA acelera o código, mas o **ambiente** (Cloudflare, massa pública) é o que estoura as estimativas. O pessimista de cada fase cobre esse risco.

| Fase                      | Otimista | Mais provável | Pessimista | Estimativa (E) | Desvio | Semanas (2h30) | Planejado no cronograma   |
| ------------------------- | -------- | ------------- | ---------- | -------------- | ------ | -------------- | ------------------------- |
| E7a – Login e catálogo    | 2h       | 4h            | 8h         | **4,3 h**      | 1,0 h  | ~2             | 2 semanas (22/02 a 07/03) |
| E7b – Carrinho e checkout | 4h       | 8h            | 14h        | **8,3 h**      | 1,7 h  | ~3,5           | 4 semanas (05/04 a 02/05) |
| E8 – Execução             | 2h       | 4h            | 7h         | **4,2 h**      | 0,8 h  | ~2             | 4 semanas (03/05 a 30/05) |
| **Total**                 |          |               |            | **16,8 h**     |        | ~7             | 10 semanas                |

**O que cada pessimista cobre:**

- **E7a:** resolver a sessão salva no CI (R6) e a conta descartável.
- **E7b:** cliente de API, as 5 formas de pagamento guiadas por dados e a massa que muda (R11).
- **E8:** investigar falhas da versão com bugs e registrar as issues.

As estimativas cabem no cronograma, com folga na E8. A tarefa "Revisar cronograma com a estimativa de três pontos" (21/02) usa esta tabela.

## 8. Métricas e relatório (5.3)

| Tipo      | Métrica                                                                     | Fonte                        | Quando                     |
| --------- | --------------------------------------------------------------------------- | ---------------------------- | -------------------------- |
| Progresso | Casos automatizados ÷ casos da fase, por prioridade (P1 primeiro)           | `e5-casos-de-teste.md` e PRs | A cada PR                  |
| Cobertura | Histórias e regras (RN) com pelo menos um teste automatizado                | Matriz US → RN → CT (E5)     | Fim de cada fase           |
| Execução  | Taxa de aprovação, tempo da suíte e testes instáveis (passaram só no retry) | Allure (Pages) e artefatos   | A cada regressão (semanal) |
| Defeitos  | Quantidade por severidade e por funcionalidade, versão com bugs             | Issues do GitHub             | E8                         |
| IA        | Gerados, aproveitamento (sem mudança ÷ gerados) e erros por código          | `metricas-ia.md`             | A cada PR; resumo por fase |

**Referência de aproveitamento da IA:** E3 = 75%; E5 = 53% (o erro mais comum foi OUT).

**Relatórios:** o Allure da regressão normal fica no [GitHub Pages](https://brunoaurelio89.github.io/toolshop-automation-ai/), e o HTML do Playwright fica como artefato de cada execução. O fechamento de cada fase vai no documento da fase, no README (roteiro) e no Notion.

## 9. Gestão de defeitos (5.5)

Modelo de [bug report da E1](../.github/ISSUE_TEMPLATE/bug_report.yml). Ele separa **severidade** (impacto no sistema: crítica, alta, média, baixa) de **prioridade** (urgência da correção: alta, média, baixa) e registra o ambiente, a funcionalidade, a frequência, como o defeito foi encontrado (inclusive "caso de teste sugerido por IA") e o teste automatizado relacionado.

**Fluxo da issue:** Aberta → Confirmada (reproduzida) → Teste automatizado criado → Fechada. Como o código do Toolshop não é nosso, "fechada" significa **registrada e coberta por teste**, não corrigida.

**Defeitos já conhecidos**, a registrar como issues na E8:

| Achado       | Descrição                                                                   | Severidade proposta | Prioridade proposta | Teste         |
| ------------ | --------------------------------------------------------------------------- | ------------------- | ------------------- | ------------- |
| D-01 / RE-10 | Trocar a forma de pagamento libera o "Check payment" com campos vazios (R8) | Alta                | Alta                | CT-52         |
| RE-01        | Bloqueio de conta e "Forgot password" revelam se o e-mail existe (R9)       | Média               | Média               | CT-108        |
| RE-07        | Titular inválido no cartão é recusado sem nenhuma mensagem                  | Baixa               | Média               | CT-50, CT-70  |
| E4           | Versão com bugs: `/auth/login` aberto direto devolve 404                    | Alta (só with-bugs) | Baixa               | Login (CT-05) |

As divergências entre a spec e o site (SC-01 a SC-08) **não** viram defeito automaticamente: cada uma precisa de decisão sobre qual lado está certo.
