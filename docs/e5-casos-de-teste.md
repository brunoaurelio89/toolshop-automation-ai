# E5 – Casos de teste

Modo: **Completo**. O domínio é financeiro (pagamento), tem faixas numéricas, combinações de condições e um wizard com estados.

## 1. Resumo da base de teste

- **Base de teste:** duas fontes, revisadas uma contra a outra:
  - **Spec oficial:** as [user stories da v5](https://github.com/testsmith-io/practice-software-testing/blob/3cb414a/docs/user-stories/v5.md) no repositório da Testsmith (commit `3cb414a`, 10/02/2026). Descrevem o comportamento **pretendido**. Foram encontradas em 28/11, durante a E5; os casos de 22/11 (CT-01 a CT-67) foram escritos sem elas.
  - **Comportamento observado:** seção 2 de [`e0-exploracao.md`](e0-exploracao.md) (RN01–RN29), no site em 22 e 24/11/2026.
- **Oráculo da automação:** o comportamento do site normal (RN). Quando a spec e o site divergem, a diferença vira um achado **SC-xx** (abaixo) e o caso segue o site, com a divergência anotada.
- **Ator:** visitante anônimo, cliente logado ou convidado (guest).
- **Áreas:** Login (RN01–02), Registro (RN03–06), Contato (RN07–08), Produto (RN09–11), Carrinho (RN12–13), Checkout (RN14–16), Pagamento (RN17–25), Catálogo (RN26).
- **"A confirmar":** marca resultados esperados que o E0 não observou. Eles viram regra ou bug depois da primeira execução.

### Pré-condições comuns

| ID   | Pré-condição                                                                                                                                                                                                                                                                                                                                                         |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PC-1 | Navegador sem sessão (anônimo), na página indicada.                                                                                                                                                                                                                                                                                                                  |
| PC-2 | Usuário de teste **próprio** cadastrado e logado. Não usar a conta demo compartilhada para pedidos.                                                                                                                                                                                                                                                                  |
| PC-3 | PC-2 + carrinho com 1 un. de um produto **em estoque** + checkout avançado até o passo 4 (Payment) com endereço válido (ex.: Netherlands, 1234AB, 1, Teststraat, Amsterdam, NH). Os casos usam "Combination Pliers" ($14.15) como exemplo, mas ele ficou sem estoque em 01/12 (M-01): a automação escolhe o produto na hora e calcula o esperado pelo preço da tela. |

### Revisão estática da base de teste (CTFL cap. 3)

Antes de revisar os casos, as RN01–RN29 de [`e0-exploracao.md`](e0-exploracao.md) foram revisadas como uma especificação. A revisão procurou os defeitos típicos de requisito do CTFL: **ambiguidade, omissão, contradição, imprecisão e inconsistência**. Cada achado vira uma pergunta "a confirmar" ou uma ação. As respostas entram nos passos seguintes da E5 ou na sessão exploratória.

| ID    | RN               | Tipo           | Achado                                                                                                                                                     | Pergunta ou ação                                                                               | Impacto nos casos                                                         |
| ----- | ---------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| RE-01 | RN02, RN27       | Contradição    | A RN02 não revela se o e-mail existe ("Invalid email or password"), mas a mensagem de bloqueio da RN27 só aparece para conta cadastrada, e isso a revela.  | Depois de 3 tentativas com e-mail inexistente, aparece "Account locked"?                       | Novo caso da RN27; risco de enumeração de contas                          |
| RE-02 | RN27             | Ambiguidade    | "Bloqueada depois de 3 senhas erradas": não diz se o bloqueio aparece na 3ª tentativa ou só na 4ª.                                                         | Em qual tentativa aparece "Account locked"?                                                    | Limites 2/3/4 da máquina de estados                                       |
| RE-03 | RN27             | Omissão        | Não diz se um login correto zera o contador de falhas.                                                                                                     | Errar 2, acertar, errar 1: a conta bloqueia?                                                   | Transições E1/E2 → logado                                                 |
| RE-04 | RN21             | Contradição    | A mensagem diz "must be in the future", mas o mês atual é aceito (confirmado em 24/11). A regra real é "não anterior ao mês atual".                        | Ação: registrar a mensagem como imprecisa; não é falha funcional.                              | CT-45 deixa de ser "a confirmar": esperado = aceito                       |
| RE-05 | RN21             | Omissão        | Não há limite superior da validade nem o fuso usado para definir o "mês atual".                                                                            | Existe ano máximo (ex.: 2099)?                                                                 | Partição e limite superior da validade                                    |
| RE-06 | RN20             | Ambiguidade    | "Formato 9999-9999-9999-9999" não diz se o hífen é obrigatório nem se o número passa por dígito verificador (Luhn).                                        | Aceita 16 dígitos sem hífen? Aceita número que falha no Luhn?                                  | CT-42 e nova partição do número                                           |
| RE-07 | RN28             | Omissão        | Titular inválido bloqueia o pagamento sem nenhuma mensagem: o usuário não sabe o que corrigir.                                                             | Intencional ou bug de usabilidade?                                                             | CT-50 vira negativo; candidato a issue na E8                              |
| RE-08 | RN28             | Ambiguidade    | "Letras sem acento" rejeita nomes reais (José, Müller) e não diz nada sobre hífen e apóstrofo (Ana-Maria, O'Neil).                                         | Quais caracteres são aceitos além de A–Z e espaço?                                             | Partições do titular                                                      |
| RE-09 | RN17, RN23, RN28 | Imprecisão     | A RN17 só cobre "nenhuma forma escolhida". Não existe regra geral de que o `finish` desabilita com campo inválido em cada forma: ela é inferida por forma. | O `finish` desabilita com qualquer campo inválido, em todas as formas?                         | Coluna R3 da tabela de decisão                                            |
| RE-10 | RN17             | Inconsistência | Trocar Gift Card → Credit Card deixa o `finish` habilitado com os campos vazios (3 de 3 execuções na E0). A regra e o comportamento divergem.              | Ação: registrar como issue (pendente desde a E0).                                              | CT-52 com o resultado esperado da RN17                                    |
| RE-11 | RN06             | Omissão        | Os "caracteres inválidos" da senha não estão definidos; também não há tamanho máximo nem regra de composição.                                              | Quais caracteres são inválidos? Existe tamanho máximo?                                         | P-06 e CT-12 continuam sem dado                                           |
| RE-12 | RN03, RN04       | Omissão        | A data de nascimento só tem formato: não há idade mínima, idade máxima nem regra para data futura. Telefone e CEP não têm formato.                         | Aceita data futura? Existe idade mínima?                                                       | Limites da data de nascimento                                             |
| RE-13 | RN03             | Omissão        | O resultado do cadastro bem-sucedido não está descrito, e a mensagem de e-mail duplicado é desconhecida.                                                   | Para onde o cadastro redireciona? Qual a mensagem de duplicidade?                              | Oráculos de CT-06, CT-11 e CT-13                                          |
| RE-14 | RN05, RN15       | Ambiguidade    | "Formato válido" de e-mail não está definido, e os campos do convidado não têm regra observada.                                                            | Aceita "a@b"? O convidado valida o e-mail como o registro?                                     | CT-09, CT-36 e CT-37                                                      |
| RE-15 | RN07, RN08       | Ambiguidade    | Não diz se espaços contam nos 50 caracteres. O anexo (tipo, tamanho) e a mensagem de sucesso não têm regra.                                                | Espaços contam? Quais os limites do anexo?                                                     | CT-14 e CT-17; anexo sem caso                                             |
| RE-16 | RN09, RN29       | Inconsistência | No carrinho, 0 volta para 1 (RN29); na página do produto, digitar 0 não foi observado. As duas telas podem se comportar diferente.                         | No produto, 0 bloqueia ou volta para 1?                                                        | CT-19                                                                     |
| RE-17 | RN12             | Ambiguidade    | Não diz se o badge do carrinho mostra a soma das quantidades ou o número de itens distintos.                                                               | Com 2 produtos (qtd 3 + 1), o badge mostra 4 ou 2?                                             | CT-20 e CT-26                                                             |
| RE-18 | RN13             | Omissão        | O total não tem regra para desconto, imposto, frete ou arredondamento, mas a fatura da API tem `discounted_price` e `discount_percentage`.                 | Existe desconto no checkout? Em que condição?                                                  | Tabela de decisão do total; risco R2 da E6                                |
| RE-19 | RN14, RN25       | Inconsistência | A RN14 fala em 4 passos, mas a RN25 cita uma "confirmação do pedido" depois do pagamento, sem regra nem estado definido.                                   | O que aparece depois de "Payment was successful"? A fatura é criada?                           | Estado S5 e CT-31                                                         |
| RE-20 | RN14             | Omissão        | Não diz se é possível voltar a um passo anterior nem o que acontece ao abrir `/checkout` com o carrinho vazio.                                             | Existe navegação para trás? O que mostra o checkout vazio?                                     | Transições inválidas do checkout                                          |
| RE-21 | RN16             | Imprecisão     | "Pré-preenchido parcialmente" não diz quais campos vêm do perfil.                                                                                          | Quais campos vêm do perfil?                                                                    | CT-34                                                                     |
| RE-22 | RN18             | Omissão        | O nome e o número da conta não têm formato definido.                                                                                                       | O número da conta aceita letras?                                                               | Partições do Bank Transfer                                                |
| RE-23 | RN26             | Imprecisão     | A busca só tem regra para "sem resultado": não diz se é parcial, se diferencia maiúsculas nem se há tamanho mínimo.                                        | "PLIER" encontra os mesmos 4 produtos que "plier"?                                             | CT-65 e CT-66                                                             |
| RE-24 | Base             | Omissão        | Funções mapeadas na E0 sem nenhuma RN: ordenação, filtros, paginação, fatura (My invoices), troca e recuperação de senha e Rentals.                        | **Decidido em 28/11: entram no escopo.** As regras serão descobertas na exploração (passo 14). | US-03, US-05, US-11 e US-12 em [`e5-user-stories.md`](e5-user-stories.md) |
| RE-25 | Base             | Omissão        | As mensagens foram observadas em inglês, mas o site tem 7 idiomas.                                                                                         | Ação: fixar o idioma EN como pré-condição comum.                                               | Todos os oráculos de mensagem                                             |
| RE-26 | RN29             | Omissão        | Quando a quantidade 0 ou negativa volta para 1 no carrinho, a regra não diz se aparece alguma mensagem. Achado trazido pela IA no passo 5.                 | Aparece aviso ao voltar para 1?                                                                | CT-25                                                                     |

**Resumo:** 25 achados na revisão, mais o RE-26, trazido pela IA no passo 5. Dos 25 da revisão, são 11 omissões, 6 ambiguidades, 3 imprecisões, 3 inconsistências e 2 contradições. Dois já têm ação definida sem depender do site: RE-04 (mês atual aceito) e RE-25 (idioma EN). O RE-10 depende só de registrar a issue. No RE-24, a decisão de 28/11 foi incluir no escopo todas as funções sem RN.

### Spec oficial v5 x comportamento observado

No passo 6, a busca pelas regras da senha no [código-fonte público](https://github.com/testsmith-io/practice-software-testing) encontrou as user stories oficiais da v5. Elas foram usadas de três formas: responder os RE, comparar com o site e servir de base para as histórias em [`e5-user-stories.md`](e5-user-stories.md).

A lista de bugs plantados da versão com bugs (`sprint5-with-bugs/testSessions/listOfBugs.md`) **não foi lida**, para não contaminar a comparação da E8.

#### RE respondidos pela spec

Fonte: spec v5 e, quando indicado, o código do sprint5 (`UserService.php`, `password.validators.ts`, `register.component.ts`).

| RE    | Resposta                                                                                                                                                                                                                    | Efeito nos casos                                                      |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| RE-01 | **Confirmado no código:** o bloqueio só é verificado quando o e-mail existe; e-mail inexistente nunca bloqueia. A mensagem de bloqueio revela a conta. O "Forgot password" também dá erro para e-mail não cadastrado (AC4). | Contradição mantida: risco de enumeração de contas, candidato a issue |
| RE-02 | O bloqueio aparece na **4ª** tentativa: a 3ª senha errada ainda mostra "Invalid email or password"; a conta já tem 3 falhas e a próxima tentativa recebe "Account locked…" (spec AC4; HTTP 423).                            | Limites da máquina de estados: 3 falhas → bloqueada, mensagem na 4ª   |
| RE-03 | Um login correto **zera** o contador de falhas (código: `resetLoginAttempts`).                                                                                                                                              | Transições E1/E2 → logado voltam para E0                              |
| RE-11 | A spec troca a regra: senha com **8+ caracteres, maiúscula, minúscula, número e símbolo**, com indicador de força. Ver SC-01.                                                                                               | P-06, B-06 e CT-10 a CT-12 dependem do SC-01                          |
| RE-12 | Telefone só com dígitos; CEP numérico; data no formato ISO. Idade mínima e data futura não são definidas.                                                                                                                   | Novas partições de telefone e CEP; a data segue em aberto             |
| RE-13 | Cadastro concluído **leva à página de login** (e envia e-mail). E-mail duplicado: "Email is already in use."                                                                                                                | Oráculos de CT-06, CT-11 e CT-13 fechados                             |
| RE-14 | E-mail no formato RFC, com até 256 caracteres (no código: até 64 antes do `@`).                                                                                                                                             | Limites do e-mail                                                     |
| RE-15 | Anexo opcional, só `.txt` e **0 KB**: "File should have a txt extension." e "File should be empty.". O assunto é uma lista com 6 opções. Espaços na mensagem: não respondido.                                               | Novos casos de anexo; CT-15 trata o assunto como lista                |
| RE-16 | A quantidade digitada é limitada (nunca abaixo de 1). O máximo da spec diverge do site: ver SC-02.                                                                                                                          | CT-19: 0 volta para 1                                                 |
| RE-18 | Há dois descontos: **15%** no subtotal quando o carrinho tem item de aluguel e item comum; e desconto por **localização** (5% a 25%, por cidade) em produtos marcados. Aparecem no carrinho e na fatura.                    | Nova tabela de decisão do total (passo 8)                             |
| RE-19 | Pedido concluído: confirmação com o **número da fatura**, carrinho esvaziado e e-mail.                                                                                                                                      | Estado S5 e CT-31 ganham oráculo                                      |
| RE-20 | Carrinho vazio: "Your shopping cart is empty". Voltar a um passo anterior: não respondido.                                                                                                                                  | Nova transição: checkout com carrinho vazio                           |
| RE-21 | A spec diz que **todos** os campos do endereço vêm da conta; a E0 viu preenchimento parcial. Ver SC-07.                                                                                                                     | CT-34                                                                 |
| RE-22 | Nome da conta: letras, dígitos, espaço, ponto, apóstrofo e hífen. Número da conta: só dígitos.                                                                                                                              | Novas partições do Bank Transfer                                      |
| RE-23 | Busca com **3 a 40 caracteres**; a busca limpa os filtros ativos.                                                                                                                                                           | Limites 2/3 e 40/41 da busca                                          |
| RE-24 | A spec cobre todas as funções do escopo: troca e recuperação de senha, filtros, ordenação, faturas e Rentals (aluguel de 1 a 10 horas).                                                                                     | US-03, US-05, US-11 e US-12 deixam de ser só hipóteses                |
| RE-26 | Alterar a quantidade no carrinho mostra "Product quantity updated." Se aparece também quando volta para 1: a confirmar.                                                                                                     | CT-25                                                                 |

Continuam abertos: RE-05, RE-06, RE-07, RE-08, RE-09, RE-17 e RE-25.

#### Divergências entre a spec e o site (SC)

| ID    | Ponto                           | Spec v5                                               | Site                                                                                                             | Verificado em | Caso segue                    |
| ----- | ------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------- | ----------------------------- |
| SC-01 | Senha no registro               | 8+ caracteres, maiúscula, minúscula, número e símbolo | A tela lista os mesmos 4 requisitos, mas a E0 viu o erro "Password must be minimal 6 characters long." ao enviar | 28/11 e 22/11 | A confirmar no passo 14       |
| SC-02 | Quantidade na página do produto | Limitada entre 1 e 999.999.999                        | `min=1 max=99`; 1000 vira 99, com "You can order at most 99 of this product."                                    | 28/11         | Site (RN09)                   |
| SC-03 | Validade do cartão              | "Must be a future date"                               | O mês atual é aceito                                                                                             | 24/11         | Site (RN21, RE-04)            |
| SC-04 | Vale-presente                   | Número e código só "alfanuméricos", sem tamanho       | Número com exatamente 16 e código com exatamente 4                                                               | 22/11         | Site (RN24)                   |
| SC-05 | Ordenação                       | 4 opções (nome e preço)                               | 6 opções: também CO₂ Rating (A - E) e (E - A)                                                                    | 28/11         | Site                          |
| SC-06 | Idiomas                         | 6 (DE, EN, ES, FR, NL, TR)                            | 7: também EL                                                                                                     | 28/11         | Site; testes fixam EN (RE-25) |
| SC-07 | Endereço de cobrança            | 5 campos, sem número da casa; todos pré-preenchidos   | 6 campos (com número); a E0 viu preenchimento parcial                                                            | 22/11         | Site (RN16)                   |
| SC-08 | Trocar a forma de pagamento     | O formulário é reiniciado (AC8)                       | Gift Card → Credit Card deixa o `finish` habilitado com os campos vazios                                         | 24/11         | Spec: é o bug do RE-10        |

**Riscos para os dados de teste** (do código e da spec):

- O "Forgot password" troca a senha da conta para um valor fixo e a envia por e-mail. **Nunca** usar com a conta do `.env` nem a dos secrets: o login do CI quebra.
- A troca de senha desloga a conta depois de 5 segundos. Também só com conta descartável.

## 2. Técnicas e itens de cobertura

| Técnica                                      | Por que foi usada                                                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Partição de equivalência (EP)                | Campos obrigatórios, formatos e listas de opções: login, registro, contato, métodos de pagamento, parcelas.          |
| Análise de valor-limite (BVA), 2 e 3 valores | Tamanhos e faixas: senha, mensagem, quantidade, CVV, vale-presente, validade, busca, endereço, aluguel.              |
| Tabela de decisão                            | Combinações que mudam o resultado: forma × campos válidos (pagamento), itens × aluguel (desconto), campos do cartão. |
| Transição de estado                          | O wizard do checkout, o bloqueio de conta e o favoritar dependem do estado anterior.                                 |
| Suposição de erro                            | Complemento obrigatório. Cobre os pontos a confirmar do E0 e entradas atípicas.                                      |
| Caixa-branca (instrução e decisão)           | **Não se aplica** nesta suíte; ver a justificativa abaixo da transição de estado.                                    |

### Partição de equivalência (P)

Revisada no passo 6 com o CTFL 4.2.1: todos os valores de uma partição são tratados do mesmo jeito, cada valor pertence a **uma só** partição, e cada partição inválida muda **uma** condição por vez. Os tamanhos (mínimos e máximos) ficam no valor-limite (passo 7).

Separador: `·` divide partições diferentes na mesma célula.

| ID    | Elemento                           | Partições válidas                                                              | Partições inválidas                                                                             | Fonte        |
| ----- | ---------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | ------------ |
| P-01  | Login: campos                      | e-mail e senha preenchidos                                                     | e-mail vazio · senha vazia                                                                      | RN01         |
| P-02  | Login: credencial                  | cadastrada e correta                                                           | e-mail não cadastrado · senha errada (só com conta descartável: RN27)                           | RN02         |
| P-03  | Registro: campos obrigatórios      | todos preenchidos                                                              | cada um dos 12 vazio (uma partição por campo)                                                   | RN03         |
| P-04  | Registro: data de nascimento       | YYYY-MM-DD                                                                     | outro formato (DD/MM/YYYY)                                                                      | RN04         |
| P-05  | Registro: e-mail                   | formato válido, ainda não cadastrado                                           | sem `@` ou sem domínio · já cadastrado ("Email is already in use.")                             | RN05, spec   |
| P-06a | Registro: senha, regra da spec     | 8+ caracteres com maiúscula, minúscula, número e símbolo                       | sem maiúscula · sem minúscula · sem número · sem símbolo (uma falta por vez, com 8+ caracteres) | spec (SC-01) |
| P-06b | Registro: senha, regra vista na E0 | 6+ caracteres permitidos                                                       | caractere inválido (conjunto não documentado: RE-11)                                            | RN06 (SC-01) |
| P-07  | Contato: campos                    | todos preenchidos                                                              | cada um dos 5 vazio                                                                             | RN07         |
| P-08  | Produto: estoque                   | em estoque                                                                     | sem estoque                                                                                     | RN10         |
| P-09  | Checkout: passo 2                  | login · convidado com dados válidos                                            | nenhum dos dois · convidado com e-mail inválido · convidado com campo vazio                     | RN15         |
| P-10  | Billing: campos                    | todos preenchidos                                                              | cada um dos 6 vazio                                                                             | RN16         |
| P-11  | Forma de pagamento                 | Bank Transfer · Cash on Delivery · Credit Card · Buy Now Pay Later · Gift Card | nenhuma                                                                                         | RN17         |
| P-12  | Bank Transfer: nome do banco       | letras e espaços                                                               | com dígito · com símbolo                                                                        | RN18         |
| P-13  | Cartão: número                     | XXXX-XXXX-XXXX-XXXX                                                            | formato errado (`1`) · 16 dígitos sem hífen (a confirmar: RE-06)                                | RN20         |
| P-14  | Cartão: validade                   | MM/YYYY a partir do mês atual                                                  | outro formato (`1`) · mês passado                                                               | RN21         |
| P-15  | Buy Now Pay Later: parcelas        | 3 · 6 · 9 · 12                                                                 | nenhuma                                                                                         | RN23         |
| P-16  | Busca                              | 3 a 40 caracteres com resultado · 3 a 40 caracteres sem resultado              | menos de 3 · mais de 40 (comportamento: `@spec-v5`)                                             | RN26, spec   |
| P-17  | Cartão: titular                    | letras sem acento e espaços                                                    | com dígito (`Jo1`) · com acento (`João Silva`) · com hífen ou apóstrofo (a confirmar: RE-08)    | RN28         |
| P-18  | Bank Transfer: nome da conta       | letras, dígitos, espaço, ponto, apóstrofo e hífen                              | outro símbolo (ex.: `@`)                                                                        | spec         |
| P-19  | Bank Transfer: número da conta     | só dígitos                                                                     | com letra                                                                                       | spec         |
| P-20  | Registro: telefone                 | só dígitos                                                                     | com letra · com símbolo (`+`, `-`)                                                              | spec         |
| P-21  | Contato: anexo                     | sem anexo · `.txt` com 0 KB                                                    | outra extensão · `.txt` com conteúdo                                                            | spec         |
| P-22  | Produto: favoritar                 | cliente logado, produto fora dos favoritos                                     | visitante · produto já nos favoritos                                                            | RN11, spec   |
| P-23  | Gift Card: número e código         | só letras e dígitos                                                            | com símbolo                                                                                     | RN24         |
| P-24  | Cartão: CVV                        | só dígitos                                                                     | com letra ou símbolo (passo 11)                                                                 | RN22         |

**O que mudou na revisão** (a P-01 a P-16 vieram do PR #6, gerado por IA):

| Partição | Problema                                                                                              | Correção                                             | Código |
| -------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------ |
| P-11     | As 5 formas de pagamento estavam numa só partição válida, mas cada forma tem campos e regras próprias | 5 partições válidas                                  | PAR    |
| P-16     | "Termo sem resultado" estava como inválida, mas a entrada é aceita: só a saída muda                   | Duas válidas; inválidas são os tamanhos fora de 3–40 | PAR    |
| P-09     | "Guest com dado inválido" juntava e-mail inválido e campo vazio                                       | Duas partições inválidas                             | PAR    |
| P-13     | O número sem hífen só existia como caso de risco (CT-42)                                              | Nova partição inválida, a confirmar                  | PAR    |
| P-12     | Faltava o nome do banco com símbolo                                                                   | Nova partição inválida                               | PAR    |
| P-05     | Faltava o e-mail já cadastrado                                                                        | Nova partição inválida, com a mensagem da spec       | PAR    |
| P-06     | Conjunto de caracteres inválidos "não documentado"                                                    | Dividida em P-06a (spec) e P-06b (E0) até o SC-01    | PAR    |

As P-17 a P-23 são novas: vieram das RN27–RN29 (adicionadas à E0 depois do PR #6), da spec v5 e da comparação com a IA no passo 5 (titular com acento).

### Valor-limite (B), 2 e 3 valores

Revisado no passo 7 com o CTFL 4.2.2. Só vale para partições **ordenadas** (números, tamanhos, datas). Os itens de cobertura são os valores:

- **2 valores:** o limite e o vizinho da partição ao lado.
- **3 valores:** o limite e os dois vizinhos.

Cobertura = valores testados ÷ valores identificados.

Os 3 valores são aplicados nos limites de risco alto (pagamento, quantidade e total) e nos que o plano da E5 pediu (senha e mensagem). Nos demais, 2 valores.

| ID    | Regra                                          | Fonte        | 2 valores                                             | 3 valores (o que acrescenta)                 |
| ----- | ---------------------------------------------- | ------------ | ----------------------------------------------------- | -------------------------------------------- |
| B-06a | Senha: mínimo 6 (visto na E0)                  | RN06 (SC-01) | 5 ✗ · 6 ✓                                             | + 7 ✓                                        |
| B-06b | Senha: mínimo 8 (spec)                         | spec (SC-01) | 7 ✗ · 8 ✓                                             | + 9 ✓                                        |
| B-08  | Mensagem: mínimo 50                            | RN08         | 49 ✗ · 50 ✓                                           | + 51 ✓                                       |
| B-09  | Quantidade no produto: 1 a 99                  | RN09 (SC-02) | 0 → 1 · 1 ✓ · 99 ✓ · 100 → 99                         | + 2 ✓ · 98 ✓                                 |
| B-29  | Quantidade no carrinho: 1 a 99                 | RN29         | 0 → 1 · 1 ✓ · 99 ✓ · 100 → 99                         | + 2 ✓ · 98 ✓                                 |
| B-21  | Validade: a partir do mês atual                | RN21 (SC-03) | mês anterior ✗ · mês atual ✓                          | + mês seguinte ✓                             |
| B-22  | CVV: 3 a 4 dígitos                             | RN22         | 2 ✗ · 3 ✓ · 4 ✓ · 5 ✗                                 | nada: os vizinhos de 3 e 4 já estão na lista |
| B-24a | Vale-presente: número com 16                   | RN24         | 15 ✗ · 16 ✓ · 17 ✗                                    | nada: partição de um valor só                |
| B-24b | Vale-presente: código com 4                    | RN24         | 3 ✗ · 4 ✓ · 5 ✗                                       | nada: partição de um valor só                |
| B-16  | Busca: 3 a 40 caracteres                       | spec         | 2 ✗ · 3 ✓ · 40 ✓ · 41 ✗                               | — (risco baixo)                              |
| B-14  | E-mail do registro: até 256 caracteres         | spec         | 256 ✓ · 257 ✗                                         | — (risco baixo)                              |
| B-30  | Endereço: rua 70, cidade 40, estado 40, CEP 10 | spec (SC-07) | no limite ✓ · limite + 1 ✗, em cada campo (8 valores) | — (risco baixo)                              |
| B-31  | Aluguel: 1 a 10 horas                          | spec         | 1 ✓ · 10 ✓ (0 e 11 inviáveis: o slider não chega)     | —                                            |

**Cobertura:** 42 valores de 2 valores e mais 8 dos 3 valores, num total de **50 valores**. Todos têm caso depois do passo 7 (CT-80 a CT-90 e os casos antigos). Os valores marcados `@spec-v5` nos casos ainda precisam ser observados no site.

**Onde os 3 valores acrescentam e onde não acrescentam** (gancho do post de 12/01):

- **Acrescentam 8 casos:** na senha, na mensagem e na validade (1 cada); na quantidade do produto e do carrinho (2 cada, um perto de cada ponta).
- **Não acrescentam nada:** no CVV e no vale-presente. Com uma faixa de 2 valores (3 e 4) ou de 1 valor (16 e 4), os vizinhos de um limite são os próprios limites ou já estão na lista dos 2 valores.

**Um valor que decide o SC-01:** a senha com **7 caracteres** que atende a composição (CT-80) separa as duas regras. Pela E0 (mínimo 6) ela é aceita; pela spec (mínimo 8) é recusada.

**O que mudou na revisão** (a B-06 a B-24 vieram do PR #6, gerado por IA):

| Item | Problema                                                                                             | Correção                           | Código |
| ---- | ---------------------------------------------------------------------------------------------------- | ---------------------------------- | ------ |
| B-21 | "Mês atual (a confirmar)" sem resultado esperado, embora a E0 tenha confirmado em 24/11 que é aceito | Resultado esperado: aceito (CT-45) | ASS    |
| B-09 | "0 ✗ / 100 ✗" como rejeição; o site não rejeita, ele ajusta (100 vira 99) e o 0 volta para 1         | Resultado esperado: valor ajustado | ASS    |
| —    | A quantidade no carrinho (RN29) não tinha limites                                                    | B-29 com 2 e 3 valores             | LIM    |
| —    | Só 2 valores em todos os limites, embora o plano previsse 3 valores nos de risco alto                | 3 valores em 7 limites             | LIM    |

As B-14, B-16, B-30 e B-31 são novas: vieram da spec v5, no passo 6.

### Tabelas de decisão

Revisadas no passo 8 com o CTFL 4.2.3. Condições e ações são as linhas; **cada coluna (regra) é um caso de teste**. As tabelas partem da forma **completa** (todas as combinações). Uma coluna só é colapsada (`–`, "tanto faz") ou removida (inviável) quando a justificativa está escrita abaixo da tabela.

#### DT-1 – Liberação do pagamento por forma (RN17 a RN25)

C1 tem valores múltiplos (tabela de entrada estendida): a forma de pagamento escolhida.

| Condição / Ação               | R1      | R2               | R3            | R4                                | R5          | R6          | R7                | R8                | R9        | R10                  |
| ----------------------------- | ------- | ---------------- | ------------- | --------------------------------- | ----------- | ----------- | ----------------- | ----------------- | --------- | -------------------- |
| C1 Forma de pagamento         | nenhuma | Cash on Delivery | Bank Transfer | Bank Transfer                     | Credit Card | Credit Card | Buy Now Pay Later | Buy Now Pay Later | Gift Card | Gift Card            |
| C2 Campos da forma válidos    | –       | –                | S             | N                                 | S           | N           | S                 | N                 | S         | N                    |
| A1 "Check payment" habilitado | N       | S                | S             | N                                 | S           | N           | S                 | N                 | S         | N                    |
| A2 "Payment was successful"   | N       | S                | S             | N                                 | S           | N           | S                 | N                 | S         | N                    |
| Casos                         | CT-39   | CT-56            | CT-53         | CT-54, CT-55, CT-69, CT-72, CT-73 | CT-40       | ver DT-3    | CT-57             | CT-58             | CT-59     | CT-60 a CT-63, CT-79 |

- **R1 colapsada:** sem forma escolhida, não há campos para avaliar. As 2 combinações de C2 viram uma coluna.
- **R2 colapsada:** Cash on Delivery não tem campos (RN19). As 2 combinações de C2 viram uma coluna.
- Forma completa: 6 × 2 = 12 colunas; 2 colapsadas, **10 colunas para testar**.
- **A1 com campo inválido** ("N" em R4, R6, R8, R10) é o que a RN17 implica para cada forma, mas a regra geral ainda está em aberto (RE-09). A troca de forma de pagamento com campos vazios (RE-10 / SC-08) é uma sequência de eventos e fica na transição de estado (passo 9).

#### DT-2 – Total do carrinho (RN13, RN29 e spec "Combination Discount")

| Condição / Ação                         | R1    | R2           | R3    | R4    | R5             | R6             |
| --------------------------------------- | ----- | ------------ | ----- | ----- | -------------- | -------------- |
| C1 Produtos distintos                   | 1     | 1            | 2+    | 2+    | 2+             | 2+             |
| C2 Algum item com quantidade > 1        | N     | S            | N     | S     | N              | S              |
| C3 Tem item de aluguel **e** item comum | N     | N            | N     | N     | S              | S              |
| A1 Linha = quantidade × preço unitário  | S     | S            | S     | S     | S              | S              |
| A2 Subtotal = soma das linhas           | S     | S            | S     | S     | S              | S              |
| A3 Desconto de 15% no subtotal          | N     | N            | N     | N     | S (`@spec-v5`) | S (`@spec-v5`) |
| Casos                                   | CT-26 | CT-27, CT-29 | CT-28 | CT-91 | CT-92          | CT-93          |

- Forma completa: 2 × 2 × 2 = 8 colunas. **2 inviáveis:** C1 = 1 com C3 = S, porque ter aluguel **e** item comum exige pelo menos 2 produtos. **6 colunas para testar.**
- A remoção do aluguel ou do item comum (o desconto sai) é a mesma tabela depois de um evento: CT-94.
- O desconto por localização (spec "Geo-Location Discount") está **fora do escopo** da E5 (decisão de 28/11) e não entra como condição.

#### DT-3 – Campos do cartão de crédito (RN20, RN21, RN22 e RN28)

| Condição / Ação                   | R1    | R2                            | R3                                  | R4                                       | R5                           | R6                 |
| --------------------------------- | ----- | ----------------------------- | ----------------------------------- | ---------------------------------------- | ---------------------------- | ------------------ |
| C1 Número válido                  | S     | N                             | –                                   | –                                        | –                            | –                  |
| C2 Validade no formato MM/YYYY    | S     | –                             | N                                   | S                                        | –                            | –                  |
| C3 Validade a partir do mês atual | S     | –                             | –                                   | N                                        | –                            | –                  |
| C4 CVV válido                     | S     | –                             | –                                   | –                                        | N                            | –                  |
| C5 Titular válido                 | S     | –                             | –                                   | –                                        | –                            | N                  |
| A1 Mensagem do campo              | —     | "Invalid card number format." | "Invalid date format. Use MM/YYYY." | "Expiration date must be in the future." | "CVV must be 3 or 4 digits." | **nenhuma** (RN28) |
| A2 Pagamento concluído            | S     | N                             | N                                   | N                                        | N                            | N                  |
| Casos                             | CT-40 | CT-41, CT-42                  | CT-43                               | CT-44                                    | CT-47, CT-49, CT-51, CT-100  | CT-50, CT-70       |

- Forma completa: 2⁵ = 32 colunas. **Inviáveis:** com a validade fora do formato (C2 = N) não dá para comparar com o mês atual, então C3 não se aplica; as 16 colunas com C2 = N viram 8, e sobram 24 viáveis.
- A ação A2 só é "S" quando **todos** os campos são válidos: qualquer campo inválido já impede o pagamento. As colunas com algum "N" colapsam em **uma por condição falsa** (o `–` vale "tanto faz", já que o resultado não muda). **6 colunas para testar.**
- Até o passo 11, a validade era uma condição só (5 colunas). A versão da IA no passo 11 separou formato e vencimento, que têm mensagens diferentes; a separação foi adotada.
- O titular é o único campo inválido sem mensagem (RN28 e RE-07).

**O que mudou na revisão** (as tabelas da RN17 e da RN13 vieram do PR #6, gerado por IA):

| Tabela | Problema                                                                                                | Correção                                                      | Código |
| ------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------ |
| RN17   | As colunas R1 e R2 usavam `–` sem dizer por quê                                                         | Colapso justificado abaixo da DT-1                            | OUT    |
| RN17   | "S (com campos)" juntava 4 formas de pagamento diferentes em duas colunas                               | Entrada estendida: uma coluna válida e uma inválida por forma | PAR    |
| RN13   | Faltava a combinação "2+ produtos e quantidade > 1" (só existia como alteração no CT-29, com 1 produto) | Coluna R4 e CT-91                                             | OUT    |

A condição C3 da DT-2 (desconto de 15%) e a DT-3 são novas: vieram da spec v5 (passo 6) e da RN28.

### Transição de estado

Revisada no passo 9 com o CTFL 4.2.4. Cada máquina tem uma **tabela estado × evento**: cada célula diz para qual estado o sistema vai, ou "fica" quando o evento é recusado. As células marcadas `n/a` são eventos que a tela não oferece naquele estado (não há botão para disparar), então não são testáveis.

Critérios de cobertura declarados (os três do CTFL):

- **Todos os estados:** cada estado visitado por pelo menos um caso.
- **Transições válidas (0-switch):** cada transição válida exercitada por pelo menos um caso.
- **Todas as transições:** as válidas mais as inválidas **testáveis** (o evento existe na tela, mas deve ser recusado).

#### ST-1 – Checkout (RN14, RN15, RN16, RN25 e spec "Payment" AC9)

Estados: **S0** carrinho com itens · **S0v** carrinho vazio · **S1** identificação · **S2** endereço · **S3** pagamento · **S4** pagamento validado · **S5** pedido confirmado.

| Estado \ Evento | Avançar (proceed)                          | Identificar-se (login, convidado ou já logado)        | Endereço completo + avançar | Check payment com pagamento válido            | Confirmar o pedido                             |
| --------------- | ------------------------------------------ | ----------------------------------------------------- | --------------------------- | --------------------------------------------- | ---------------------------------------------- |
| S0              | → S1 (T-01)                                | n/a                                                   | n/a                         | n/a                                           | n/a                                            |
| S0v             | fica: "Your shopping cart is empty" (T-11) | n/a                                                   | n/a                         | n/a                                           | n/a                                            |
| S1              | fica: sem identificação (T-06)             | → S2 (T-02 login · T-02b convidado · T-02c já logado) | n/a                         | n/a                                           | n/a                                            |
| S2              | fica: endereço incompleto (T-07)           | n/a                                                   | → S3 (T-03)                 | n/a                                           | n/a                                            |
| S3              | n/a                                        | n/a                                                   | n/a                         | → S4 (T-04) · pagamento inválido: fica (T-08) | n/a                                            |
| S4              | n/a                                        | n/a                                                   | n/a                         | n/a                                           | → S5 (T-05): número da fatura e carrinho vazio |

Dentro do S3, a **troca de forma de pagamento** é um evento à parte: pela spec (AC8) o formulário recomeça vazio. Trocar Gift Card → Credit Card sem preencher deveria manter o `finish` desabilitado (T-12); hoje fica habilitado (RE-10 / SC-08).

| Transição | De → Para | Evento                                                     | Válida? | Casos                                    |
| --------- | --------- | ---------------------------------------------------------- | ------- | ---------------------------------------- |
| T-01      | S0 → S1   | Avançar com item no carrinho                               | ✓       | CT-30                                    |
| T-02      | S1 → S2   | Login válido e avançar                                     | ✓       | CT-30                                    |
| T-02b     | S1 → S2   | Convidado com dados válidos                                | ✓       | CT-35                                    |
| T-02c     | S1 → S2   | Já logado: "You are already signed in as [nome]" e avançar | ✓       | CT-95                                    |
| T-03      | S2 → S3   | Endereço completo e avançar                                | ✓       | CT-30, CT-34                             |
| T-04      | S3 → S4   | Check payment com pagamento válido                         | ✓       | CT-30, CT-40, CT-53, CT-56, CT-57, CT-59 |
| T-05      | S4 → S5   | Confirmar o pedido: número da fatura e carrinho vazio      | ✓       | CT-31                                    |
| T-06      | S1 → S1   | Avançar sem identificação                                  | ✗       | CT-32                                    |
| T-07      | S2 → S2   | Avançar com endereço incompleto                            | ✗       | CT-33                                    |
| T-08      | S3 → S3   | Check payment com pagamento inválido                       | ✗       | CT-51                                    |
| T-11      | S0v → S0v | Abrir o checkout com o carrinho vazio                      | ✗       | CT-96                                    |
| T-12      | S3 → S3   | Trocar de forma de pagamento sem preencher                 | ✗       | CT-52                                    |

**Cobertura:** todos os estados **7 de 7**; transições válidas **7 de 7**; transições testáveis **12 de 12**.

**Todas as transições, no sentido estrito do CTFL:** o denominador inclui também as células `n/a`. São 22 células em que a tela não oferece o evento, que só seriam tentadas por endereço direto ou por outra aba. A conta fica em 12 itens cobertos de 34 identificados, ou **35%**. A revisão dos passos 6 a 9 tinha declarado só os 100% das testáveis; a forma estrita veio da versão da IA no passo 11. Voltar a um passo anterior e abrir um passo pelo endereço direto ficam para a exploração (RE-20).

#### ST-2 – Bloqueio de conta (RN27, spec "User Login" AC4 e `UserService.php`)

Estados: **L0** sem falhas · **L1** 1 falha · **L2** 2 falhas · **LB** bloqueada (3 falhas) · **OK** logado.

| Estado \ Evento | Senha errada                                             | Senha certa                                           |
| --------------- | -------------------------------------------------------- | ----------------------------------------------------- |
| L0              | → L1: "Invalid email or password" (T-13)                 | → OK (T-17)                                           |
| L1              | → L2: "Invalid email or password" (T-14)                 | → OK; contador volta a 0 (T-18)                       |
| L2              | → LB: ainda "Invalid email or password" (T-15)           | → OK; contador volta a 0 (T-19)                       |
| LB              | fica: "Account locked, too many failed attempts…" (T-16) | fica: "Account locked…"; o bloqueio não expira (T-20) |

A 3ª senha errada já bloqueia a conta, mas a mensagem de bloqueio só aparece **na tentativa seguinte**: o código verifica o contador antes de autenticar (RE-02).

| Transição   | Casos        |
| ----------- | ------------ |
| T-13 a T-16 | CT-04, CT-97 |
| T-17        | CT-01        |
| T-18, T-19  | CT-98        |
| T-20        | CT-99        |

**Cobertura:** todos os estados **5 de 5**; transições **8 de 8** (aqui não há transição inválida testável: todo evento tem resposta definida). **Todos os casos da ST-2 exigem uma conta descartável**, nunca a do `.env` nem a dos secrets. A conta de administrador, que nunca bloqueia (spec AC5), fica fora: o admin do site público é compartilhado.

#### ST-3 – Favoritar (RN11 e spec "Product Detail" AC11 a AC13)

| Estado \ Evento                | Add to favourites                                                       |
| ------------------------------ | ----------------------------------------------------------------------- |
| Visitante                      | fica: "Unauthorized, can not add product to your favorite list." (T-09) |
| Cliente, produto fora da lista | → na lista: "Product added to your favorites list." (T-10)              |
| Cliente, produto já na lista   | fica: "Product already in your favorites list." (T-21)                  |

| Transição | Válida? | Casos |
| --------- | ------- | ----- |
| T-09      | ✗       | CT-23 |
| T-10      | ✓       | CT-24 |
| T-21      | ✗       | CT-78 |

**Cobertura:** estados **3 de 3**; transições **3 de 3**.

**O que mudou na revisão** (a lista T-01 a T-10 veio do PR #6, gerado por IA):

| Item | Problema                                                                                                  | Correção                                                     | Código |
| ---- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------ |
| ST-1 | Só a lista de transições: sem a tabela estado × evento, não dava para ver as células inválidas e as `n/a` | Tabela estado × evento                                       | OUT    |
| ST-1 | Sem critério de cobertura declarado ("100%" de quê?)                                                      | Três critérios do CTFL, com a contagem de cada um            | OUT    |
| T-02 | Juntava login e convidado numa transição só                                                               | T-02 (login), T-02b (convidado) e T-02c (já logado, da spec) | PAR    |
| T-05 | "Oráculo a confirmar" no pedido confirmado                                                                | Número da fatura e carrinho vazio (spec AC9)                 | ASS    |
| —    | Faltavam o carrinho vazio (T-11) e a troca de forma de pagamento (T-12)                                   | Duas transições inválidas novas                              | NEG    |

A ST-2 é nova (a RN27 entrou na E0 depois do PR #6). A ST-3 ganhou a T-21, da spec.

### Caixa-branca: por que não se aplica (CTFL 4.3)

As técnicas de caixa-branca do CTFL (**cobertura de instrução** e **cobertura de decisão**) medem quanto do **código** os testes executaram:

- cobertura de instrução = instruções executadas ÷ total de instruções;
- cobertura de decisão = resultados de decisão executados ÷ total de resultados.

Elas não entram nesta suíte por três motivos:

1. **Nível de teste:** a suíte é de sistema (E2E), e caixa-branca é típica dos níveis de componente e de integração de componentes, feita em geral por quem desenvolve (CTFL 4.3).
2. **Objeto de teste:** os testes rodam contra o site público do Toolshop, sem acesso ao servidor. Não há como instrumentar o código que está no ar para medir instruções ou decisões executadas.
3. **Base de teste:** os casos são derivados das regras (RN), da spec v5 e do comportamento observado, ou seja, de técnicas de caixa-preta. Ler o código-fonte público para responder perguntas (como no RE-02 e no RE-03, com o `UserService.php`) usa o código como **base de teste**, mas não mede cobertura de código.

**Quando poderia entrar:** o repositório da Testsmith tem `coverage-report.sh` e `docker-compose.coverage.yml`. Com o Toolshop rodando em Docker (já previsto no Projeto Extra de Performance), dá para medir a cobertura de código que a suíte E2E alcança. Isso fica como ideia para as fases extras, não como parte da E5.

### Suposição de erro: lista de ataques de falha (CTFL 4.4.1)

Feita no passo 12. A suposição de erro parte de uma **lista de erros, defeitos e falhas prováveis**. Ela vem de três fontes: como o sistema já falhou antes (E0 e RE), que erros são comuns em lojas online e falhas vistas em outras aplicações. Cada linha da lista vira um ataque e um caso.

Os 9 casos de risco do PR #6 foram revistos. Cinco ganharam técnica formal nas semanas 1 e 2: CT-13 e CT-42 (partição), CT-25 (valor-limite), CT-50 (partição, RN28) e CT-52 (transição, T-12). Os outros quatro continuam aqui, junto com os ataques novos.

| ID   | Tipo de ataque        | Erro provável                                                                  | Fonte da suspeita                                | Casos  |
| ---- | --------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------ | ------ |
| A-01 | Entrada: espaços      | Espaços contam para o mínimo da mensagem                                       | RE-15                                            | CT-17  |
| A-02 | Entrada: espaços      | E-mail com espaço no começo ou no fim recusado no login                        | Erro comum de `trim` em formulários              | CT-101 |
| A-03 | Entrada: tipo         | Quantidade com decimal (`1.5`) aceita ou gerando total quebrado                | O campo é numérico, mas a regra fala em inteiros | CT-102 |
| A-04 | Entrada: injeção      | Termo de busca com SQL ou `<script>` tratado como código                       | Ataque clássico de entrada                       | CT-67  |
| A-05 | Entrada: injeção      | `<script>` na mensagem de contato executado depois, na área de mensagens       | A spec tem a página "Messages" (respostas)       | CT-103 |
| A-06 | Estado: recarregar    | F5 no meio do checkout perde o carrinho ou deixa o wizard incoerente           | Wizard de vários passos                          | CT-38  |
| A-07 | Estado: navegador     | Botão "voltar" depois do pagamento validado permite pagar de novo              | Wizard sem controle de histórico                 | CT-104 |
| A-08 | Estado: sessão        | Sair da conta em outra aba no meio do checkout e continuar o pedido            | RE-20 (passos e endereço direto)                 | CT-105 |
| A-09 | Repetição             | Clique duplo em Check payment e na confirmação gera dois pedidos               | Falha comum de pagamento                         | CT-64  |
| A-10 | Repetição             | O mesmo produto adicionado duas vezes vira duas linhas em vez de somar         | RE-17 (badge) e RN13                             | CT-106 |
| A-11 | Cálculo               | Total grande com erro de arredondamento ou de formatação (separador de milhar) | RN13 e risco R2 da E6                            | CT-107 |
| A-12 | Segurança: enumeração | O bloqueio e o "Forgot password" revelam se o e-mail está cadastrado           | RE-01, confirmado no código                      | CT-108 |
| A-13 | Segurança: acesso     | Abrir a fatura de outro cliente pelo endereço direto                           | Spec "Invoices" AC3                              | CT-109 |

**Tipos cobertos:** entrada (5), estado (3), repetição (2), cálculo (1) e segurança (2). Pelo CTFL, a cobertura de técnicas baseadas na experiência **não é mensurável** como a das técnicas formais. A lista vale pela variedade de tipos de erro, e cresce com o que a exploração (passo 14) encontrar.

### Checklist de formulários (CTFL 4.4.3)

Feito no passo 13. Pelo CTFL, um checklist é uma lista de **alto nível**, baseada na experiência e no que costuma falhar. Ele dá mais cobertura e consistência entre os formulários, mas menos repetibilidade, porque cada execução pode variar os dados.

| ID   | Item do checklist                                                        |
| ---- | ------------------------------------------------------------------------ |
| K-01 | Campo obrigatório vazio mostra a mensagem do próprio campo               |
| K-02 | A mensagem de erro some quando o campo é corrigido                       |
| K-03 | O envio só acontece (ou o botão só habilita) com todos os campos válidos |
| K-04 | Os tamanhos mínimo e máximo são respeitados                              |
| K-05 | O formato é validado (e-mail, data, número, extensão de arquivo)         |
| K-06 | Espaços no começo e no fim são aparados                                  |
| K-07 | Acentos e caracteres especiais são tratados sem erro técnico             |
| K-08 | O que foi digitado não se perde depois de um erro                        |
| K-09 | Dá para preencher e enviar só com o teclado (Tab e Enter)                |
| K-10 | As mensagens estão no idioma escolhido (EN, RE-25) e sem texto técnico   |

**Formulários × itens:** caso que cobre, `explorar` (sem caso; verificar na sessão exploratória) ou `n/a` (não se aplica).

| Item | Login        | Registro                          | Contato             | Convidado    | Endereço                      | Pagamento                    |
| ---- | ------------ | --------------------------------- | ------------------- | ------------ | ----------------------------- | ---------------------------- |
| K-01 | CT-02, CT-03 | CT-07                             | CT-15               | CT-37        | CT-33                         | CT-55                        |
| K-02 | explorar     | explorar                          | explorar            | explorar     | explorar                      | explorar                     |
| K-03 | explorar     | explorar                          | explorar            | CT-35, CT-36 | CT-33, CT-34                  | CT-39, CT-51, CT-58          |
| K-04 | n/a          | CT-10, CT-11, CT-80, CT-81, CT-88 | CT-14, CT-16, CT-82 | n/a          | CT-89                         | CT-47 a CT-49, CT-60 a CT-63 |
| K-05 | explorar     | CT-08, CT-09, CT-74               | CT-76, CT-77        | CT-36        | explorar (CEP numérico, spec) | CT-41, CT-43                 |
| K-06 | CT-101       | explorar                          | CT-17               | explorar     | explorar                      | explorar                     |
| K-07 | explorar     | CT-12, CT-68                      | CT-103              | explorar     | explorar (ex.: "São Paulo")   | CT-50, CT-70, CT-100         |
| K-08 | explorar     | explorar                          | explorar            | explorar     | CT-38                         | CT-52                        |
| K-09 | explorar     | explorar                          | explorar            | explorar     | explorar                      | explorar                     |
| K-10 | CT-04, CT-05 | CT-08                             | CT-16               | explorar     | n/a (não há mensagens)        | CT-50 (titular sem mensagem) |

**Resultado:** 60 células, sendo **28 cobertas** por casos, **3 n/a** e **29 a explorar**. Os itens que ninguém cobre em nenhum formulário são o **K-02** (a mensagem some ao corrigir) e o **K-09** (teclado). Eles são os candidatos mais fortes para a sessão exploratória e para os testes automatizados da E7.

### Teste exploratório: cartas e sessão (CTFL 4.4.2)

Feito no passo 14. Teste exploratório baseado em sessão: cada sessão tem tempo fixo e segue uma **carta** (o termo de teste), com missão, área e ideias. O que se aprende numa sessão vira novos casos, perguntas ou defeitos.

| Carta | Missão                                                                                                           | Área                            | Tempo  | Ideias                                                                                      |
| ----- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------ | ------------------------------------------------------------------------------------------- |
| C-1   | Explorar a troca de forma de pagamento para descobrir se o botão libera pagamento com campos vazios ou inválidos | Passo 4 (Payment), as 5 formas  | 30 min | Trocar de forma várias vezes; campo inválido em cada forma; corrigir e ver a mensagem sumir |
| C-2   | Explorar o carrinho em duas abas para descobrir se quantidade e total ficam coerentes                            | `/checkout`, passo 1, duas abas | 30 min | Alterar em uma aba e avançar na outra; excluir item numa aba                                |
| C-3   | Explorar o checkout como convidado com dados no limite para descobrir validações que faltam                      | Passos 2 e 3 como convidado     | 30 min | E-mail com espaços e acento; endereço no limite (70/40/10); "São Paulo" na cidade           |

#### Sessão S-1 (carta C-1) – 01/12/2026

- **Quem executou:** a IA (Claude Code), com Playwright headless, a pedido e com aprovação do usuário. Não é uma sessão humana: o roteiro de sondas foi escrito antes, mas foi ajustado durante a execução quando o site surpreendeu (ver M-01).
- **Ambiente:** site normal, build **v2.5 de 26/11/2026** (rodapé). Convidado `explora.e5@example.com`, endereço de teste. **Nenhum clique em Check payment e nenhum pedido criado.**
- **Duração:** 3 rodadas de execução, a última com 54 s; cerca de 15 min de sessão no total, com os ajustes.

| Sonda                                    | Observado                                                                                                                                                  | Conclusão                                                                                            |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Massa: produto da PC-3                   | Combination Pliers com **"Out of stock"** e `add-to-cart` desabilitado                                                                                     | **M-01:** a massa pública mudou desde a E0 (22/11)                                                   |
| Mesmo produto adicionado 2 vezes (A-10)  | Uma linha com quantidade 2; badge 2                                                                                                                        | Soma na mesma linha (CT-106); badge = soma das quantidades (RE-17)                                   |
| Quantidade 0 no carrinho (RE-26)         | Volta para 1, com o toast "Product quantity updated."                                                                                                      | RN29 confirmada; o aviso existe (RE-26 respondido)                                                   |
| Sem forma escolhida (P1)                 | `finish` desabilitado                                                                                                                                      | RN17 confirmada                                                                                      |
| Campo inválido em cada forma (RE-09)     | Desabilitado em Bank Transfer (`Bank1`), Credit Card (CVV `12`), Buy Now Pay Later (sem parcela) e Gift Card (15 caracteres), com a mensagem de cada regra | RE-09 respondido: vale para todas as formas                                                          |
| Corrigir o CVV de `12` para `123` (K-02) | A mensagem some e o `finish` habilita                                                                                                                      | K-02 ok no pagamento                                                                                 |
| Titular `João Silva` (RN28)              | `finish` desabilitado, nenhuma mensagem                                                                                                                    | CT-70 confirmado                                                                                     |
| Validade 12/2026, mês atual (RN21)       | Sem erro; `finish` habilitado                                                                                                                              | RN21 confirmada de novo                                                                              |
| **Bank Transfer inválido → Credit Card** | Campos do cartão **vazios** e `finish` **habilitado**                                                                                                      | **D-01: bug RE-10 reproduzido por outro caminho** (CT-52 variação b)                                 |
| Gift Card → Credit Card, 3 vezes         | `finish` habilitado, mas os campos do cartão **mantinham** os valores digitados antes                                                                      | Não prova o bug (o cartão estava válido); mostra que o formulário **não recomeça** ao trocar (SC-08) |
| Botão do passo 2 como convidado          | `data-test="proceed-2-guest"` (não `proceed-2`)                                                                                                            | Seletor para o Page Object da E7                                                                     |

**Achados da sessão:**

- **D-01 (defeito):** com Bank Transfer inválido, trocar para Credit Card libera o pagamento com os campos do cartão vazios. É o mesmo defeito do RE-10, agora por um segundo caminho. Vai para issue na E8, junto com o RE-10.
- **M-01 (massa de teste):** o produto da PC-3 ficou sem estoque. Os valores com Combination Pliers ($14.15) nos casos são **exemplos**: a automação deve escolher um produto em estoque na hora e calcular o esperado pelo preço lido na tela (regra 5 da arquitetura). Na sessão, o produto usado foi Pliers ($12.01).
- **SC-08 confirmado:** pela spec, o formulário recomeça vazio ao trocar de forma; no site, os valores digitados são mantidos.

**Perguntas novas:** com os campos do cartão vazios e o `finish` habilitado, o clique em Check payment é aceito? (não clicado, para não criar pedido). Isso fica para a E8, com conta descartável.

As cartas C-2 e C-3 ficam para a próxima sessão, de preferência executada por uma pessoa.

### Prioridade por risco e fases da automação (CTFL 5.2)

Feito no passo 15. Pelo CTFL, **nível de risco = probabilidade × impacto**, e os testes de maior risco rodam primeiro, para achar os defeitos críticos o quanto antes. A exceção são as **dependências**: um caso que é pré-condição de outros sobe de prioridade.

**Regra de prioridade:** nível 6 a 9 → **P1**; 3 a 4 → **P2**; 2 → **P3**; 1 ou sem risco mapeado → **P4**.

**Riscos da E6 (rascunho de 22/11)** e **riscos novos que a E5 revelou** (propostos para a análise da E6):

| Risco   | Descrição                                                              | Tipo    | Prob. | Impacto | Nível        | Origem                                     |
| ------- | ---------------------------------------------------------------------- | ------- | ----- | ------- | ------------ | ------------------------------------------ |
| R1      | Cartão aceita dados inválidos                                          | Produto | 2     | 3       | 6 – Alto     | E6                                         |
| R2      | Total do carrinho ou da fatura calculado errado                        | Produto | 2     | 3       | 6 – Alto     | E6                                         |
| R3      | Checkout como convidado não conclui                                    | Produto | 1     | 3       | 3 – Médio    | E6                                         |
| R4      | Sessão de login perdida no meio do checkout                            | Produto | 1     | 2       | 2 – Baixo    | E6                                         |
| R5      | Filtro ou busca retorna produtos errados                               | Produto | 2     | 1       | 2 – Baixo    | E6                                         |
| **R8**  | **Pagamento liberado com campos vazios depois de trocar de forma**     | Produto | **3** | 3       | **9 – Alto** | E5: RE-10, D-01 (observado por 2 caminhos) |
| **R9**  | **Bloqueio de conta e "Forgot password" revelam se o e-mail existe**   | Produto | **3** | 2       | **6 – Alto** | E5: RE-01 (confirmado no código)           |
| **R10** | **A conta de teste é bloqueada ou tem a senha trocada e derruba o CI** | Projeto | 2     | 3       | **6 – Alto** | E5: RN27 e "Forgot password"               |
| **R11** | **A massa pública muda (estoque, preços) e quebra os testes**          | Projeto | **3** | 2       | **6 – Alto** | E5: M-01 (Combination Pliers sem estoque)  |

**Por área:**

| Área (histórias)                                               | Riscos             | Nível | Prioridade alvo                                                                                                                | Fase da automação                      |
| -------------------------------------------------------------- | ------------------ | ----- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| Pagamento (US-09, US-10)                                       | R1, R8             | 9     | P1                                                                                                                             | E7b                                    |
| Carrinho e total (US-07)                                       | R2, R11            | 6     | P1                                                                                                                             | E7b                                    |
| Checkout (US-08)                                               | R3, R4             | 3     | P2; **convidado em P1** por dependência: no CI, o login válido é pulado (Cloudflare), então o pagamento só roda pelo convidado | E7b                                    |
| Login e bloqueio (US-01)                                       | R4, R9, R10        | 6     | P1 (CT-01 também por dependência: pré-condição da sessão salva)                                                                | E7a                                    |
| Catálogo e busca (US-05)                                       | R5                 | 2     | P3                                                                                                                             | E7a                                    |
| Produto e favoritos (US-06)                                    | — (R11 no estoque) | 2     | P2/P3                                                                                                                          | E7a                                    |
| Faturas (US-11)                                                | R2                 | 6     | P1, mas depende de pedido concluído                                                                                            | E7b, no fim, ou backlog                |
| Registro, senha, contato, Rentals (US-02, US-03, US-04, US-12) | —                  | 1     | P3/P4                                                                                                                          | Backlog (depois da E8 ou fases extras) |

**Ajustes feitos nos casos** (prioridade abaixo do risco da área):

- **P2 → P1 (13 casos):** CT-25, CT-29, CT-93, CT-94, CT-102, CT-106 e CT-107 (total do carrinho, R2); CT-69, CT-72, CT-73, CT-79 e CT-100 (dado inválido no pagamento, R1/R8); CT-108 (enumeração de contas, R9).
- **P4 → P3 (2 casos):** CT-86 e CT-87 (limites da busca, R5).

**Distribuição depois dos ajustes:** 109 casos, sendo **58 P1**, 27 P2, 17 P3 e 7 P4.

### Cobertura planejada

| Técnica             | Itens                                                                        | Cobertura                           |
| ------------------- | ---------------------------------------------------------------------------- | ----------------------------------- |
| EP                  | 25 elementos (P-01 a P-24, com P-06a e P-06b), partições válidas e inválidas | 25 de 25 (P-24 no passo 11)         |
| BVA                 | 50 valores (42 de 2 valores + 8 de 3 valores), em 13 regras                  | 100% com caso (revisado no passo 7) |
| Tabela de decisão   | 22 colunas em 3 tabelas (DT-1: 10, DT-2: 6, DT-3: 6)                         | 100% com caso (passos 8 e 11)       |
| Transição de estado | 3 máquinas: ST-1 (7 estados, 12 transições), ST-2 (5, 8), ST-3 (3, 3)        | 100% nos três critérios (passo 9)   |

## 3. Casos de teste

Cada linha é um caso, com passos numerados e o resultado esperado de cada passo. **Variações** são execuções separadas do mesmo caso, com uma partição inválida por vez (ex.: CT-07a, CT-07b...).

Legenda: **Pos** positivo · **Neg** negativo · **Alt** alternativo · **Risco** risco sugerido (vai além da regra observada). **P** = prioridade, de 1 (crítica) a 4 (baixa).

### RN01 / RN02 – Login (PC-1 em `/auth/login`)

| ID    | Técnica (item)              | Tipo | P   | Dados                           | Ação                                                          | Resultado esperado                                           |
| ----- | --------------------------- | ---- | --- | ------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| CT-01 | EP (P-01, P-02 válidas)     | Pos  | 1   | usuário PC-2                    | 1. Preencher email e senha. 2. Clicar Login.                  | 2. Redireciona para `/account` com o título "My account".    |
| CT-02 | EP (P-01 email vazio)       | Neg  | 2   | senha válida                    | 1. Deixar o email vazio e preencher a senha. 2. Clicar Login. | 2. "Email is required"; permanece no login.                  |
| CT-03 | EP (P-01 senha vazia)       | Neg  | 2   | email válido                    | 1. Preencher o email e deixar a senha vazia. 2. Clicar Login. | 2. "Password is required".                                   |
| CT-04 | EP (P-02 senha errada)      | Neg  | 1   | email cadastrado + senha errada | 1. Preencher. 2. Clicar Login.                                | 2. "Invalid email or password", sem dizer qual campo errou.  |
| CT-05 | EP (P-02 email inexistente) | Neg  | 2   | email não cadastrado            | 1. Preencher. 2. Clicar Login.                                | 2. A mesma mensagem do CT-04 (não revela se o email existe). |

### RN03–RN06 – Registro (PC-1 em `/auth/register`)

| ID    | Técnica (item)                    | Tipo | P   | Dados                                                                                                                  | Ação                                                              | Resultado esperado                                                         |
| ----- | --------------------------------- | ---- | --- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------- |
| CT-06 | EP (P-03 a P-06 válidas)          | Pos  | 1   | dados válidos, email único, senha que atende à spec e à E0 (ex.: `Teste@2026`)                                         | 1. Preencher todos os campos. 2. Clicar Register.                 | 2. Cadastro concluído e redirecionamento para a página de login (spec v5). |
| CT-07 | EP (P-03, um campo vazio por vez) | Neg  | 2   | **Variações a–l:** nome, sobrenome, data de nascimento, país, CEP, número, rua, cidade, estado, telefone, email, senha | 1. Preencher todos menos o campo da variação. 2. Clicar Register. | 2. Só o `<campo>-error` daquele campo aparece (ex.: "City is required").   |
| CT-08 | EP (P-04 formato)                 | Neg  | 2   | data de nascimento `15/01/1990`                                                                                        | 1. Preencher válido com essa data. 2. Clicar Register.            | 2. "Please enter a valid date in YYYY-MM-DD format."                       |
| CT-09 | EP (P-05)                         | Neg  | 2   | email `abc`                                                                                                            | 1. Preencher válido com esse email. 2. Clicar Register.           | 2. "Email format is invalid".                                              |
| CT-10 | BVA (B-06 = 5)                    | Neg  | 2   | senha com 5 caracteres                                                                                                 | 1. Preencher válido. 2. Clicar Register.                          | 2. "Password must be minimal 6 characters long."                           |
| CT-11 | BVA (B-06 = 6)                    | Pos  | 2   | senha com 6 caracteres                                                                                                 | 1. Preencher válido. 2. Clicar Register.                          | 2. Sem erro de senha; cadastro concluído.                                  |
| CT-12 | EP (P-06b caractere inválido)     | Neg  | 3   | a definir (conjunto não documentado; depende do SC-01)                                                                 | 1. Preencher válido. 2. Clicar Register.                          | 2. "Password can not include invalid characters."                          |
| CT-13 | EP (P-05 já cadastrado)           | Neg  | 2   | email já cadastrado                                                                                                    | 1. Registrar com um email existente.                              | 1. "Email is already in use." (spec v5; confirmar no site).                |

### RN07 / RN08 – Contato (PC-1 em `/contact`)

| ID    | Técnica (item)              | Tipo  | P   | Dados                                                        | Ação                                                    | Resultado esperado                                                  |
| ----- | --------------------------- | ----- | --- | ------------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------- |
| CT-14 | EP (P-07) + BVA (B-08 = 50) | Pos   | 3   | mensagem com exatamente 50 caracteres                        | 1. Preencher tudo. 2. Clicar Send.                      | 2. Mensagem enviada com confirmação (texto a confirmar).            |
| CT-15 | EP (P-07, um vazio por vez) | Neg   | 3   | **Variações a–e:** nome, sobrenome, email, assunto, mensagem | 1. Preencher todos menos o da variação. 2. Clicar Send. | 2. Só o `<campo>-error` daquele campo (ex.: "Subject is required"). |
| CT-16 | BVA (B-08 = 49)             | Neg   | 3   | mensagem com 49 caracteres                                   | 1. Preencher tudo. 2. Clicar Send.                      | 2. "Message must be minimal 50 characters".                         |
| CT-17 | Suposição de erro           | Risco | 4   | 49 caracteres + 1 espaço no fim                              | 1. Enviar.                                              | 1. Verificar se espaços contam para o mínimo (a confirmar).         |

### RN09 – Quantidade no produto (PC-1 em `/product/<Combination Pliers>`)

| ID    | Técnica (item)   | Tipo | P   | Dados                | Ação                                  | Resultado esperado                                                                                                           |
| ----- | ---------------- | ---- | --- | -------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| CT-18 | BVA (B-09 = 1)   | Neg  | 2   | quantidade inicial 1 | 1. Clicar −.                          | 1. A quantidade continua 1.                                                                                                  |
| CT-19 | BVA (B-09 = 0)   | Neg  | 2   | digitar `0`          | 1. Digitar 0. 2. Clicar Add to cart.  | 2. A quantidade volta para 1 (spec: o valor é limitado entre 1 e o máximo; a confirmar no site; o input tem `min=1`).        |
| CT-20 | BVA (B-09 = 99)  | Pos  | 2   | digitar `99`         | 1. Digitar 99. 2. Clicar Add to cart. | 2. Toast "Product added to shopping cart."; badge mostra 99.                                                                 |
| CT-21 | BVA (B-09 = 100) | Neg  | 2   | digitar `100`        | 1. Digitar 100. 2. Sair do campo.     | 2. Valor ajustado para 99 e/ou toast "You can order at most 99 of this product." (observado com 1000; com 100 é inferência). |

### RN10 / RN11 – Estoque e favoritos

| ID    | Técnica (item)     | Tipo | P   | Pré-condição                                   | Ação                                                | Resultado esperado                                                               |
| ----- | ------------------ | ---- | --- | ---------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- |
| CT-22 | EP (P-08 inválida) | Neg  | 2   | PC-1, produto "Long Nose Pliers" (sem estoque) | 1. Abrir o produto.                                 | 1. "Out of stock" visível e Add to cart desabilitado.                            |
| CT-23 | Transição (T-09)   | Neg  | 2   | PC-1, qualquer produto                         | 1. Clicar Add to favourites.                        | 1. Toast "Unauthorized, can not add product to your favorite list."; nada salvo. |
| CT-24 | Transição (T-10)   | Pos  | 3   | PC-2, produto fora dos favoritos               | 1. Clicar Add to favourites. 2. Abrir My favorites. | 2. O produto aparece na lista (feedback do passo 1 a confirmar).                 |

### RN12 / RN13 – Carrinho

| ID    | Técnica (item)     | Tipo | P   | Pré-condição / Dados                                      | Ação                                                            | Resultado esperado                                                                                        |
| ----- | ------------------ | ---- | --- | --------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| CT-25 | BVA (B-29 = 0)     | Neg  | 1   | carrinho com 1 item                                       | 1. Em `/checkout`, mudar a quantidade para 0. 2. Sair do campo. | 2. A quantidade volta para 1 e o total é recalculado (RN29). Aviso ao voltar para 1: a confirmar (RE-26). |
| CT-26 | EP + DT (R1)       | Pos  | 1   | carrinho vazio; Combination Pliers qtd 1                  | 1. Adicionar ao carrinho. 2. Abrir `/checkout`.                 | 1. Toast "Product added to shopping cart."; badge = 1. 2. Linha $14.15 e total $14.15.                    |
| CT-27 | DT (R2)            | Pos  | 1   | Combination Pliers qtd 2                                  | 1. Adicionar. 2. Abrir `/checkout`.                             | 2. Linha $28.30 e total $28.30.                                                                           |
| CT-28 | DT (R3)            | Pos  | 1   | Combination Pliers ($14.15) + Pliers ($12.01), qtd 1 cada | 1. Adicionar os dois. 2. Abrir `/checkout`.                     | 2. Linhas $14.15 e $12.01; total $26.16.                                                                  |
| CT-29 | DT (R2, alteração) | Alt  | 1   | carrinho do CT-26                                         | 1. Alterar a quantidade para 3 no carrinho.                     | 1. Linha e total recalculados para $42.45.                                                                |

### RN14–RN16 – Checkout

| ID    | Técnica (item)                                 | Tipo  | P   | Pré-condição / Dados                                                     | Ação                                                                                                                                             | Resultado esperado                                                                         |
| ----- | ---------------------------------------------- | ----- | --- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| CT-30 | Transição (T-01 a T-04)                        | Pos   | 1   | PC-2 + 1 item                                                            | 1. Clicar `proceed-1`. 2. Clicar `proceed-2`. 3. Preencher o endereço e clicar `proceed-3`. 4. Escolher Cash on Delivery e clicar Check payment. | 1. Passo SIGN IN. 2. Passo BILLING ADDRESS. 3. Passo PAYMENT. 4. "Payment was successful". |
| CT-31 | Transição (T-05)                               | Pos   | 1   | estado após o CT-30                                                      | 1. Confirmar o pedido.                                                                                                                           | 1. Confirmação com o número da fatura e carrinho vazio (spec AC9; `@spec-v5`).             |
| CT-32 | Transição (T-06)                               | Neg   | 1   | PC-1 + 1 item, no passo 2                                                | 1. Tentar avançar sem login nem guest.                                                                                                           | 1. Não há como ir ao Billing (`proceed-2` só aparece após autenticar).                     |
| CT-33 | Transição (T-07) + EP (P-10, um vazio por vez) | Neg   | 1   | PC-2, passo 3. **Variações a–f:** país, CEP, número, rua, cidade, estado | 1. Preencher todos menos o da variação.                                                                                                          | 1. `proceed-3` permanece desabilitado.                                                     |
| CT-34 | EP (P-10 válida)                               | Pos   | 1   | PC-2, passo 3 com endereço pré-preenchido parcial                        | 1. Completar os campos que faltam.                                                                                                               | 1. `proceed-3` habilita.                                                                   |
| CT-35 | EP (P-09 guest)                                | Alt   | 1   | PC-1 + 1 item, passo 2                                                   | 1. Abrir a aba "Continue as Guest". 2. Preencher email, nome e sobrenome. 3. Clicar Continue as Guest.                                           | 3. Avança para o Billing.                                                                  |
| CT-36 | EP (P-09 guest com email inválido)             | Neg   | 2   | como no CT-35, email `abc`                                               | 1–3 iguais ao CT-35.                                                                                                                             | 3. Não avança; mensagem de validação (texto a confirmar).                                  |
| CT-37 | EP (P-09 guest com campo vazio)                | Neg   | 2   | **Variações a–c:** email, nome, sobrenome                                | 1–3 iguais ao CT-35.                                                                                                                             | 3. Não avança (mensagem a confirmar).                                                      |
| CT-38 | Suposição de erro                              | Risco | 2   | passo 3 preenchido                                                       | 1. Recarregar a página (F5).                                                                                                                     | 1. Carrinho preservado; o wizard volta a um passo coerente, sem erro técnico.              |

### RN17–RN25 – Pagamento (PC-3)

| ID    | Técnica (item)                                     | Tipo  | P   | Dados                                                                                  | Ação                                                                             | Resultado esperado                                                                                                                                                                                                                                                         |
| ----- | -------------------------------------------------- | ----- | --- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CT-39 | DT (R1)                                            | Neg   | 1   | nenhum método                                                                          | 1. Observar o botão.                                                             | 1. Check payment desabilitado.                                                                                                                                                                                                                                             |
| CT-40 | DT (R4) + EP (P-13, P-14 válidas) + BVA (B-22 = 3) | Pos   | 1   | Credit Card: `1111-1111-1111-1111`, mês seguinte/ano, CVV `123`, titular `Test User`   | 1. Selecionar Credit Card e preencher. 2. Clicar Check payment.                  | 2. "Payment was successful".                                                                                                                                                                                                                                               |
| CT-41 | EP (P-13)                                          | Neg   | 1   | número `1`                                                                             | 1. Preencher o resto válido. 2. Sair do campo.                                   | 2. "Invalid card number format."                                                                                                                                                                                                                                           |
| CT-42 | EP (P-13 sem hífen)                                | Neg   | 2   | número `1111111111111111` (sem hífen)                                                  | 1. Preencher o resto válido. 2. Sair do campo.                                   | 2. Esperado pela spec (XXXX-XXXX-XXXX-XXXX): "Invalid card number format." A confirmar no site (RE-06).                                                                                                                                                                    |
| CT-43 | EP (P-14)                                          | Neg   | 1   | validade `1`                                                                           | 1. Preencher. 2. Sair do campo.                                                  | 2. "Invalid date format. Use MM/YYYY."                                                                                                                                                                                                                                     |
| CT-44 | BVA (B-21 mês anterior)                            | Neg   | 1   | mês anterior ao atual                                                                  | 1. Preencher. 2. Sair do campo.                                                  | 2. "Expiration date must be in the future."                                                                                                                                                                                                                                |
| CT-45 | BVA (B-21 mês atual)                               | Pos   | 1   | mês e ano atuais                                                                       | 1. Preencher. 2. Sair do campo.                                                  | 2. Sem erro de validade: o mês atual é aceito (RN21, confirmado em 24/11; a spec diz "futuro": SC-03).                                                                                                                                                                     |
| CT-46 | BVA (B-21 mês seguinte)                            | Pos   | 1   | mês seguinte                                                                           | 1. Preencher.                                                                    | 1. Sem erro de validade. Em dezembro, o mês seguinte é **janeiro do ano seguinte**: o caso também testa a virada de ano (ideia da IA no passo 11).                                                                                                                         |
| CT-47 | BVA (B-22 = 2)                                     | Neg   | 1   | CVV `12`                                                                               | 1. Preencher. 2. Sair do campo.                                                  | 2. "CVV must be 3 or 4 digits."                                                                                                                                                                                                                                            |
| CT-48 | BVA (B-22 = 4)                                     | Pos   | 1   | CVV `1234`                                                                             | 1. Preencher.                                                                    | 1. Sem erro de CVV.                                                                                                                                                                                                                                                        |
| CT-49 | BVA (B-22 = 5)                                     | Neg   | 1   | CVV `12345`                                                                            | 1. Preencher. 2. Sair do campo.                                                  | 2. "CVV must be 3 or 4 digits."                                                                                                                                                                                                                                            |
| CT-50 | EP (P-17 com dígito)                               | Neg   | 2   | titular `Jo1`                                                                          | 1. Preencher o resto válido. 2. Observar o botão.                                | 2. Check payment desabilitado, sem mensagem de erro (RN28, confirmado em 24/11).                                                                                                                                                                                           |
| CT-51 | DT (R3)                                            | Neg   | 1   | Credit Card com CVV inválido, resto válido                                             | 1. Preencher.                                                                    | 1. Check payment não conclui o pagamento.                                                                                                                                                                                                                                  |
| CT-52 | ST-1 (T-12)                                        | Neg   | 1   | **Variações a–b:** Gift Card → Credit Card; Bank Transfer → Credit Card, sem preencher | 1. Selecionar a primeira forma. 2. Trocar para Credit Card. 3. Observar o botão. | 3. Desabilitado (RN17; a spec AC8 diz que o formulário recomeça). **Bug conhecido:** a variação a ficou habilitada em 3 de 3 execuções na E0; a variação b (Bank Transfer inválido → Credit Card com campos vazios) ficou habilitada na sessão S-1 de 01/12 (RE-10, D-01). |
| CT-53 | DT (R4) + EP (P-12 válida)                         | Pos   | 1   | Bank Transfer: `Test Bank`, `Test User`, `12345678`                                    | 1. Preencher. 2. Clicar Check payment.                                           | 2. "Payment was successful".                                                                                                                                                                                                                                               |
| CT-54 | EP (P-12 inválida)                                 | Neg   | 1   | bank name `Bank1`                                                                      | 1. Preencher o resto válido. 2. Sair do campo.                                   | 2. "Bank name can only contain letters and spaces."                                                                                                                                                                                                                        |
| CT-55 | EP (campo obrigatório)                             | Neg   | 2   | **Variações a–c:** bank name, account name, account number vazios                      | 1. Preencher os outros.                                                          | 1. Check payment desabilitado.                                                                                                                                                                                                                                             |
| CT-56 | DT (R2)                                            | Pos   | 1   | Cash on Delivery                                                                       | 1. Selecionar. 2. Clicar Check payment.                                          | 1. Botão habilitado, sem campos extras. 2. "Payment was successful".                                                                                                                                                                                                       |
| CT-57 | EP (P-15 válidas)                                  | Pos   | 1   | **Variações a–d:** 3, 6, 9, 12 parcelas                                                | 1. Selecionar Buy Now Pay Later e as parcelas. 2. Clicar Check payment.          | 2. "Payment was successful" (observado com 3 parcelas).                                                                                                                                                                                                                    |
| CT-58 | EP (P-15 inválida)                                 | Neg   | 1   | BNPL sem parcela                                                                       | 1. Selecionar BNPL.                                                              | 1. Check payment desabilitado.                                                                                                                                                                                                                                             |
| CT-59 | DT (R4) + BVA (B-24a = 16, B-24b = 4)              | Pos   | 1   | Gift Card: `ABCD1234EFGH5678`, código `1234`                                           | 1. Preencher. 2. Clicar Check payment.                                           | 2. "Payment was successful" (a confirmar: o E0 só viu o botão habilitado).                                                                                                                                                                                                 |
| CT-60 | BVA (B-24a = 15)                                   | Neg   | 1   | número com 15 caracteres                                                               | 1. Preencher. 2. Sair do campo.                                                  | 2. "Please enter a valid gift card number: exactly 16 letters and/or digits."                                                                                                                                                                                              |
| CT-61 | BVA (B-24a = 17)                                   | Neg   | 1   | número com 17 caracteres                                                               | 1. Preencher. 2. Sair do campo.                                                  | 2. A mesma mensagem do CT-60.                                                                                                                                                                                                                                              |
| CT-62 | BVA (B-24b = 3)                                    | Neg   | 1   | código `123`                                                                           | 1. Preencher. 2. Sair do campo.                                                  | 2. "Please enter a valid validation code: exactly 4 letters and/or digits."                                                                                                                                                                                                |
| CT-63 | BVA (B-24b = 5)                                    | Neg   | 1   | código `12345`                                                                         | 1. Preencher. 2. Sair do campo.                                                  | 2. A mesma mensagem do CT-62.                                                                                                                                                                                                                                              |
| CT-64 | Suposição de erro                                  | Risco | 1   | pagamento válido (como no CT-56)                                                       | 1. Clicar duas vezes rápido em Check payment e na confirmação.                   | 1. Um único pedido gerado, sem cobrança duplicada.                                                                                                                                                                                                                         |

### RN26 – Busca (PC-1 em `/`)

| ID    | Técnica (item)     | Tipo  | P   | Dados                      | Ação                  | Resultado esperado                                                              |
| ----- | ------------------ | ----- | --- | -------------------------- | --------------------- | ------------------------------------------------------------------------------- |
| CT-65 | EP (P-16 válida)   | Pos   | 3   | `plier`                    | 1. Buscar.            | 1. 4 produtos: Combination Pliers, Pliers, Long Nose Pliers, Slip Joint Pliers. |
| CT-66 | EP (P-16 inválida) | Neg   | 3   | `zzzzz`                    | 1. Buscar.            | 1. "0 products found for 'zzzzz'" e "There are no products found."              |
| CT-67 | Suposição de erro  | Risco | 3   | `' OR 1=1 --` e `<script>` | 1. Buscar cada termo. | 1. Tratados como texto; sem erro técnico nem script executado.                  |

### Casos novos do passo 6 – partição de equivalência

Casos das partições que não tinham cobertura. `@spec-v5` = resultado esperado tirado da spec, ainda não observado no site.

| ID    | Técnica (item)          | Tipo  | P   | Pré-condição / Dados                                                                                               | Ação                                                                | Resultado esperado                                                                                    |
| ----- | ----------------------- | ----- | --- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| CT-68 | EP (P-06a, inválidas)   | Neg   | 2   | PC-1 em `/auth/register`. **Variações a–d** (8+ caracteres): sem maiúscula, sem minúscula, sem número, sem símbolo | 1. Preencher válido com a senha da variação. 2. Clicar Register.    | 2. Cadastro recusado; o requisito que falta aparece como não atendido (`@spec-v5`; depende do SC-01). |
| CT-69 | EP (P-12 com símbolo)   | Neg   | 1   | PC-3, Bank Transfer, nome do banco `Test@Bank`                                                                     | 1. Preencher o resto válido. 2. Sair do campo.                      | 2. "Bank name can only contain letters and spaces."                                                   |
| CT-70 | EP (P-17 com acento)    | Neg   | 1   | PC-3, Credit Card, titular `João Silva`                                                                            | 1. Preencher o resto válido. 2. Observar o botão.                   | 2. Check payment desabilitado, sem mensagem de erro (RN28).                                           |
| CT-71 | EP (P-17 hífen/apóstr.) | Risco | 3   | PC-3, Credit Card, titular `Ana-Maria O'Neil`                                                                      | 1. Preencher o resto válido. 2. Observar o botão.                   | 2. A confirmar (RE-08): registrar se é aceito.                                                        |
| CT-72 | EP (P-18 inválida)      | Neg   | 1   | PC-3, Bank Transfer, nome da conta `Test@User`                                                                     | 1. Preencher o resto válido. 2. Sair do campo.                      | 2. Campo rejeitado; pagamento não concluído (`@spec-v5`; mensagem a observar).                        |
| CT-73 | EP (P-19 inválida)      | Neg   | 1   | PC-3, Bank Transfer, número da conta `12AB34`                                                                      | 1. Preencher o resto válido. 2. Sair do campo.                      | 2. Campo rejeitado; pagamento não concluído (`@spec-v5`; mensagem a observar).                        |
| CT-74 | EP (P-20 inválidas)     | Neg   | 3   | PC-1 em `/auth/register`. **Variações a–b:** telefone `abc123`, telefone `+31-612`                                 | 1. Preencher válido com o telefone da variação. 2. Clicar Register. | 2. Cadastro recusado com erro no telefone (`@spec-v5`; mensagem a observar).                          |
| CT-75 | EP (P-21 válida)        | Pos   | 4   | PC-1 em `/contact`, dados válidos + anexo `vazio.txt` com 0 KB                                                     | 1. Anexar. 2. Clicar Send.                                          | 2. Mensagem enviada (`@spec-v5`).                                                                     |
| CT-76 | EP (P-21 extensão)      | Neg   | 4   | PC-1 em `/contact`, anexo `arquivo.pdf`                                                                            | 1. Anexar.                                                          | 1. "File should have a txt extension." (`@spec-v5`)                                                   |
| CT-77 | EP (P-21 conteúdo)      | Neg   | 4   | PC-1 em `/contact`, anexo `texto.txt` com conteúdo                                                                 | 1. Anexar.                                                          | 1. "File should be empty." (`@spec-v5`)                                                               |
| CT-78 | EP (P-22 já favorito)   | Neg   | 3   | PC-2, produto já em My favorites                                                                                   | 1. Clicar Add to favourites.                                        | 1. "Product already in your favorites list." (`@spec-v5`)                                             |
| CT-79 | EP (P-23 inválida)      | Neg   | 1   | PC-3, Gift Card, número `ABCD-1234-EFGH-56` (com símbolo) e código `12#4`                                          | 1. Preencher. 2. Sair de cada campo.                                | 2. As mensagens da RN24 para número e código.                                                         |

**Cobertura das partições depois do passo 6:** 23 dos 24 elementos têm pelo menos um caso para cada partição, válida e inválida. Pendências:

- **P-16** (busca com menos de 3 ou mais de 40 caracteres): sem caso; entra no passo 7, junto com os limites.
- **P-06a e P-06b** (senha): têm casos (CT-06, CT-10 a CT-12, CT-68), mas o resultado esperado depende de qual regra o site aplica (SC-01), a confirmar no passo 14.

### Casos novos do passo 7 – valor-limite

Casos dos valores-limite que não tinham cobertura. `@spec-v5` = resultado esperado tirado da spec, ainda não observado no site.

| ID    | Técnica (item)             | Tipo | P   | Pré-condição / Dados                                                                                          | Ação                                                              | Resultado esperado                                                                                                 |
| ----- | -------------------------- | ---- | --- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| CT-80 | BVA (B-06a = 7, B-06b = 7) | Neg  | 2   | PC-1 em `/auth/register`, senha `Abcde1!` (7 caracteres, com maiúscula, minúscula, número e símbolo)          | 1. Preencher válido. 2. Clicar Register.                          | 2. **Decide o SC-01:** aceita pela regra da E0 (mínimo 6); recusada pela spec (mínimo 8). Registrar qual acontece. |
| CT-81 | BVA (B-06b = 8 e 9)        | Pos  | 2   | PC-1 em `/auth/register`. **Variações a–b:** `Abcdef1!` (8) e `Abcdefg1!` (9)                                 | 1. Preencher válido. 2. Clicar Register.                          | 2. Sem erro de senha (vale pelas duas regras).                                                                     |
| CT-82 | BVA (B-08 = 51)            | Pos  | 4   | PC-1 em `/contact`, mensagem com 51 caracteres                                                                | 1. Preencher tudo. 2. Clicar Send.                                | 2. Sem erro de tamanho; mensagem enviada.                                                                          |
| CT-83 | BVA (B-09 = 2 e 98)        | Pos  | 2   | PC-1 na página do Combination Pliers. **Variações a–b:** quantidade 2 e 98                                    | 1. Digitar a quantidade. 2. Clicar Add to cart.                   | 2. "Product added to shopping cart." com a quantidade digitada.                                                    |
| CT-84 | BVA (B-29 = 1, 2, 98 e 99) | Pos  | 1   | Carrinho com 1 Combination Pliers. **Variações a–d:** quantidade 1, 2, 98 e 99                                | 1. Em `/checkout`, mudar a quantidade. 2. Sair do campo.          | 2. A quantidade fica como digitada; linha e total = quantidade × $14.15 (RN13).                                    |
| CT-85 | BVA (B-29 = 100)           | Neg  | 1   | Carrinho com 1 Combination Pliers                                                                             | 1. Em `/checkout`, mudar a quantidade para 100. 2. Sair do campo. | 2. A quantidade vira 99, com "You can order at most 99 of this product."; total = 99 × $14.15 (RN29).              |
| CT-86 | BVA (B-16 = 2 e 41)        | Neg  | 3   | PC-1 em `/`. **Variações a–b:** termo com 2 caracteres e com 41 caracteres                                    | 1. Buscar.                                                        | 1. Busca não executada ou termo recusado (`@spec-v5`; comportamento a observar).                                   |
| CT-87 | BVA (B-16 = 3 e 40)        | Pos  | 3   | PC-1 em `/`. **Variações a–b:** termo com 3 caracteres (`pli`) e com 40 caracteres                            | 1. Buscar.                                                        | 1. A busca executa e mostra o contador de resultados (`@spec-v5`).                                                 |
| CT-88 | BVA (B-14 = 256 e 257)     | Neg  | 4   | PC-1 em `/auth/register`. **Variações a–b:** e-mail com 256 e com 257 caracteres                              | 1. Preencher válido. 2. Clicar Register.                          | 2. 256: aceito; 257: "Email format is invalid" (`@spec-v5`).                                                       |
| CT-89 | BVA (B-30)                 | Neg  | 3   | PC-2 no passo Billing. **Variações a–h:** rua 70 e 71, cidade 40 e 41, estado 40 e 41, CEP 10 e 11 caracteres | 1. Preencher o campo da variação e os outros válidos.             | 1. No limite: `proceed-3` habilitado; limite + 1: campo inválido e `proceed-3` desabilitado (`@spec-v5`; SC-07).   |
| CT-90 | BVA (B-31 = 1 e 10)        | Pos  | 4   | PC-1 na página de um equipamento de Rentals. **Variações a–b:** 1 hora e 10 horas                             | 1. Mover o slider até a duração.                                  | 1. Total = horas × preço por hora (`@spec-v5`).                                                                    |

### Casos novos do passo 8 – tabela de decisão

| ID    | Técnica (item) | Tipo | P   | Pré-condição / Dados                                                   | Ação                                 | Resultado esperado                                                                                         |
| ----- | -------------- | ---- | --- | ---------------------------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| CT-91 | DT-2 (R4)      | Pos  | 1   | Carrinho com Combination Pliers ($14.15) qtd 2 e Pliers ($12.01) qtd 1 | 1. Abrir `/checkout`.                | 1. Linhas $28.30 e $12.01; total $40.31; sem desconto.                                                     |
| CT-92 | DT-2 (R5)      | Pos  | 1   | Carrinho com 1 equipamento de aluguel (1 hora) e 1 Combination Pliers  | 1. Abrir `/checkout`.                | 1. Subtotal = soma das linhas; desconto de 15% sobre o subtotal; total = subtotal − desconto (`@spec-v5`). |
| CT-93 | DT-2 (R6)      | Pos  | 1   | Como no CT-92, com Combination Pliers qtd 2                            | 1. Abrir `/checkout`.                | 1. Mesmo cálculo do CT-92, com a linha do alicate = 2 × $14.15 (`@spec-v5`).                               |
| CT-94 | DT-2 (R5 → R1) | Alt  | 1   | Carrinho do CT-92                                                      | 1. Excluir o equipamento de aluguel. | 1. O desconto de 15% sai; total = subtotal (`@spec-v5`).                                                   |

### Casos novos do passo 9 – transição de estado

| ID    | Técnica (item)     | Tipo | P   | Pré-condição / Dados                                  | Ação                                                                                     | Resultado esperado                                                                                                   |
| ----- | ------------------ | ---- | --- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| CT-95 | ST-1 (T-02c)       | Pos  | 2   | PC-2 (logado) com 1 item no carrinho                  | 1. Avançar do carrinho para a identificação. 2. Avançar.                                 | 1. "You are already signed in as [nome]" (`@spec-v5`). 2. Vai para o endereço.                                       |
| CT-96 | ST-1 (T-11)        | Neg  | 3   | PC-1, carrinho vazio                                  | 1. Abrir `/checkout`.                                                                    | 1. "Your shopping cart is empty"; não há como avançar (`@spec-v5`).                                                  |
| CT-97 | ST-2 (T-13 a T-16) | Neg  | 1   | **Conta descartável** criada para o teste, sem falhas | 1. Senha errada. 2. Senha errada. 3. Senha errada. 4. Senha errada de novo.              | 1 a 3. "Invalid email or password". 4. "Account locked, too many failed attempts. Please contact the administrator." |
| CT-98 | ST-2 (T-18, T-19)  | Pos  | 1   | **Conta descartável**, sem falhas                     | 1. Duas senhas erradas. 2. Senha certa. 3. Sair. 4. Duas senhas erradas. 5. Senha certa. | 2 e 5. Login funciona: o contador voltou a 0 depois do passo 2 (senão o passo 4 bloquearia a conta).                 |
| CT-99 | ST-2 (T-20)        | Neg  | 1   | **Conta descartável** já bloqueada (depois do CT-97)  | 1. Senha certa.                                                                          | 1. "Account locked, too many failed attempts. Please contact the administrator."; o bloqueio não expira.             |

### Casos novos do passo 11 – ideias da IA

| ID     | Técnica (item)     | Tipo | P   | Pré-condição / Dados                                        | Ação                            | Resultado esperado                                                                                      |
| ------ | ------------------ | ---- | --- | ----------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------- |
| CT-100 | EP (P-24 inválida) | Neg  | 1   | PC-3, Credit Card. **Variações a–b:** CVV `12a` e CVV `1#3` | 1. Preencher. 2. Sair do campo. | 2. "CVV must be 3 or 4 digits."; pagamento não concluído (mensagem a confirmar para letras e símbolos). |

### Casos novos do passo 12 – suposição de erro

`Risco` = o resultado esperado é o comportamento correto provável; qualquer desvio é registrado como achado.

| ID     | Técnica (ataque)         | Tipo  | P   | Pré-condição / Dados                                                                 | Ação                                                                                           | Resultado esperado                                                                                                             |
| ------ | ------------------------ | ----- | --- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| CT-101 | Suposição de erro (A-02) | Risco | 3   | PC-1 em `/auth/login`, e-mail da conta com um espaço no fim                          | 1. Preencher e-mail e senha corretos. 2. Clicar Login.                                         | 2. Login funciona (espaços aparados) ou mensagem clara; nunca erro técnico.                                                    |
| CT-102 | Suposição de erro (A-03) | Risco | 1   | Carrinho com 1 Combination Pliers                                                    | 1. Em `/checkout`, digitar `1.5` na quantidade. 2. Sair do campo.                              | 2. Quantidade inteira (1 ou 2) e total coerente; nunca $21.23 nem `NaN`.                                                       |
| CT-103 | Suposição de erro (A-05) | Risco | 3   | PC-1 em `/contact`, mensagem com 50+ caracteres contendo `<script>alert(1)</script>` | 1. Enviar.                                                                                     | 1. Mensagem enviada e exibida como texto, sem executar script.                                                                 |
| CT-104 | Suposição de erro (A-07) | Risco | 1   | Estado depois de "Payment was successful" (antes de confirmar)                       | 1. Clicar em voltar no navegador. 2. Clicar em Check payment de novo. 3. Confirmar.            | 3. Um único pedido; o carrinho não é cobrado duas vezes.                                                                       |
| CT-105 | Suposição de erro (A-08) | Risco | 2   | PC-2, checkout no passo de endereço; a mesma conta aberta em outra aba               | 1. Sair da conta na outra aba. 2. Voltar à primeira aba e avançar.                             | 2. O checkout pede nova identificação ou mostra erro claro; o pedido não sai sem sessão válida.                                |
| CT-106 | Suposição de erro (A-10) | Risco | 1   | Carrinho vazio                                                                       | 1. Adicionar 1 Combination Pliers. 2. Adicionar de novo o mesmo produto. 3. Abrir `/checkout`. | 3. Uma linha com quantidade 2 e $28.30 (comportamento a confirmar: linha somada ou duplicada).                                 |
| CT-107 | Suposição de erro (A-11) | Risco | 1   | Carrinho com 99 Combination Pliers                                                   | 1. Abrir `/checkout`.                                                                          | 1. Linha e total $1,400.85 (99 × $14.15), sem erro de arredondamento nem de formatação.                                        |
| CT-108 | Suposição de erro (A-12) | Risco | 1   | E-mail **não cadastrado**                                                            | 1. Errar a senha 4 vezes seguidas com esse e-mail. 2. Pedir "Forgot password" com ele.         | 1. Só "Invalid email or password" (sem bloqueio). 2. Erro (spec AC4). Registrar a enumeração como achado de segurança (RE-01). |
| CT-109 | Suposição de erro (A-13) | Risco | 1   | PC-2 e o número de uma fatura de outra conta                                         | 1. Abrir o endereço de detalhe dessa fatura.                                                   | 1. Mensagem de "not found"; nenhum dado da outra conta (spec "Invoices" AC3).                                                  |

### Casos novos do passo 16 – lacunas da rastreabilidade

Casos para os critérios de aceite das user stories que ainda não tinham caso. `@spec-v5` = resultado esperado tirado da spec, ainda não observado no site.

| ID     | Técnica (item)             | Tipo | P   | Pré-condição / Dados                                                                                                                       | Ação                                                                            | Resultado esperado                                                                                        |
| ------ | -------------------------- | ---- | --- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| CT-110 | EP (ordenação)             | Pos  | 3   | PC-1 em `/`. **Variações a–f:** Name (A - Z), Name (Z - A), Price (High - Low), Price (Low - High), CO₂ Rating (A - E), CO₂ Rating (E - A) | 1. Escolher a ordenação.                                                        | 1. Os produtos da página aparecem na ordem escolhida (rótulos observados em 28/11).                       |
| CT-111 | EP (filtro de preço)       | Pos  | 3   | PC-1 em `/`; slider com faixa padrão $1 a $100 e máximo $200 (spec)                                                                        | 1. Mover o limite superior para baixo.                                          | 1. Todos os produtos listados têm preço dentro da faixa (`@spec-v5`).                                     |
| CT-112 | EP (filtro de categoria)   | Pos  | 3   | PC-1 em `/`, uma categoria pai com filhas                                                                                                  | 1. Marcar a categoria pai. 2. Desmarcar todas as filhas.                        | 1. As filhas são marcadas e só aparecem produtos delas. 2. A pai é desmarcada (`@spec-v5`).               |
| CT-113 | EP (paginação)             | Pos  | 3   | PC-1 em `/`                                                                                                                                | 1. Ir da página 1 para a 2.                                                     | 1. No máximo 9 produtos por página; nenhum produto da página 1 se repete na 2.                            |
| CT-114 | EP (lista de faturas)      | Pos  | 2   | PC-2 com um pedido concluído e o número da fatura anotado                                                                                  | 1. Abrir My invoices.                                                           | 1. A fatura aparece com número, rua de cobrança, data e total (`@spec-v5`).                               |
| CT-115 | EP (detalhe da fatura)     | Pos  | 1   | Como no CT-114                                                                                                                             | 1. Abrir o detalhe da fatura.                                                   | 1. Itens, quantidades, preços e total iguais aos do carrinho pago; botão "Download PDF" (`@spec-v5`; R2). |
| CT-116 | DT-2 (R5, na fatura)       | Pos  | 1   | Pedido concluído com item de aluguel e item comum (como no CT-92)                                                                          | 1. Abrir o detalhe da fatura.                                                   | 1. Subtotal, 15% de desconto, valor do desconto e total final (`@spec-v5`; R2).                           |
| CT-117 | EP (troca de senha válida) | Pos  | 4   | **Conta descartável** logada, na página de perfil                                                                                          | 1. Informar a senha atual, uma nova válida e a mesma confirmação. 2. Confirmar. | 2. Mensagem de sucesso e logout depois de 5 s; login funciona com a nova senha (`@spec-v5`).              |
| CT-118 | EP (confirmação diferente) | Neg  | 4   | Como no CT-117                                                                                                                             | 1. Informar nova senha e confirmação diferentes.                                | 1. "Passwords do not match." (`@spec-v5`)                                                                 |
| CT-119 | EP (senha atual errada)    | Neg  | 4   | Como no CT-117                                                                                                                             | 1. Informar a senha atual errada e uma nova válida. 2. Confirmar.               | 2. "Your current password does not matches with the password." (`@spec-v5`)                               |
| CT-120 | EP (nova igual à atual)    | Neg  | 4   | Como no CT-117                                                                                                                             | 1. Informar a nova senha igual à atual. 2. Confirmar.                           | 2. "New Password cannot be same as your current password." (`@spec-v5`)                                   |
| CT-121 | EP (recuperação)           | Pos  | 4   | **Conta descartável** (a recuperação troca a senha dela)                                                                                   | 1. Em "Forgot password", informar o e-mail da conta. 2. Enviar.                 | 2. Mensagem de confirmação, que some em 3 s (`@spec-v5`). Nunca com a conta do `.env` nem a dos secrets.  |
| CT-122 | EP (lista de aluguéis)     | Pos  | 4   | PC-1 em `/rentals`                                                                                                                         | 1. Abrir a página.                                                              | 1. Equipamentos com imagem, nome e descrição (`@spec-v5`).                                                |
| CT-123 | EP (aluguel no carrinho)   | Pos  | 4   | Carrinho com um equipamento de aluguel                                                                                                     | 1. Abrir `/checkout`.                                                           | 1. O item aparece marcado com "This is a rental item" (`@spec-v5`).                                       |

## 4. Rastreabilidade e cobertura (passo 16)

Pelo CTFL 1.4, a rastreabilidade liga a base de teste aos casos: mostra se cada requisito tem caso e permite avaliar o impacto de mudanças. Aqui a base são as **user stories** ([`e5-user-stories.md`](e5-user-stories.md)), as **regras observadas** (RN01–RN29) e a **spec v5**. A tabela antiga, do PR #6 (só RN01–RN26 e CT-01 a CT-67), foi substituída por esta matriz.

### Matriz US → RN → CT

| História                         | Regras (RN) e spec                                | Casos                                                              | Fase      |
| -------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------ | --------- |
| US-01 Entrar na conta            | RN01, RN02, RN27; spec User Login                 | CT-01 a CT-05, CT-97 a CT-99, CT-101, CT-108                       | E7a       |
| US-02 Criar uma conta            | RN03 a RN06; spec Registration                    | CT-06 a CT-13, CT-68, CT-74, CT-80, CT-81, CT-88                   | Backlog   |
| US-03 Trocar e recuperar a senha | spec Change/Forgot Password                       | CT-117 a CT-121, CT-108                                            | Backlog   |
| US-04 Falar com a loja           | RN07, RN08; spec Contact Form                     | CT-14 a CT-17, CT-75 a CT-77, CT-82, CT-103                        | Backlog   |
| US-05 Encontrar produtos         | RN26; spec Product Overview                       | CT-65 a CT-67, CT-86, CT-87, CT-110 a CT-113                       | E7a       |
| US-06 Ver um produto e favoritar | RN09 a RN11; spec Product Detail                  | CT-18 a CT-24, CT-78, CT-83                                        | E7a       |
| US-07 Montar o carrinho          | RN12, RN13, RN29; spec Cart, Combination Discount | CT-25 a CT-29, CT-84, CT-85, CT-91 a CT-94, CT-102, CT-106, CT-107 | E7b       |
| US-08 Identificar-se e endereço  | RN14 a RN16; spec Sign In, Billing                | CT-30 a CT-38, CT-89, CT-95, CT-96, CT-104, CT-105                 | E7b       |
| US-09 Pagar sem cartão           | RN17 a RN19, RN23 a RN25; spec Payment            | CT-39, CT-52 a CT-64, CT-69, CT-72, CT-73, CT-79                   | E7b       |
| US-10 Pagar com cartão           | RN17, RN20 a RN22, RN25, RN28                     | CT-40 a CT-51, CT-70, CT-71, CT-100                                | E7b       |
| US-11 Consultar as faturas       | spec Invoices                                     | CT-109, CT-114 a CT-116                                            | E7b (fim) |
| US-12 Alugar um equipamento      | spec Rental Products                              | CT-90, CT-122, CT-123                                              | Backlog   |

**Resultado:**

- **Histórias:** as 12 têm casos.
- **Regras:** as 29 (RN01–RN29) têm pelo menos um caso, e toda regra com rejeição tem caso negativo.
- **Critérios de aceite:** as 23 linhas que estavam "novo" nas user stories agora apontam para um caso.
- **Total:** 123 casos (CT-01 a CT-123).

### Cobertura por técnica

| Técnica                  | Itens de cobertura                                         | Cobertura                                                            |
| ------------------------ | ---------------------------------------------------------- | -------------------------------------------------------------------- |
| Partição de equivalência | 25 elementos (P-01 a P-24, com P-06a e P-06b)              | 25 de 25                                                             |
| Valor-limite             | 50 valores em 13 regras (42 de 2 valores + 8 de 3 valores) | 50 de 50                                                             |
| Tabela de decisão        | 22 colunas em 3 tabelas                                    | 22 de 22                                                             |
| Transição de estado      | ST-1 (7 estados), ST-2 (5), ST-3 (3)                       | Estados e transições válidas: 100%; checkout estrito: 12 de 34 (35%) |
| Suposição de erro        | 13 ataques em 5 tipos                                      | Não mensurável (CTFL 4.4); todos com caso                            |
| Checklist                | 10 itens × 6 formulários = 60 células                      | 28 com caso, 3 n/a, 29 para explorar                                 |
| Exploratório             | 3 cartas                                                   | 1 sessão executada (S-1)                                             |

### Por prioridade e tipo

| Prioridade | Casos | Fase da automação                           |
| ---------- | ----- | ------------------------------------------- |
| P1         | 60    | E7a e E7b primeiro                          |
| P2         | 28    | E7a e E7b, depois dos P1                    |
| P3         | 21    | E7a (catálogo) e o que sobrar               |
| P4         | 14    | Backlog (registro, senha, contato, Rentals) |

## 5. O que a IA errou (passos 6 a 11)

Consolida os defeitos encontrados na saída da IA, por técnica, com os códigos do [`metricas-ia.md`](metricas-ia.md). São duas saídas de IA:

- **PR #6 (22/11):** os 67 casos originais, revisados técnica por técnica nos passos 6 a 9.
- **Passo 11 (01/12):** um subagente isolado do Claude Code, com um prompt por técnica. Saída bruta em [`e5-ia-tecnicas.md`](e5-ia-tecnicas.md).

### Por técnica

| Técnica                  | PR #6: defeitos | Códigos (PR #6)                       | Passo 11: defeitos | Códigos (passo 11) | Passo 11: ideias adotadas                                          |
| ------------------------ | --------------- | ------------------------------------- | ------------------ | ------------------ | ------------------------------------------------------------------ |
| Partição de equivalência | 7               | PAR × 7                               | 1                  | PAR                | CVV com letra ou símbolo (P-24, CT-100)                            |
| Valor-limite             | 4               | ASS × 2, LIM × 2                      | 0                  | —                  | Virada de ano na validade de dezembro (CT-46)                      |
| Tabela de decisão        | 3               | OUT × 2, PAR                          | 1                  | OUT                | Validade em duas condições, formato e vencimento (DT-3, 6 colunas) |
| Transição de estado      | 5               | OUT × 2, PAR, ASS, NEG                | 1                  | NEG                | "Todas as transições" com as células `n/a` no denominador (35%)    |
| **Total**                | **19**          | PAR 9 · OUT 4 · ASS 3 · LIM 2 · NEG 1 | **3**              | PAR · OUT · NEG    | **4**                                                              |

Os 19 defeitos do PR #6 estão descritos nas tabelas "O que mudou na revisão" de cada técnica, na seção 2.

### Defeitos da IA no passo 11

| Técnica             | O que a IA gerou                                                                                            | Revisão                                                                                     | Código |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------ |
| Partição            | Número do cartão: "outro formato" como partição inválida única, juntando `1` e 16 dígitos sem hífen         | Duas partições (P-13): formato errado e sem hífen, com resultados que podem diferir (RE-06) | PAR    |
| Tabela de decisão   | Total do carrinho só com "tem aluguel" × "tem item comum": sem variar a quantidade nem o número de produtos | DT-2 com quantidade > 1 e 2+ produtos (6 colunas)                                           | OUT    |
| Transição de estado | Citou a troca de forma de pagamento ("tratada como transição"), mas ela não aparece na máquina do checkout  | T-12 na ST-1 (CT-52)                                                                        | NEG    |

**Regras inventadas (REG):** nenhuma. A IA apontou as divergências entre o site e a spec (D1 a D8) em vez de escolher uma das duas.

### O que a comparação mostra

- **A saída do passo 11 foi bem melhor que a do PR #6:** 3 defeitos contra 19. Ela também trouxe 4 ideias que a revisão humana não tinha.
- **A comparação não é cega.** O resumo da spec entregue à IA foi escrito depois dos passos 2 a 6 e já trazia respostas que a revisão descobriu: a mensagem de bloqueio na 4ª tentativa, o desconto de 15%, os limites de tamanho. Parte da melhora vem da **entrada melhor**, não só do prompt por técnica.
- **Escolhas diferentes, que não são erro:** a IA aplicou 3 valores em todos os limites (73 itens), em vez de só nos de risco alto, e tratou as tentativas de login como valor-limite (2, 3, 4), que na revisão viraram a máquina de estados ST-2.
