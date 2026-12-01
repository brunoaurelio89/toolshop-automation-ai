# E6 – Plano de testes

Plano de testes da automação do Toolshop, no modelo do CTFL 4.0 (capítulo 5). Ele parte do que as etapas anteriores entregaram: a exploração ([E0](e0-exploracao.md)), a arquitetura ([E2](arquitetura.md)), o CI ([E4](e4-ci-cd.md)), os 123 casos e as user stories ([E5](e5-casos-de-teste.md), [user stories](e5-user-stories.md)) e o [relatório Allure](extra-allure.md). Cada seção aplica um tópico do capítulo 5.

## 1. Contexto (5.1.1)

| Item                       | Valor                                                                                                                                                                                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Objeto de teste            | Loja Toolshop ([practicesoftwaretesting.com](https://practicesoftwaretesting.com)), build v2.5 de 26/11/2026 (rodapé do site)                                                                                                                                          |
| Base de teste              | Spec oficial v5 (comportamento pretendido) e RN01–RN29 da E0 (comportamento observado, oráculo da automação)                                                                                                                                                           |
| Objetivo                   | Automatizar os testes de maior risco, com foco em pagamento, e medir onde a IA acerta e erra ao gerar casos e código                                                                                                                                                   |
| Nível de teste             | **Sistema**, pela interface. Como os testes seguem os critérios de aceite das user stories, cobrem também parte do **aceite**. A API só prepara cenários                                                                                                               |
| Ferramentas                | Playwright + TypeScript, GitHub Actions, Allure 3, Claude Code com revisão humana                                                                                                                                                                                      |
| Equipe e ritmo             | Uma pessoa, com IA; 2h30 por semana planejadas (o histórico real está na seção 7)                                                                                                                                                                                      |
| Premissas                  | O site continua no ar com as mesmas regras; a conta de teste continua válida; a API do site continua acessível para preparar cenários                                                                                                                                  |
| Restrições                 | Site e código de terceiros (os defeitos não são corrigidos por nós); massa pública compartilhada; Cloudflare no CI; uma pessoa; só o Chromium                                                                                                                          |
| Stakeholders e comunicação | O autor decide; quem lê o portfólio acompanha pelo README, pelo [relatório Allure](https://brunoaurelio89.github.io/toolshop-automation-ai/) e pelos posts. Defeitos reais do site normal podem ser comunicados à Testsmith, mantenedora do Toolshop, pelo GitHub dela |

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

| Fora                                                                | Por quê                                                                                                       |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Registro, troca e recuperação de senha, contato, Rentals, paginação | Risco baixo (P3/P4); **backlog**, depois da E8. Os casos já existem (E5)                                      |
| Área administrativa, 2FA, chat, desconto por localização, idiomas   | Fora do foco de pagamento (decisão de 28/11, na E5)                                                           |
| Outros navegadores e mobile                                         | Só o Chromium, por tempo; o foco é a regra de negócio, não a compatibilidade                                  |
| Performance, acessibilidade, regressão visual, testes de API        | Fases extras (depois da E9), com o Toolshop em Docker                                                         |
| Teste de segurança completo                                         | Fora do escopo. Entram só verificações mínimas (CT-67, CT-103); achados de segurança viram defeito (ex.: P-2) |

## 3. Problemas e riscos (5.2)

Pelo CTFL, **risco** é um evento incerto. O que **já aconteceu** deixa de ser risco: vira problema a tratar ou defeito a relatar. Por isso esta seção separa as duas coisas. (No rascunho, R6, R8, R9 e R11 estavam como riscos, embora já tivessem acontecido; a revisão do passo 5 apontou a mistura.)

### 3.1 Problemas confirmados

| ID  | Problema                                                                              | Onde e quando foi visto                                                                                                                  | Tratamento                                                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-1 | Trocar a forma de pagamento libera o "Check payment" com campos vazios (D-01 / RE-10) | **Site normal** (não é bug plantado): E0, Gift Card → Credit Card, 3 de 3 em 24/11; sessão S-1 da E5, Bank Transfer → Credit Card, 01/12 | Defeito: registrar a issue **antes de automatizar o CT-52** (início da E7b). O CT-52 entra como falha esperada (`test.fail()` com o link da issue)                           |
| P-2 | O bloqueio de conta e o "Forgot password" revelam se o e-mail existe (RE-01)          | Código-fonte público (`UserService.php`) e spec (Forgot Password AC4); ainda não executado no site (CT-108)                              | Confirmar com o CT-108 e registrar. **Oráculo:** boa prática de segurança (mensagem igual para e-mail cadastrado ou não), mesmo contra a spec; a divergência fica registrada |
| P-3 | O Cloudflare bloqueia a área da conta no CI                                           | GitHub Actions, site normal, desde 28/11 (E4)                                                                                            | Contorno: login válido pulado no CI e coberto na execução local. **Risco residual aceito:** uma regressão no login não é detectada pelo CI                                   |
| P-4 | O produto da pré-condição PC-3 ficou sem estoque (M-01)                               | Site normal, 01/12 (sessão S-1)                                                                                                          | A PC-3 passou a escolher um produto em estoque na hora da execução                                                                                                           |

### 3.2 Riscos

**Nível = probabilidade × impacto**, de 1 a 3 cada: 1–2 baixo, 3–4 médio, 6–9 alto.

**Sobre "mitigar com teste":** como o código do Toolshop não é nosso, o teste **reduz a incerteza** sobre o risco, mas não o risco em si. A ação que de fato reduz o risco é relatar o defeito à mantenedora, o que se aproxima de **transferir**.

**Riscos de produto** (o software falhar):

| Risco | Descrição                                                                                          | Prob. | Impacto | Nível        | Por quê                                                                                         | Resposta                                                                                                                                                                                       |
| ----- | -------------------------------------------------------------------------------------------------- | ----- | ------- | ------------ | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R8    | O defeito do P-1 aparece em outros caminhos, ou o servidor aceita o pagamento com os campos vazios | 2     | 3       | **6 – Alto** | O P-1 já apareceu por 2 caminhos; o clique em Check payment com campos vazios nunca foi testado | Mitigar: variações do CT-52; testar o clique (E8, com conta descartável); transferir: issue do P-1                                                                                             |
| R1    | Cartão aceita dados inválidos                                                                      | 2     | 3       | **6 – Alto** | Agrupamento de defeitos: o P-1 mostra que a validação desse mesmo formulário falha              | Mitigar: DT-3 e valores-limite do cartão (CT-40 a CT-51, CT-70, CT-100) na E7b                                                                                                                 |
| R2    | Total do carrinho ou da fatura calculado errado                                                    | 2     | 3       | **6 – Alto** | Soma e quantidade corretas na S-1; o desconto de 15% nunca foi observado                        | Mitigar: DT-2 (CT-26 a CT-29, CT-91 a CT-94), CT-107 e faturas. **O preço esperado vem da API ou da página do produto**, nunca da própria linha do carrinho (senão o oráculo é autorreferente) |
| R3    | Checkout como convidado não conclui                                                                | 1     | 3       | 3 – Médio    | O fluxo de convidado chegou ao pagamento na S-1                                                 | Mitigar: CT-35 a CT-37. (Eles também são P1 por um motivo de projeto: no CI, o pagamento só roda pelo convidado)                                                                               |
| R12   | Clique duplo ou reenvio gera pedido ou cobrança em duplicidade                                     | 1     | 3       | 3 – Médio    | Sem evidência; erro comum em pagamentos                                                         | Mitigar: CT-64, CT-104                                                                                                                                                                         |
| R13   | Entrada maliciosa na busca ou no contato é executada ou refletida (XSS, injeção)                   | 1     | 3       | 3 – Médio    | Sem evidência; ataque clássico de entrada                                                       | Mitigar: CT-67 e CT-103, só com payloads inofensivos (ver R17)                                                                                                                                 |
| R4    | Sessão de login perdida no meio do checkout                                                        | 1     | 2       | 2 – Baixo    | Sem evidência                                                                                   | Aceitar, com um teste barato (CT-105)                                                                                                                                                          |
| R5    | Filtro ou busca retorna produtos errados                                                           | 2     | 1       | 2 – Baixo    | Busca correta na E0 (`plier`, `zzzzz`)                                                          | Aceitar, com testes baratos (CT-65 a CT-67, CT-86, CT-87, CT-110 a CT-112)                                                                                                                     |

**Riscos de projeto** (o trabalho de teste dar errado):

| Risco | Descrição                                                                                  | Prob. | Impacto | Nível        | Por quê                                                                | Resposta                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------ | ----- | ------- | ------------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R14   | Testes instáveis no site público, que falham sem defeito ou fazem ignorar uma falha real   | 3     | 2       | **6 – Alto** | Site compartilhado, com latência e dados de terceiros                  | Mitigar: retries só no CI; teste que **só passa no retry** vira investigação (métrica de instáveis no Allure); nenhum `waitForTimeout`                                                |
| R15   | Teste verde que não verifica nada (asserção fraca da IA ou oráculo tirado da própria tela) | 2     | 3       | **6 – Alto** | O ESLint não detecta oráculo fraco; a E5 achou 3 ASS nos casos da IA   | Mitigar: revisão de asserção em todo PR (código ASS); a execução na versão com bugs (E8) mostra se a suíte pega defeitos                                                              |
| R16   | O site muda de versão ou de tela, ou sai do ar, por decisão da mantenedora                 | 2     | 3       | **6 – Alto** | O build mudou depois da E0 (v2.5, 26/11)                               | Mitigar: anotar o build em cada regressão; **contingência:** Toolshop em Docker com versão fixa (isso muda o objeto de teste: registrar a versão usada)                               |
| R17   | Testes de segurança ou de carga no site público prejudicam outros usuários                 | 2     | 3       | **6 – Alto** | O CT-103 grava uma mensagem no site, e a carga do K6 atinge a todos    | Evitar: só payloads inofensivos (`alert(1)`); o CT-103 roda só no Docker; o K6 nunca roda no site público (já decidido)                                                               |
| R10   | A conta de teste é bloqueada ou tem a senha trocada e derruba o CI                         | 2     | 3       | **6 – Alto** | RN27 (bloqueio sem prazo) e "Forgot password" que troca a senha        | Mitigar: casos de bloqueio e senha só com conta descartável; só 1 teste usa a conta real (sem risco de paralelismo). **Contingência:** criar outra conta e atualizar `.env` e secrets |
| R11   | A massa pública muda de novo (estoque, preços) e quebra os testes                          | 3     | 2       | **6 – Alto** | Já aconteceu uma vez (P-4)                                             | Mitigar: produto escolhido em estoque na hora; esperado calculado a partir da API ou da página do produto (ver R2)                                                                    |
| R6    | Outros bloqueios ou lentidão do site no CI, além do Cloudflare (P-3)                       | 2     | 2       | 4 – Médio    | O P-3 mostra que o site trata o CI como suspeito                       | Mitigar: retries no CI, poucos workers; contingência: Docker                                                                                                                          |
| R7    | Código gerado por IA com seletores frágeis ou fora da arquitetura                          | 2     | 2       | 4 – Médio    | E3: nenhum erro SEL ou ARQ; E5: a IA pôs IDs técnicos no Gherkin (ARQ) | Mitigar: ESLint das regras 1 e 2 da E2 e revisão em todo PR                                                                                                                           |
| R19   | Base de teste ambígua: spec, comportamento observado e versão com bugs divergem            | 2     | 2       | 4 – Médio    | 8 divergências spec × site (SC-01 a SC-08)                             | Regra de oráculo: o **site normal** é o oráculo da automação; cada divergência fica registrada (SC-xx); em segurança, vale a boa prática (P-2)                                        |
| R20   | Escopo maior que a capacidade de uma pessoa (123 casos, 60 P1)                             | 2     | 2       | 4 – Médio    | A E5 gerou mais casos do que o planejado                               | Mitigar: cortar P4 e P3 primeiro (já em backlog); estimativa da seção 7 revista em 21/02                                                                                              |
| R18   | Credenciais vazam em trace, screenshot ou relatório publicado                              | 1     | 3       | 3 – Médio    | O trace grava o que é digitado; o relatório Allure é público           | Mitigar: no CI, o login válido é pulado (nenhuma senha digitada); relatórios locais não são publicados                                                                                |

**Monitoramento (controle de riscos):** os níveis são reavaliados no fim da E7a, da E7b e da E8, e sempre que um risco acontecer. Um risco que acontece vai para a tabela 3.1.

**Origem:** R1 a R7 vêm do rascunho de 22/11; R8 a R11, da E5; R12 a R20, da revisão da IA no passo 5 (seção 10).

## 4. Abordagem (5.1.5 a 5.1.7)

**Níveis e tipos:**

- **Nível de sistema**, pela interface, cobrindo parte do aceite. A camada de componente fica fora do alcance, porque o código do Toolshop não é nosso (CTFL 4.3, ver [E5](e5-casos-de-teste.md#caixa-branca-por-que-não-se-aplica-ctfl-43)).
- **Funcional:** as regras RN01–RN29 e os critérios de aceite das user stories. O clique duplo no pagamento (CT-64, CT-104) é funcional, vindo da suposição de erro.
- **Segurança mínima, já nesta fase:** entrada maliciosa na busca e no contato (CT-67, CT-103), com as restrições do R17. Performance e acessibilidade ficam nas fases extras.
- **Regressão:** o smoke roda em todo PR (`pr.yml`); a regressão completa roda toda segunda-feira e sob demanda nos dois ambientes (`regressao.yml`).
- **Confirmação:** pelo CTFL, é rodar de novo o teste que falhou depois da correção. Aqui quem corrige é a mantenedora, então a confirmação é a regressão que volta a passar quando o site muda.
- **Defeito conhecido:** o teste continua na suíte marcado como falha esperada, com `test.fail()` e o link da issue (risco tratado na seção 6 da [E2](arquitetura.md)). O CI não fica vermelho por causa dele, e, se o defeito for corrigido, o teste "passa inesperadamente" e avisa.

**Técnicas (da E5):** partição de equivalência, valor-limite de 2 e 3 valores, tabela de decisão e transição de estado; suposição de erro, checklist e exploratório. A cobertura de cada técnica está na seção 4 da [E5](e5-casos-de-teste.md#4-rastreabilidade-e-cobertura-passo-16).

**Ordem por risco (5.2):** os **60 casos P1** vão primeiro, dentro de cada fase. Na E7b, os riscos R8, R1 e R2 vêm antes do resto. A exceção é a **dependência**: o que é pré-condição de outros sobe (sessão salva e checkout como convidado).

**Dados de teste:** contas, convidado, pagamentos fictícios e produto escolhido na hora, com as regras da seção 6.

**Pirâmide de testes (5.1.6):** pelo CTFL, as camadas mais baixas têm testes menores, mais rápidos e mais isolados, e as mais altas têm testes maiores e mais lentos. Aqui a camada de **componente** está fora do alcance. A camada de **serviço** (API) está acessível: ela já prepara os cenários, mas os testes de API dedicados foram **adiados por escolha** para a fase extra, para manter o foco no fluxo de pagamento pela tela.

**Quadrantes (5.1.7):**

| Quadrante                                           | No projeto                                                                                                                                              |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1 – tecnologia, apoio ao time (unidade)            | Não se aplica: o código do Toolshop não é nosso                                                                                                         |
| Q2 – negócio, apoio ao time (funcional)             | **O núcleo do projeto:** testes funcionais e de user story, manuais ou automatizados (E5, E7a, E7b). Os testes de API também cabem aqui quando entrarem |
| Q3 – negócio, crítica ao produto (exploratório)     | A exploração da E0 e as sessões exploratórias da E5 (S-1 e as cartas C-2 e C-3)                                                                         |
| Q4 – tecnologia, crítica ao produto (não funcional) | Segurança mínima **agora** (CT-67, CT-103); performance com K6, acessibilidade e regressão visual nas fases extras                                      |

**Oráculo da E8 (versão com bugs):** a E8 dá certo quando a suíte **passa na versão normal** e **falha nos pontos certos** da versão com bugs. Cada falha da versão com bugs é classificada como: (a) defeito plantado detectado; (b) falso positivo do teste; ou (c) instabilidade. No fim da E8, as falhas são comparadas com a lista oficial de bugs plantados da Testsmith (`listOfBugs.md`, ainda não lida de propósito), para medir **quantos bugs plantados a suíte detecta**. Essa comparação avalia a eficácia da suíte; por isso não entra em nenhum quadrante.

**Automação e IA:** a IA gera Page Objects e testes a partir dos critérios de aceite da E5. Todo código entra por PR, com a seção "Uso de IA" preenchida (regra 7 da E2). O ESLint barra seletor em teste e asserção em Page Object (regras 1 e 2); a revisão humana cuida do que o lint não vê, como asserção fraca (R15).

## 5. Critérios de entrada e saída (5.1.3)

**Entrada** (para começar cada fase da automação):

| Critério                                                                                                | E7a | E7b | E8  | Situação em 01/12                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------- | --- | --- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Casos da fase revisados (E5)                                                                            | ✓   | ✓   | ✓   | ✅ 123 casos com prioridade e fase                                                                                                                                                |
| Conta de teste própria e secrets no CI                                                                  | ✓   | ✓   | ✓   | ✅ desde a E4                                                                                                                                                                     |
| CI verde na `main` e regra da `main` com o check `smoke`                                                | ✓   | ✓   | ✓   | ✅                                                                                                                                                                                |
| **Decisão sobre a sessão salva no CI** (P-3)                                                            | ✓   |     |     | ⏳ o `auth.setup.ts` faz login com a conta real, e o Cloudflare bloqueia esse login no CI. Opções: pular o setup no CI e rodar lá só os testes sem login; ou o Toolshop em Docker |
| Conta descartável criada para os casos de bloqueio e senha (R10)                                        | ✓   |     |     | ⏳                                                                                                                                                                                |
| Produto em estoque escolhido na hora e preço esperado vindo da API (R11, R2)                            |     | ✓   |     | ⏳ a implementar no cliente de API                                                                                                                                                |
| Issue do P-1 (pagamento liberado com campos vazios) registrada, para o CT-52 entrar como falha esperada |     | ✓   |     | ⏳                                                                                                                                                                                |
| Suíte da E7a e da E7b na `main`                                                                         |     |     | ✓   | ⏳                                                                                                                                                                                |

**Saída** (para considerar a fase pronta):

| Critério                                                                                                                                                    | E7a | E7b | E8                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- | ------------------------------------ |
| 100% dos casos **P1** da fase automatizados, ou cada exceção justificada no documento da fase                                                               | ✓   | ✓   |                                      |
| Regressão do ambiente normal sem falhas, ou cada falha explicada. O login válido pulado no CI (P-3) conta como explicado, desde que passe na execução local | ✓   | ✓   | ✓                                    |
| Nenhum `waitForTimeout` e o lint sem erros                                                                                                                  | ✓   | ✓   |                                      |
| Métricas de IA do PR registradas no `metricas-ia.md`                                                                                                        | ✓   | ✓   | ✓                                    |
| Defeitos da versão com bugs registrados como issues, com severidade e prioridade                                                                            |     |     | ✓                                    |
| Relatório Allure publicado                                                                                                                                  |     |     | ✅ atendido no Projeto Extra (01/12) |

## 6. Ambientes e dados de teste (5.1.1)

| Ambiente          | UI                                              | API                                                 | Uso                                                                                                                    |
| ----------------- | ----------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `normal` (padrão) | `https://practicesoftwaretesting.com`           | `https://api.practicesoftwaretesting.com`           | Desenvolvimento, PR e regressão; publica o Allure no Pages                                                             |
| `with-bugs`       | `https://with-bugs.practicesoftwaretesting.com` | `https://api-with-bugs.practicesoftwaretesting.com` | Regressão manual e E8; falhar é o esperado                                                                             |
| Local em Docker   | (a configurar)                                  | (a configurar)                                      | Contingência para P-3, R6, R11 e R16: sem Cloudflare, com massa e versão controladas; também é a base das fases extras |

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

- **E7a:** resolver a sessão salva no CI (P-3) e a conta descartável (R10).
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

**Defeitos já conhecidos.** O D-01 é registrado **antes da E7b** (ver P-1); os outros, na E8:

| Achado       | Descrição                                                                    | Severidade proposta | Prioridade proposta | Teste         |
| ------------ | ---------------------------------------------------------------------------- | ------------------- | ------------------- | ------------- |
| D-01 / RE-10 | Trocar a forma de pagamento libera o "Check payment" com campos vazios (P-1) | Alta                | Alta                | CT-52         |
| RE-01        | Bloqueio de conta e "Forgot password" revelam se o e-mail existe (P-2)       | Média               | Média               | CT-108        |
| RE-07        | Titular inválido no cartão é recusado sem nenhuma mensagem                   | Baixa               | Média               | CT-50, CT-70  |
| E4           | Versão com bugs: `/auth/login` aberto direto devolve 404                     | Alta (só with-bugs) | Baixa               | Login (CT-05) |

As divergências entre a spec e o site (SC-01 a SC-08) **não** viram defeito automaticamente: cada uma precisa de decisão sobre qual lado está certo.

## 10. Revisão da IA (passo 5)

O passo 5 do plano pede que uma IA revise os riscos e a abordagem. Isso foi feito em 01/12, com um **subagente isolado do Claude Code**: ele recebeu só o rascunho das seções 3 e 4, sem acesso ao repositório, e o pedido de revisão contra o plano de teste do CTFL 4.0.

**O que foi aceito** (já aplicado nas seções 1, 3 e 4):

| Sugestão da IA                                                                                                                                                                                       | Onde entrou                                          |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| Separar o que **já aconteceu** (problemas e defeitos) do que é **risco** (incerto)                                                                                                                   | Seção 3.1: P-1 a P-4                                 |
| Dizer em que ambiente cada evidência foi vista (o P-1 é do site **normal**)                                                                                                                          | Seção 3.1                                            |
| O preço esperado "lido na tela" deixa o oráculo autorreferente e anula o R2                                                                                                                          | R2 e R11: o preço vem da API ou da página do produto |
| Regra para teste de defeito conhecido, para o CI não ficar vermelho para sempre                                                                                                                      | Seção 4: `test.fail()` com o link da issue           |
| O R6 misturava "aceitar" com mitigação; faltava dizer o risco residual                                                                                                                               | P-3: o risco residual aceito ficou explícito         |
| R10 sem contingência                                                                                                                                                                                 | R10: criar outra conta e atualizar `.env` e secrets  |
| Riscos que faltavam: testes instáveis, teste que não verifica, site muda de versão, segurança e carga afetando terceiros, credenciais vazando, base ambígua, escopo × capacidade, clique duplo e XSS | R12 a R20                                            |
| "E2E" não é nível do CTFL                                                                                                                                                                            | Seção 1 e 4: nível de sistema, com parte do aceite   |
| A pirâmide não está truncada por falta de controle: a API é acessível                                                                                                                                | Seção 4: os testes de API foram adiados por escolha  |
| Definição errada de teste de confirmação                                                                                                                                                             | Seção 4                                              |
| Segurança é Q4, e já nesta fase; a comparação normal × com bugs não é Q3; Q2 não é sinônimo de "automatizado"                                                                                        | Seção 4: quadrantes e oráculo da E8                  |
| Faltava o oráculo da E8 e a reavaliação dos riscos                                                                                                                                                   | Seção 4 (oráculo da E8) e 3.2 (monitoramento)        |
| Premissas, restrições e stakeholders explícitos                                                                                                                                                      | Seção 1                                              |

**O que não se aplicou:**

| Sugestão da IA                                                   | Por quê                                                                                            |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| "Faltam critérios de entrada e saída, dados e cronograma"        | Já estavam nas seções 5 a 7; a IA viu só as seções 3 e 4, de propósito                             |
| Fundir o R7 com o risco de teste que não verifica                | Foram mantidos separados (R7 e R15): o primeiro quebra de forma visível, o segundo em silêncio     |
| Nível de componente, compatibilidade de navegadores, usabilidade | A própria IA descartou: o código não é nosso, só o Chromium é usado e não há quem peça usabilidade |

**Leitura:** a revisão foi útil. A IA achou o **oráculo autorreferente do R2**, um erro de raciocínio que a escrita do plano não tinha visto, e a mistura de riscos com problemas. Nenhuma regra ou fato sobre o site foi inventado.
