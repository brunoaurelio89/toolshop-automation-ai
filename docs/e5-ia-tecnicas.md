# E5 – Técnicas de caixa-preta geradas pela IA (passo 11)

Saída **bruta** da IA, guardada como evidência para a comparação em [`e5-casos-de-teste.md`](e5-casos-de-teste.md#5-o-que-a-ia-errou-passos-6-a-11) e para a métrica da E9. **Não é a versão usada no projeto.**

- **Data:** 01/12/2026
- **Ferramenta:** Claude Code, num subagente isolado: sem acesso aos arquivos do repositório nem à revisão dos passos 6 a 9.
- **Entrada:**
  - a tabela RN01–RN29 de [`e0-exploracao.md`](e0-exploracao.md);
  - um resumo da spec v5;
  - um prompt por técnica, do plano da E5: partições válidas e inválidas; valores-limite de 2 e 3 valores; tabelas de decisão completas com as colunas inviáveis; tabelas estado × evento com a cobertura de cada critério.
- **Limite da comparação:** o resumo da spec foi escrito depois dos passos 2 a 6 e já trazia respostas que a revisão descobriu (ex.: a mensagem de bloqueio na 4ª tentativa, o desconto de 15%). Por isso esta comparação **não é cega** como a do passo 5.

O texto abaixo foi copiado sem alterações de conteúdo; só a formatação foi ajustada pelo Prettier.

---

## 1. Partição de equivalência

Convenção: **V** = partição válida, **I** = partição inválida. "⚠" marca divergência entre A (o que se observa no site) e B (a especificação v5). "B" sozinho indica uma regra que está só na especificação e ainda não foi vista no site.

### Login

| ID   | Elemento                    | Partição                                                                                              | V/I                         | Fonte      |
| ---- | --------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------- | ---------- |
| PE01 | Email (login)               | Preenchido                                                                                            | V                           | RN01       |
| PE02 | Email (login)               | Vazio → "Email is required"                                                                           | I                           | RN01       |
| PE03 | Senha (login)               | Preenchida                                                                                            | V                           | RN01       |
| PE04 | Senha (login)               | Vazia → "Password is required"                                                                        | I                           | RN01       |
| PE05 | Credencial                  | Par email/senha correto                                                                               | V                           | RN02       |
| PE06 | Credencial                  | Par incorreto (email inexistente ou senha errada) → "Invalid email or password", sem dizer qual campo | I                           | RN02       |
| PE07 | Estado da conta (não admin) | Menos de 3 senhas erradas seguidas                                                                    | V                           | RN27 / B   |
| PE08 | Estado da conta (não admin) | 3 ou mais senhas erradas → "Account locked…"                                                          | I                           | RN27 / B ⚠ |
| PE09 | Tipo de usuário             | Admin: nunca bloqueia                                                                                 | V (comportamento diferente) | RN27 / B   |

### Registro

| ID   | Elemento                           | Partição                                                        | V/I | Fonte                                         |
| ---- | ---------------------------------- | --------------------------------------------------------------- | --- | --------------------------------------------- |
| PE10 | Cada um dos 12 campos obrigatórios | Preenchido                                                      | V   | RN03                                          |
| PE11 | Cada um dos 12 campos obrigatórios | Vazio → `<campo>-error` (12 partições inválidas, uma por campo) | I   | RN03                                          |
| PE12 | Data de nascimento                 | Formato YYYY-MM-DD                                              | V   | RN04                                          |
| PE13 | Data de nascimento                 | Outro formato (ex.: DD/MM/YYYY)                                 | I   | RN04                                          |
| PE14 | Email                              | Formato válido                                                  | V   | RN05                                          |
| PE15 | Email                              | Formato inválido → "Email format is invalid"                    | I   | RN05                                          |
| PE16 | Email                              | Até 256 caracteres                                              | V   | B                                             |
| PE17 | Email                              | Mais de 256 caracteres                                          | I   | B                                             |
| PE18 | Email                              | Ainda não cadastrado                                            | V   | B                                             |
| PE19 | Email                              | Já cadastrado → "Email is already in use."                      | I   | B                                             |
| PE20 | Senha (comprimento)                | 6 caracteres ou mais                                            | V   | RN06 ⚠ (B pede pelo menos 8)                  |
| PE21 | Senha (comprimento)                | 1 a 5 caracteres                                                | I   | RN06                                          |
| PE22 | Senha (caracteres)                 | Só caracteres permitidos                                        | V   | RN06 (o conjunto permitido não está definido) |
| PE23 | Senha (caracteres)                 | Contém caractere inválido                                       | I   | RN06                                          |
| PE24 | Senha (complexidade)               | Tem maiúscula, minúscula, número e símbolo                      | V   | B                                             |
| PE25 | Senha (complexidade)               | Falta um dos quatro tipos                                       | I   | B                                             |
| PE26 | Telefone                           | Só dígitos                                                      | V   | B (em A o telefone é só obrigatório)          |
| PE27 | Telefone                           | Contém algo que não é dígito                                    | I   | B                                             |

### Contato

| ID   | Elemento                                  | Partição                                                    | V/I | Fonte |
| ---- | ----------------------------------------- | ----------------------------------------------------------- | --- | ----- |
| PE28 | Nome, sobrenome, email, assunto, mensagem | Preenchido                                                  | V   | RN07  |
| PE29 | Nome, sobrenome, email, assunto, mensagem | Vazio → `<campo>-error`                                     | I   | RN07  |
| PE30 | Mensagem                                  | 50 caracteres ou mais                                       | V   | RN08  |
| PE31 | Mensagem                                  | 1 a 49 caracteres → "Message must be minimal 50 characters" | I   | RN08  |

### Produto, carrinho, catálogo e aluguel

| ID   | Elemento               | Partição                                                                                                              | V/I                               | Fonte                             |
| ---- | ---------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------- |
| PE32 | Quantidade (produto)   | 1 a 99                                                                                                                | V                                 | RN09 ⚠ (B aceita 1 a 999.999.999) |
| PE33 | Quantidade (produto)   | Acima de 99 → vira 99 + toast                                                                                         | I                                 | RN09                              |
| PE34 | Quantidade (produto)   | Abaixo de 1 → o botão − não desce de 1. O valor 0 ou negativo **digitado** na página de produto não está especificado | I                                 | RN09 (lacuna)                     |
| PE35 | Estoque                | Produto em estoque                                                                                                    | V                                 | RN10                              |
| PE36 | Estoque                | Sem estoque → add-to-cart desabilitado + "Out of stock"                                                               | I                                 | RN10                              |
| PE37 | Favoritar              | Usuário logado, produto ainda não favoritado → "Product added to your favorites list."                                | V                                 | RN11 / B                          |
| PE38 | Favoritar              | Usuário não logado → "Unauthorized…"                                                                                  | I                                 | RN11                              |
| PE39 | Favoritar              | Logado, produto já favoritado → "Product already in your favorites list."                                             | I                                 | B                                 |
| PE40 | Quantidade (carrinho)  | 1 a 99                                                                                                                | V                                 | RN29                              |
| PE41 | Quantidade (carrinho)  | 0 ou negativo → volta para 1                                                                                          | I                                 | RN29                              |
| PE42 | Quantidade (carrinho)  | Acima de 99 → vira 99 + toast                                                                                         | I                                 | RN29                              |
| PE43 | Busca                  | Termo com resultado                                                                                                   | V                                 | RN26                              |
| PE44 | Busca                  | Termo sem resultado → "0 products found…" / "There are no products found."                                            | V (resposta prevista, não é erro) | RN26                              |
| PE45 | Busca (comprimento)    | 3 a 40 caracteres                                                                                                     | V                                 | B                                 |
| PE46 | Busca (comprimento)    | Menos de 3 caracteres                                                                                                 | I                                 | B                                 |
| PE47 | Busca (comprimento)    | Mais de 40 caracteres                                                                                                 | I                                 | B                                 |
| PE48 | Aluguel (horas)        | 1 a 10                                                                                                                | V                                 | B                                 |
| PE49 | Aluguel (horas)        | Abaixo de 1 ou acima de 10 (o slider provavelmente não deixa chegar lá)                                               | I                                 | B                                 |
| PE50 | Composição do carrinho | Item de aluguel e item comum juntos → 15% de desconto                                                                 | V                                 | B ⚠ (RN13 não fala em desconto)   |
| PE51 | Composição do carrinho | Só um dos dois tipos → sem desconto                                                                                   | V                                 | B                                 |
| PE52 | Composição do carrinho | Vazio → "Your shopping cart is empty"                                                                                 | V                                 | B                                 |

### Checkout

| ID   | Elemento                                         | Partição                                                             | V/I | Fonte                  |
| ---- | ------------------------------------------------ | -------------------------------------------------------------------- | --- | ---------------------- |
| PE53 | Identificação (passo 2)                          | Login válido                                                         | V   | RN15                   |
| PE54 | Identificação (passo 2)                          | Convidado com email, nome e sobrenome                                | V   | RN15                   |
| PE55 | Identificação (passo 2)                          | Convidado com algum desses campos faltando                           | I   | RN15                   |
| PE56 | Identificação (passo 2)                          | Cliente que já entrou logado → "You are already signed in as [nome]" | V   | B ⚠ (não está em RN15) |
| PE57 | Billing (país, CEP, número, rua, cidade, estado) | Todos preenchidos → proceed-3 habilitado                             | V   | RN16                   |
| PE58 | Billing (os mesmos 6 campos)                     | Algum vazio → proceed-3 desabilitado (uma partição por campo)        | I   | RN16                   |
| PE59 | Rua                                              | Até 70 caracteres                                                    | V   | B                      |
| PE60 | Rua                                              | Mais de 70 caracteres                                                | I   | B                      |
| PE61 | Cidade, estado, país (cada um)                   | Até 40 caracteres                                                    | V   | B                      |
| PE62 | Cidade, estado, país (cada um)                   | Mais de 40 caracteres                                                | I   | B                      |
| PE63 | CEP                                              | Até 10 caracteres                                                    | V   | B                      |
| PE64 | CEP                                              | Mais de 10 caracteres                                                | I   | B                      |

### Pagamento

| ID   | Elemento            | Partição                                                                                     | V/I | Fonte                               |
| ---- | ------------------- | -------------------------------------------------------------------------------------------- | --- | ----------------------------------- |
| PE65 | Forma de pagamento  | Nenhuma escolhida → finish desabilitado                                                      | I   | RN17                                |
| PE66 | Forma de pagamento  | Bank Transfer / Cash on Delivery / Credit Card / Buy Now Pay Later / Gift Card (5 partições) | V   | RN17–RN24                           |
| PE67 | Nome do banco       | Só letras e espaços                                                                          | V   | RN18                                |
| PE68 | Nome do banco       | Contém dígito ou símbolo → "Bank name can only contain letters and spaces."                  | I   | RN18                                |
| PE69 | Nome do banco       | Vazio                                                                                        | I   | RN18                                |
| PE70 | Nome da conta       | Preenchido                                                                                   | V   | RN18                                |
| PE71 | Nome da conta       | Vazio                                                                                        | I   | RN18                                |
| PE72 | Nome da conta       | Só letras, dígitos, espaço, ponto, apóstrofo e hífen                                         | V   | B                                   |
| PE73 | Nome da conta       | Qualquer outro caractere                                                                     | I   | B                                   |
| PE74 | Número da conta     | Preenchido, só dígitos                                                                       | V   | RN18 + B                            |
| PE75 | Número da conta     | Vazio                                                                                        | I   | RN18                                |
| PE76 | Número da conta     | Contém algo que não é dígito                                                                 | I   | B                                   |
| PE77 | Número do cartão    | Formato 9999-9999-9999-9999                                                                  | V   | RN20                                |
| PE78 | Número do cartão    | Outro formato → "Invalid card number format."                                                | I   | RN20                                |
| PE79 | Validade (formato)  | MM/YYYY                                                                                      | V   | RN21                                |
| PE80 | Validade (formato)  | Outro formato → "Invalid date format. Use MM/YYYY."                                          | I   | RN21                                |
| PE81 | Validade (data)     | Mês atual ou depois                                                                          | V   | RN21 ⚠ (B diz só "deve ser futura") |
| PE82 | Validade (data)     | Antes do mês atual → "Expiration date must be in the future."                                | I   | RN21                                |
| PE83 | CVV                 | 3 ou 4 dígitos                                                                               | V   | RN22                                |
| PE84 | CVV                 | Menos de 3 dígitos                                                                           | I   | RN22                                |
| PE85 | CVV                 | Mais de 4 dígitos                                                                            | I   | RN22                                |
| PE86 | CVV                 | Contém algo que não é dígito                                                                 | I   | RN22                                |
| PE87 | Titular             | Letras sem acento e espaços                                                                  | V   | RN28                                |
| PE88 | Titular             | Letras com acento → campo inválido, sem mensagem                                             | I   | RN28                                |
| PE89 | Titular             | Dígitos ou símbolos → campo inválido, sem mensagem                                           | I   | RN28                                |
| PE90 | Parcelas (BNPL)     | 3, 6, 9 ou 12 (cada valor é um caso)                                                         | V   | RN23                                |
| PE91 | Parcelas (BNPL)     | Nenhuma escolhida → finish desabilitado                                                      | I   | RN23                                |
| PE92 | Número do gift card | Exatamente 16 letras e/ou dígitos                                                            | V   | RN24 / B                            |
| PE93 | Número do gift card | Menos de 16                                                                                  | I   | RN24                                |
| PE94 | Número do gift card | Mais de 16                                                                                   | I   | RN24                                |
| PE95 | Número do gift card | 16 caracteres com símbolo                                                                    | I   | RN24                                |
| PE96 | Código do gift card | Exatamente 4 letras e/ou dígitos                                                             | V   | RN24 / B                            |
| PE97 | Código do gift card | Diferente de 4 caracteres                                                                    | I   | RN24                                |
| PE98 | Código do gift card | 4 caracteres com símbolo                                                                     | I   | RN24                                |

### Divergências e lacunas entre A e B (a resolver, sem escolher uma das duas)

| #   | Tema                                 | A (site)                                                                                                                    | B (especificação)                                                                                                                                                                                       |
| --- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Senha no registro                    | 6 caracteres ou mais, sem caracteres inválidos                                                                              | 8 caracteres ou mais, com maiúscula, minúscula, número e símbolo. Senhas de 6 ou 7 caracteres passam em A e falham em B. O "caractere inválido" de A pode entrar em conflito com o símbolo exigido em B |
| D2  | Quantidade na página de produto      | 1 a 99                                                                                                                      | 1 a 999.999.999. O valor 100 dá resultado oposto nos dois                                                                                                                                               |
| D3  | Validade do cartão                   | O mês atual é aceito                                                                                                        | "Deve ser futura": a rigor, o mês atual não é futuro                                                                                                                                                    |
| D4  | Bloqueio de conta                    | "Depois de 3 senhas erradas". Não diz se precisam ser seguidas nem em que tentativa a mensagem aparece                      | 3 erradas **seguidas**. A mensagem aparece na **4ª** tentativa                                                                                                                                          |
| D5  | Total do carrinho                    | Soma das linhas, sem desconto                                                                                               | 15% de desconto quando há item de aluguel e item comum juntos                                                                                                                                           |
| D6  | Passo 2 do checkout                  | Só login ou convidado                                                                                                       | Cliente já logado vê "You are already signed in as [nome]"                                                                                                                                              |
| D7  | Regras só em B, nunca vistas no site | —                                                                                                                           | Telefone só dígitos, email até 256 caracteres, email duplicado, busca de 3 a 40, tamanhos do endereço, caracteres do nome e do número da conta, aluguel                                                 |
| D8  | Lacunas em A e em B                  | Data de nascimento inexistente, futura ou com idade mínima; quantidade digitada ≤0 na página de produto; mês 13 na validade | Nenhuma das duas fontes define                                                                                                                                                                          |

## 2. Valor-limite

Convenção: só conto os limites que a regra define. O comprimento 0 (campo vazio) já está coberto pelas partições de obrigatoriedade. Faixas sem limite superior (como "6 caracteres ou mais") não têm valor-limite em cima. Para a validade, a data de referência é hoje, 2026-12-01, então o mês atual é 12/2026.

| Regra                            | Partições ordenadas                                | 2 valores                        | 3 valores                 | Itens 2V | Itens 3V | Os 3 valores acrescentam?                                                             |
| -------------------------------- | -------------------------------------------------- | -------------------------------- | ------------------------- | -------- | -------- | ------------------------------------------------------------------------------------- |
| RN06 Senha (A)                   | 1–5 I / 6 ou mais V                                | 5, 6                             | 5, 6, 7                   | 2        | 3        | Sim (7)                                                                               |
| RN08 Mensagem                    | 1–49 I / 50 ou mais V                              | 49, 50                           | 49, 50, 51                | 2        | 3        | Sim (51)                                                                              |
| RN09 Quantidade no produto (A)   | 0 ou menos I / 1–99 V / 100 ou mais I              | 0, 1, 99, 100                    | 0, 1, 2, 98, 99, 100      | 4        | 6        | Sim (2, 98)                                                                           |
| RN29 Quantidade no carrinho      | 0 ou menos I / 1–99 V / 100 ou mais I              | 0, 1, 99, 100                    | 0, 1, 2, 98, 99, 100      | 4        | 6        | Sim (2, 98)                                                                           |
| RN21 Validade                    | até 11/2026 I / 12/2026 em diante V                | 11/2026, 12/2026                 | 11/2026, 12/2026, 01/2027 | 2        | 3        | Sim (01/2027, que ainda testa a virada de ano)                                        |
| RN22 CVV                         | 2 ou menos I / 3–4 V / 5 ou mais I                 | 2, 3, 4, 5                       | 2, 3, 4, 5                | 4        | 4        | **Não**: a faixa válida tem largura 2, e os vizinhos de 3 e de 4 já estão no conjunto |
| RN24 Número do gift card         | 15 ou menos I / 16 V / 17 ou mais I                | 15, 16, 17                       | 15, 16, 17                | 3        | 3        | **Não**: a partição válida tem um só valor                                            |
| RN24 Código do gift card         | 3 ou menos I / 4 V / 5 ou mais I                   | 3, 4, 5                          | 3, 4, 5                   | 3        | 3        | **Não**: mesmo motivo                                                                 |
| RN27 Senhas erradas seguidas     | 0–2 não bloqueia / 3 ou mais bloqueia              | 2, 3                             | 2, 3, 4                   | 2        | 3        | Sim (4, que além disso é a tentativa em que B diz que a mensagem aparece, ver D4)     |
| **Subtotal A**                   |                                                    |                                  |                           | **26**   | **34**   |                                                                                       |
| B Senha                          | 7 ou menos I / 8 ou mais V                         | 7, 8                             | 7, 8, 9                   | 2        | 3        | Sim                                                                                   |
| B Email                          | até 256 V / 257 ou mais I                          | 256, 257                         | 255, 256, 257             | 2        | 3        | Sim                                                                                   |
| B Busca                          | 2 ou menos I / 3–40 V / 41 ou mais I               | 2, 3, 40, 41                     | 2, 3, 4, 39, 40, 41       | 4        | 6        | Sim                                                                                   |
| B Quantidade no produto          | 0 ou menos / 1–999.999.999 / 1.000.000.000 ou mais | 0, 1, 999.999.999, 1.000.000.000 | mais 2 e 999.999.998      | 4        | 6        | Sim                                                                                   |
| B Aluguel (horas)                | 0 ou menos / 1–10 / 11 ou mais                     | 0, 1, 10, 11                     | mais 2 e 9                | 4        | 6        | Sim (0 e 11 provavelmente inalcançáveis no slider)                                    |
| B Rua                            | até 70 V / 71 ou mais I                            | 70, 71                           | 69, 70, 71                | 2        | 3        | Sim                                                                                   |
| B Cidade, estado, país (cada um) | até 40 V / 41 ou mais I                            | 40, 41                           | 39, 40, 41                | 2 × 3    | 3 × 3    | Sim                                                                                   |
| B CEP                            | até 10 V / 11 ou mais I                            | 10, 11                           | 9, 10, 11                 | 2        | 3        | Sim                                                                                   |
| **Subtotal B**                   |                                                    |                                  |                           | **26**   | **39**   |                                                                                       |
| **Total**                        |                                                    |                                  |                           | **52**   | **73**   |                                                                                       |

Regras onde a técnica não se aplica:

- RN20 (número do cartão) é um formato, não uma faixa ordenada.
- RN23 (parcelas) é um conjunto fechado de valores (3, 6, 9, 12), não uma faixa contínua.
- RN13 (total) é um cálculo, não uma partição.

Onde os 3 valores acrescentam e onde não:

- **Acrescentam** nas faixas largas e nas abertas: senha, mensagem, quantidades, validade, tentativas e todas as regras de B.
- **Não acrescentam** onde a partição válida tem largura 1 ou 2: CVV e os dois campos do gift card.

Cobertura de valor-limite = itens exercitados ÷ itens identificados:

- Itens identificados: **52** com 2 valores e **73** com 3 valores.
- Só com as regras observadas (A): **26** com 2 valores e **34** com 3 valores.
- Itens que talvez não dê para exercitar: 0 na página de produto (só alcançável digitando, comportamento não especificado), e 0 e 11 horas no slider de aluguel. Se eles ficarem de fora, a cobertura alcançável fica abaixo de 100%, e isso deve ser registrado.
- Os itens de B dependem de antes resolver as divergências D1 e D2.

## 3. Tabela de decisão

### T1. Liberação do pagamento por forma (RN17 a RN25)

|                                       | R1           | R2                       | R3             | R4                       | R5                       | R6             | R7                       | R8           | R9                       | R10            |
| ------------------------------------- | ------------ | ------------------------ | -------------- | ------------------------ | ------------------------ | -------------- | ------------------------ | ------------ | ------------------------ | -------------- |
| C1 Forma                              | Nenhuma      | Bank Transfer            | Bank Transfer  | Cash on Delivery         | Credit Card              | Credit Card    | BNPL                     | BNPL         | Gift Card                | Gift Card      |
| C2 Dados da forma completos e válidos | —            | S                        | N              | —                        | S                        | N              | S (parcela escolhida)    | N            | S                        | N              |
| A1 finish                             | Desabilitado | Habilitado               | Desabilitado\* | Habilitado               | Habilitado               | Desabilitado\* | Habilitado               | Desabilitado | Habilitado               | Desabilitado\* |
| A2 Ao clicar finish                   | —            | "Payment was successful" | —              | "Payment was successful" | "Payment was successful" | —              | "Payment was successful" | —            | "Payment was successful" | —              |

Como a tabela foi reduzida:

- A tabela completa teria 6 formas × 2 estados de dados = **12 colunas**.
- "Nenhuma forma" e "Cash on Delivery" não têm campos. Por isso C2 não se aplica a elas, e as duas colunas de cada uma viram uma só (R1 e R4).
- Restam **10 casos**.

\* Para Credit Card, A só confirma o finish desabilitado quando o titular é inválido (RN28). Para Bank Transfer, para o Gift Card e para os outros campos do cartão, A mostra a mensagem de erro, mas não diz se o finish fica desabilitado. Isso precisa ser confirmado.

B acrescenta que trocar de forma de pagamento reinicia o formulário. Isso é um evento, e foi tratado como transição, não como coluna desta tabela.

### T2. Total do carrinho (RN13 + B)

|                                  | R1                                                         | R2                     | R3                          | R4    |
| -------------------------------- | ---------------------------------------------------------- | ---------------------- | --------------------------- | ----- |
| C1 Tem item de aluguel           | S                                                          | S                      | N                           | N     |
| C2 Tem item comum                | S                                                          | N                      | S                           | N     |
| A1 Linhas                        | Comum: quantidade × preço. Aluguel: horas × preço por hora | Horas × preço por hora | Quantidade × preço unitário | —     |
| A2 Subtotal = soma das linhas    | X                                                          | X                      | X                           | —     |
| A3 15% de desconto no subtotal   | X (B) ⚠                                                    | —                      | —                           | —     |
| A4 "Your shopping cart is empty" | —                                                          | —                      | —                           | X (B) |

- As 4 colunas são viáveis e nenhuma pode ser colapsada: **4 casos**.
- Só R3 é confirmada por A. R1, R2 e R4 vêm só de B, e R1 contradiz RN13 (D5).
- Não está especificado se uma linha de aluguel também tem quantidade.
- A retirada do desconto quando um dos tipos é removido é uma transição de R1 para R2 ou R3.

### T3. Campos do cartão (RN20, RN21, RN22, RN28)

|                                               | R1         | R2                            | R3                                  | R4                                       | R5                           | R6                           |
| --------------------------------------------- | ---------- | ----------------------------- | ----------------------------------- | ---------------------------------------- | ---------------------------- | ---------------------------- |
| C1 Número no formato 9999-9999-9999-9999      | S          | N                             | S                                   | S                                        | S                            | S                            |
| C2 Validade no formato MM/YYYY                | S          | S                             | N                                   | S                                        | S                            | S                            |
| C3 Validade no mês atual ou depois            | S          | S                             | —                                   | N                                        | S                            | S                            |
| C4 CVV com 3 ou 4 dígitos                     | S          | S                             | S                                   | S                                        | N                            | S                            |
| C5 Titular só com letras sem acento e espaços | S          | S                             | S                                   | S                                        | S                            | N                            |
| A1 finish                                     | Habilitado | Desab.\*                      | Desab.\*                            | Desab.\*                                 | Desab.\*                     | Desabilitado                 |
| A2 Mensagem                                   | —          | "Invalid card number format." | "Invalid date format. Use MM/YYYY." | "Expiration date must be in the future." | "CVV must be 3 or 4 digits." | Campo inválido, sem mensagem |

Como a tabela foi reduzida:

- **Tabela completa:** 2⁵ = 32 colunas.
- **Colunas inviáveis:** quando C2 = N, não dá para avaliar C3, porque uma data em formato errado não pode ser comparada com o mês atual. As 16 colunas com C2 = N viram 8. Ficam **24 colunas viáveis**.
- **Colapso pelo resultado do finish:** qualquer condição N já desabilita o finish, e cada campo tem sua própria mensagem. Basta então uma coluna com tudo válido mais uma coluna para cada condição falsa, com as outras válidas. Ficam **6 casos**.
- **O que se perde:** os casos com vários erros ao mesmo tempo, que só fariam diferença se as mensagens interferissem umas nas outras. Nada em A ou B indica isso.

\* Igual à T1: A não confirma o finish desabilitado para esses campos.

### T4. Login (RN01, RN02, RN27), usuário não admin

|                       | R1                                           | R2                  | R3                     | R4                | R5                               | R6                                          |
| --------------------- | -------------------------------------------- | ------------------- | ---------------------- | ----------------- | -------------------------------- | ------------------------------------------- |
| C1 Email preenchido   | N                                            | N                   | S                      | S                 | S                                | S                                           |
| C2 Senha preenchida   | N                                            | S                   | N                      | S                 | S                                | S                                           |
| C3 Conta bloqueada    | —                                            | —                   | —                      | S                 | N                                | N                                           |
| C4 Credencial correta | —                                            | —                   | —                      | —                 | S                                | N                                           |
| A1 Resultado          | "Email is required" + "Password is required" | "Email is required" | "Password is required" | "Account locked…" | Autenticado, contagem zerada (B) | "Invalid email or password" + 1 na contagem |

Como a tabela foi reduzida:

- **Tabela completa:** 2⁴ = 16 colunas.
- **Campos vazios:** quando um campo obrigatório está vazio, a validação acontece antes de C3 e C4 contarem. As 12 colunas com C1 ou C2 = N viram 3.
- **Conta bloqueada:** quando a conta está bloqueada, C4 não muda o resultado. B diz que "a próxima tentativa" mostra a mensagem, então vale para a senha certa também. As 2 colunas viram 1, mas isso precisa ser confirmado em A.
- **Admin:** C3 = S é inviável para admin, porque admin nunca é bloqueado.
- Restam **6 casos**.

**Total de casos de decisão: 10 + 4 + 6 + 6 = 26.**

## 4. Transição de estado

### 4.1 Checkout (RN12, RN14 a RN17, RN25 + B)

Estados:

| Estado | Descrição                                                                                |
| ------ | ---------------------------------------------------------------------------------------- |
| S0     | Carrinho vazio (B)                                                                       |
| S1     | Cart com itens                                                                           |
| S2     | Sign in, cliente ainda não identificado                                                  |
| S3     | Sign in, cliente identificado (por login, como convidado, ou porque já estava logado, B) |
| S4     | Billing                                                                                  |
| S5     | Payment                                                                                  |
| S6     | Pagamento aprovado ("Payment was successful")                                            |
| S7     | Pedido concluído: mostra o número da fatura e esvazia o carrinho (B)                     |

Eventos:

| Evento | Descrição                                                                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------- |
| e1     | Adicionar produto ao carrinho                                                                                  |
| e2     | proceed-1                                                                                                      |
| e3     | Login válido                                                                                                   |
| e4     | Continuar como convidado com dados completos                                                                   |
| e5     | proceed-2                                                                                                      |
| e6     | proceed-3                                                                                                      |
| e7     | finish                                                                                                         |
| e8     | Confirmar pedido. A diz que o sucesso aparece antes da confirmação, mas não diz como a confirmação é disparada |

| Estado \ Evento | e1                  | e2                            | e3                         | e4                           | e5  | e6                                                      | e7                                                | e8  |
| --------------- | ------------------- | ----------------------------- | -------------------------- | ---------------------------- | --- | ------------------------------------------------------- | ------------------------------------------------- | --- |
| S0              | S1 (toast + badge)  | —                             | —                          | —                            | —   | —                                                       | —                                                 | —   |
| S1              | S1 (badge atualiza) | [não logado] S2 / [logado] S3 | —                          | —                            | —   | —                                                       | —                                                 | —   |
| S2              | —                   | —                             | S3 ([inválido] fica em S2) | S3 ([incompleto] fica em S2) | —   | —                                                       | —                                                 | —   |
| S3              | —                   | —                             | —                          | —                            | S4  | —                                                       | —                                                 | —   |
| S4              | —                   | —                             | —                          | —                            | —   | [billing completo] S5 / [incompleto] botão desabilitado | —                                                 | —   |
| S5              | —                   | —                             | —                          | —                            | —   | —                                                       | [forma e dados válidos] S6 / [senão] desabilitado | —   |
| S6              | —                   | —                             | —                          | —                            | —   | —                                                       | —                                                 | S7  |
| S7              | S1 (novo carrinho)  | —                             | —                          | —                            | —   | —                                                       | —                                                 | —   |

"—" = transição inválida ou não especificada. Voltar para o passo anterior não está especificado em A nem em B.

| Critério            | Itens de cobertura                                                                                                           | Testes mínimos                                                                                                                                  | Cobertura              |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| Todos os estados    | 8                                                                                                                            | 1: S0→S1→S2→S3→S4→S5→S6→S7                                                                                                                      | 8/8 = 100%             |
| Transições válidas  | 11 (10 células, sendo que S1 + e2 tem duas guardas)                                                                          | 2. T1: S0 –e1→ S1 –e1→ S1 –e2→ S2 –e3→ S3 –e5→ S4 –e6→ S5 –e7→ S6 –e8→ S7 –e1→ S1 –e2[logado]→ S3 (10 de 11). T2: S1 –e2→ S2 –e4→ S3 (11 de 11) | 11/11 = 100%           |
| Todas as transições | 11 válidas + 54 células inválidas (64 − 10) + 4 guardas falsas (e3 inválido, e4 incompleto, e6 incompleto, e7 inválido) = 69 | 11 válidas em 2 testes + 1 teste por inválida, para que um erro não esconda outro                                                               | 69 itens identificados |

Das 58 inválidas, só as 4 guardas falsas dá para testar pela interface. As outras 54 são eventos que não existem naquela tela; só daria para tentá-las por URL direta ou por outra aba, e nada disso está especificado. A cobertura alcançável pela interface é 15/69 (22%).

Divergência: o atalho S1 –e2[logado]→ S3 vem só de B (D6).

### 4.2 Bloqueio de conta (RN27 + B), usuário não admin

Estados:

| Estado | Descrição                 |
| ------ | ------------------------- |
| L0     | 0 senhas erradas seguidas |
| L1     | 1 senha errada            |
| L2     | 2 senhas erradas          |
| BLQ    | Conta bloqueada           |
| AUT    | Autenticado               |

Eventos:

| Evento | Descrição     |
| ------ | ------------- |
| f      | Senha errada  |
| c      | Senha correta |
| o      | Logout        |
| t      | Passa o tempo |

| Estado \ Evento | f                                                           | c                                                                           | o   | t                   |
| --------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------- | --- | ------------------- |
| L0              | L1 ("Invalid email or password")                            | AUT                                                                         | —   | n.e.                |
| L1              | L2                                                          | AUT (B: a contagem zera porque as erradas têm de ser "seguidas"; A não diz) | —   | n.e.                |
| L2              | BLQ (B diz que a 3ª tentativa ainda mostra "Invalid…") ⚠ D4 | AUT                                                                         | —   | n.e.                |
| BLQ             | BLQ ("Account locked…")                                     | BLQ ("Account locked…", B)                                                  | —   | BLQ (não expira, A) |
| AUT             | —                                                           | —                                                                           | L0  | —                   |

"n.e." = não especificado (A e B não dizem se a contagem expira com o tempo). Desbloquear pelo administrador também não está especificado.

Para admin, f sempre fica no mesmo estado: admin nunca chega a BLQ.

| Critério            | Itens de cobertura                             | Testes mínimos                                                                                                                                                 | Cobertura                                                                                                                     |
| ------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Todos os estados    | 5                                              | 1: L0 –c→ AUT –o→ L0 –f→ L1 –f→ L2 –f→ BLQ                                                                                                                     | 5/5 = 100%                                                                                                                    |
| Transições válidas  | 10                                             | 1 sequência longa: L0 c AUT o L0 f L1 c AUT o L0 f L1 f L2 c AUT o L0 f L1 f L2 f BLQ f BLQ c BLQ t BLQ. Pode ser dividida em 3 testes para ficar mais legível | 10/10 = 100%                                                                                                                  |
| Todas as transições | 20 células = 10 válidas + 7 inválidas + 3 n.e. | Itens testáveis: 17. As 3 células n.e. só viram itens depois de uma decisão                                                                                    | 17 itens identificados. As 7 inválidas (logout sem sessão, login com sessão ativa) quase não dão para executar pela interface |

### 4.3 Favoritar (RN11 + B)

Estados:

| Estado | Descrição                                  |
| ------ | ------------------------------------------ |
| V      | Visitante, sem login                       |
| LN     | Logado, produto fora da lista de favoritos |
| LS     | Logado, produto na lista de favoritos      |

| Estado \ Evento | Favoritar                                                      | Login                                              | Logout |
| --------------- | -------------------------------------------------------------- | -------------------------------------------------- | ------ |
| V               | V ("Unauthorized, can not add product to your favorite list.") | [produto fora da lista] LN / [produto na lista] LS | —      |
| LN              | LS ("Product added to your favorites list.", B)                | —                                                  | V      |
| LS              | LS ("Product already in your favorites list.", B)              | —                                                  | V      |

Remover dos favoritos não está especificado em A nem em B. Sem esse evento, não há como voltar de LS para LN.

| Critério            | Itens de cobertura                                                                                                      | Testes mínimos                                                                                                                                     | Cobertura                                                                                                                                               |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Todos os estados    | 3                                                                                                                       | 1: V –favoritar→ V –login→ LN –favoritar→ LS                                                                                                       | 3/3 = 100%                                                                                                                                              |
| Transições válidas  | 7                                                                                                                       | 2. T1: V –fav→ V –login[fora]→ LN –fav→ LS –fav→ LS –logout→ V –login[na lista]→ LS. T2, com outro produto ou outra conta: V –login→ LN –logout→ V | 7/7 = 100%                                                                                                                                              |
| Todas as transições | 9 células = 7 válidas (2 delas são guardas na mesma célula) + 3 inválidas (logout em V, login em LN e em LS) = 10 itens | 7 válidas + 3 inválidas                                                                                                                            | 10 itens identificados. As 3 inválidas não dá para disparar pela interface. Das 7 válidas, só V + favoritar é confirmada por A; as outras dependem de B |
