# E5 – User stories geradas pela IA (passo 5)

Saída **bruta** da IA, guardada como evidência para a comparação em [`e5-user-stories.md`](e5-user-stories.md#comparação-com-a-ia-passo-5) e para a métrica da E9. **Não é a versão usada no projeto.**

- **Data:** 28/11/2026
- **Ferramenta:** Claude Code (Claude Opus 5.5), em um subagente isolado: sem acesso aos arquivos do repositório nem às user stories já escritas.
- **Entrada:** só o prompt abaixo e a tabela RN01–RN29 de [`e0-exploracao.md`](e0-exploracao.md) (colunas ID, Área, Regra e Evidência).
- **Prompt:** "A partir destas regras de negócio de uma loja online de ferramentas (Toolshop), escreva user stories no formato 'Como [ator], quero [meta], para [valor]', com critérios de aceite por regra (tabela) e em Given/When/Then (Gherkin). Não invente regras: use só o que está nas regras abaixo. Agrupe as regras em quantas user stories achar adequado e diga, para cada história, quais RN ela cobre."

O texto abaixo foi copiado sem alterações de conteúdo; só a formatação foi ajustada pelo Prettier.

---

## Mapa de cobertura

| US   | Tema                                                       | RN cobertas            |
| ---- | ---------------------------------------------------------- | ---------------------- |
| US01 | Login                                                      | RN01, RN02, RN27       |
| US02 | Registro de conta                                          | RN03, RN04, RN05, RN06 |
| US03 | Formulário de contato                                      | RN07, RN08             |
| US04 | Página de produto                                          | RN09, RN10, RN11       |
| US05 | Carrinho                                                   | RN12, RN13, RN29       |
| US06 | Fluxo de checkout (Cart, Sign in, Billing)                 | RN14, RN15, RN16       |
| US07 | Escolha da forma de pagamento e conclusão                  | RN17, RN19, RN25       |
| US08 | Pagamento com cartão de crédito                            | RN20, RN21, RN22, RN28 |
| US09 | Pagamento com Bank Transfer, Buy Now Pay Later e Gift Card | RN18, RN23, RN24       |
| US10 | Busca no catálogo                                          | RN26                   |

Todas as 29 RN estão cobertas, cada uma por uma única história.

## US01 – Login

**Como** cliente cadastrado, **quero** entrar na loja com email e senha, **para** acessar minha conta com segurança.

**RN cobertas:** RN01, RN02, RN27

| CA   | RN   | Critério                                              | Resultado esperado                                                                                           |
| ---- | ---- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| CA01 | RN01 | Email vazio                                           | Mensagem "Email is required"                                                                                 |
| CA02 | RN01 | Senha vazia                                           | Mensagem "Password is required"                                                                              |
| CA03 | RN02 | Email ou senha inválidos                              | Mensagem "Invalid email or password", sem dizer qual campo está errado                                       |
| CA04 | RN27 | 3 senhas erradas na mesma conta de cliente            | Conta bloqueada com a mensagem "Account locked, too many failed attempts. Please contact the administrator." |
| CA05 | RN27 | Login em conta bloqueada, mesmo depois de algum tempo | A conta continua bloqueada, porque o bloqueio não expira                                                     |
| CA06 | RN27 | 3 senhas erradas em conta admin                       | A conta admin não é bloqueada                                                                                |

```gherkin
Funcionalidade: Login

  Cenário: Email não informado
    Dado que estou na página de login
    Quando eu envio o formulário sem email
    Então vejo a mensagem "Email is required"

  Cenário: Senha não informada
    Dado que estou na página de login
    Quando eu envio o formulário sem senha
    Então vejo a mensagem "Password is required"

  Esquema do Cenário: Credencial inválida sem indicar o campo
    Dado que estou na página de login
    Quando eu informo o email "<email>" e a senha "<senha>"
    Então vejo a mensagem "Invalid email or password"
    E a mensagem não indica qual campo está errado

    Exemplos:
      | email          | senha          |
      | cadastrado     | senha errada   |
      | não cadastrado | qualquer senha |

  Cenário: Bloqueio após 3 senhas erradas
    Dado que tenho uma conta de cliente
    Quando eu informo a senha errada 3 vezes seguidas
    Então a conta fica bloqueada
    E vejo a mensagem "Account locked, too many failed attempts. Please contact the administrator."

  Cenário: O bloqueio não expira
    Dado que minha conta de cliente foi bloqueada por senhas erradas
    Quando eu tento entrar de novo depois de algum tempo
    Então continuo vendo a mensagem "Account locked, too many failed attempts. Please contact the administrator."

  Cenário: A conta admin não é bloqueada
    Dado que tenho uma conta admin
    Quando eu informo a senha errada 3 vezes seguidas
    Então a conta admin não é bloqueada
```

**Pontos em aberto:** a RN27 não diz se a mensagem de bloqueio aparece já na 3ª tentativa ou só na 4ª. Também não diz se a senha correta é recusada enquanto a conta está bloqueada.

## US02 – Registro de conta

**Como** visitante, **quero** criar uma conta com meus dados, **para** poder comprar e usar os recursos de cliente.

**RN cobertas:** RN03, RN04, RN05, RN06

| CA   | RN   | Critério                                                                                                     | Resultado esperado                                |
| ---- | ---- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| CA01 | RN03 | Nome, sobrenome, data de nascimento, país, CEP, número, rua, cidade, estado, telefone, email ou senha vazios | Erro `<campo>-error` em cada campo vazio          |
| CA02 | RN04 | Data de nascimento fora do formato YYYY-MM-DD                                                                | "Please enter a valid date in YYYY-MM-DD format." |
| CA03 | RN05 | Email em formato inválido                                                                                    | "Email format is invalid"                         |
| CA04 | RN06 | Senha com menos de 6 caracteres                                                                              | "Password must be minimal 6 characters long."     |
| CA05 | RN06 | Senha com caracteres inválidos                                                                               | "Password can not include invalid characters."    |

```gherkin
Funcionalidade: Registro de conta

  Esquema do Cenário: Campo obrigatório não informado
    Dado que estou na página de registro
    Quando eu envio o formulário com o campo "<campo>" vazio
    Então vejo o erro "<campo>-error" nesse campo

    Exemplos:
      | campo              |
      | nome               |
      | sobrenome          |
      | data de nascimento |
      | país               |
      | CEP                |
      | número             |
      | rua                |
      | cidade             |
      | estado             |
      | telefone           |
      | email              |
      | senha              |

  Cenário: Data de nascimento em formato inválido
    Dado que estou na página de registro
    Quando eu informo uma data de nascimento fora do formato YYYY-MM-DD
    Então vejo a mensagem "Please enter a valid date in YYYY-MM-DD format."

  Cenário: Email em formato inválido
    Dado que estou na página de registro
    Quando eu informo um email em formato inválido
    Então vejo a mensagem "Email format is invalid"

  Cenário: Senha com menos de 6 caracteres
    Dado que estou na página de registro
    Quando eu informo uma senha com 5 caracteres
    Então vejo a mensagem "Password must be minimal 6 characters long."

  Cenário: Senha com exatamente 6 caracteres
    Dado que estou na página de registro
    Quando eu informo uma senha válida com 6 caracteres
    Então não vejo a mensagem "Password must be minimal 6 characters long."

  Cenário: Senha com caracteres inválidos
    Dado que estou na página de registro
    Quando eu informo uma senha com caracteres inválidos
    Então vejo a mensagem "Password can not include invalid characters."
```

**Pontos em aberto:** a RN06 não lista quais caracteres são inválidos na senha.

## US03 – Formulário de contato

**Como** visitante ou cliente, **quero** enviar uma mensagem pelo formulário de contato, **para** falar com a loja.

**RN cobertas:** RN07, RN08

| CA   | RN   | Critério                                           | Resultado esperado                      |
| ---- | ---- | -------------------------------------------------- | --------------------------------------- |
| CA01 | RN07 | Nome, sobrenome, email, assunto ou mensagem vazios | Erro `<campo>-error` no campo vazio     |
| CA02 | RN08 | Mensagem com menos de 50 caracteres                | "Message must be minimal 50 characters" |
| CA03 | RN08 | Mensagem com 50 caracteres                         | Mensagem aceita, sem erro de tamanho    |

```gherkin
Funcionalidade: Formulário de contato

  Esquema do Cenário: Campo obrigatório não informado
    Dado que estou na página de contato
    Quando eu envio o formulário com o campo "<campo>" vazio
    Então vejo o erro "<campo>-error" nesse campo

    Exemplos:
      | campo     |
      | nome      |
      | sobrenome |
      | email     |
      | assunto   |
      | mensagem  |

  Cenário: Mensagem com menos de 50 caracteres
    Dado que estou na página de contato
    Quando eu envio uma mensagem com 49 caracteres
    Então vejo a mensagem "Message must be minimal 50 characters"

  Cenário: Mensagem com exatamente 50 caracteres
    Dado que estou na página de contato
    Quando eu envio uma mensagem com 50 caracteres
    Então não vejo a mensagem "Message must be minimal 50 characters"
```

## US04 – Página de produto

**Como** cliente, **quero** escolher a quantidade, adicionar ao carrinho e favoritar produtos, **para** montar minha compra.

**RN cobertas:** RN09, RN10, RN11

| CA   | RN   | Critério                           | Resultado esperado                                                            |
| ---- | ---- | ---------------------------------- | ----------------------------------------------------------------------------- |
| CA01 | RN09 | Quantidade entre 1 e 99            | Valor aceito                                                                  |
| CA02 | RN09 | Botão − com quantidade 1           | A quantidade continua 1                                                       |
| CA03 | RN09 | Quantidade acima de 99 (ex.: 1000) | O valor vira 99 e aparece o toast "You can order at most 99 of this product." |
| CA04 | RN10 | Produto sem estoque                | Botão add-to-cart desabilitado e o texto "Out of stock"                       |
| CA05 | RN11 | Favoritar sem estar logado         | Toast "Unauthorized, can not add product to your favorite list."              |

```gherkin
Funcionalidade: Página de produto

  Cenário: O botão − não desce de 1
    Dado que estou na página de um produto com quantidade 1
    Quando eu clico no botão −
    Então a quantidade continua 1

  Cenário: Quantidade acima de 99 é limitada
    Dado que estou na página de um produto em estoque
    Quando eu informo a quantidade 1000
    Então a quantidade vira 99
    E vejo o toast "You can order at most 99 of this product."

  Esquema do Cenário: Quantidade nos limites aceitos
    Dado que estou na página de um produto em estoque
    Quando eu informo a quantidade <quantidade>
    Então a quantidade <quantidade> é aceita

    Exemplos:
      | quantidade |
      | 1          |
      | 99         |

  Cenário: Produto sem estoque
    Dado que estou na página de um produto sem estoque
    Então o botão add-to-cart está desabilitado
    E vejo o texto "Out of stock"

  Cenário: Favoritar sem login
    Dado que não estou logado
    E estou na página de um produto
    Quando eu tento adicionar o produto aos favoritos
    Então vejo o toast "Unauthorized, can not add product to your favorite list."
```

## US05 – Carrinho

**Como** cliente, **quero** adicionar produtos ao carrinho e ajustar as quantidades, **para** conferir o valor da compra antes de pagar.

**RN cobertas:** RN12, RN13, RN29

| CA   | RN   | Critério                      | Resultado esperado                                                                 |
| ---- | ---- | ----------------------------- | ---------------------------------------------------------------------------------- |
| CA01 | RN12 | Adicionar produto ao carrinho | Toast "Product added to shopping cart." e badge do carrinho atualizado             |
| CA02 | RN13 | Preço da linha                | Quantidade × preço unitário (ex.: 2 × $14.15 = $28.30)                             |
| CA03 | RN13 | Total do carrinho             | Soma dos preços das linhas                                                         |
| CA04 | RN29 | Quantidade 0 ou negativa      | A quantidade volta para 1                                                          |
| CA05 | RN29 | Quantidade acima de 99        | A quantidade vira 99 e aparece o toast "You can order at most 99 of this product." |

```gherkin
Funcionalidade: Carrinho

  Cenário: Adicionar produto ao carrinho
    Dado que estou na página de um produto em estoque
    Quando eu adiciono o produto ao carrinho
    Então vejo o toast "Product added to shopping cart."
    E o badge do carrinho é atualizado

  Cenário: Preço da linha
    Dado que tenho no carrinho um produto de $14.15
    Quando a quantidade é 2
    Então o preço da linha é $28.30

  Cenário: Total do carrinho
    Dado que tenho mais de um produto no carrinho
    Então o total é igual à soma dos preços das linhas

  Esquema do Cenário: Quantidade abaixo de 1 volta para 1
    Dado que tenho um produto no carrinho
    Quando eu altero a quantidade para <quantidade>
    Então a quantidade volta para 1

    Exemplos:
      | quantidade |
      | 0          |
      | -1         |

  Cenário: Quantidade acima de 99 vira 99
    Dado que tenho um produto no carrinho
    Quando eu altero a quantidade para 100
    Então a quantidade vira 99
    E vejo o toast "You can order at most 99 of this product."
```

**Pontos em aberto:** a RN29 não diz se aparece alguma mensagem quando a quantidade volta para 1.

## US06 – Fluxo de checkout (Cart, Sign in, Billing)

**Como** cliente, **quero** passar pelo checkout em etapas, logado ou como convidado, **para** informar meus dados e chegar ao pagamento.

**RN cobertas:** RN14, RN15, RN16

| CA   | RN   | Critério                                                             | Resultado esperado                                                                |
| ---- | ---- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| CA01 | RN14 | Ordem das etapas                                                     | Cart → Sign in → Billing → Payment, pelos botões proceed-1, proceed-2 e proceed-3 |
| CA02 | RN15 | Passo 2 com login                                                    | O checkout segue para Billing                                                     |
| CA03 | RN15 | Passo 2 como convidado                                               | A aba "Continue as Guest" aceita email, nome e sobrenome e segue para Billing     |
| CA04 | RN16 | Billing incompleto (país, CEP, número, rua, cidade ou estado vazios) | proceed-3 desabilitado                                                            |
| CA05 | RN16 | Billing completo                                                     | proceed-3 habilitado                                                              |
| CA06 | RN16 | Cliente logado com endereço no perfil                                | O endereço vem pré-preenchido, pelo menos em parte                                |

```gherkin
Funcionalidade: Checkout – etapas antes do pagamento

  Cenário: Etapas em sequência
    Dado que tenho um produto no carrinho
    Quando eu clico em proceed-1
    Então vou para a etapa Sign in
    Quando eu me identifico e clico em proceed-2
    Então vou para a etapa Billing
    Quando eu completo o Billing e clico em proceed-3
    Então vou para a etapa Payment

  Cenário: Passo 2 com login
    Dado que estou na etapa Sign in do checkout
    Quando eu faço login com uma credencial válida
    Então posso seguir para a etapa Billing

  Cenário: Passo 2 como convidado
    Dado que estou na etapa Sign in do checkout
    Quando eu abro a aba "Continue as Guest"
    E informo email, nome e sobrenome
    Então posso seguir para a etapa Billing

  Esquema do Cenário: Billing com campo obrigatório vazio
    Dado que estou na etapa Billing
    Quando o campo "<campo>" está vazio
    Então o botão proceed-3 fica desabilitado

    Exemplos:
      | campo  |
      | país   |
      | CEP    |
      | número |
      | rua    |
      | cidade |
      | estado |

  Cenário: Billing completo libera o avanço
    Dado que estou na etapa Billing
    Quando país, CEP, número, rua, cidade e estado estão preenchidos
    Então o botão proceed-3 fica habilitado

  Cenário: Endereço do perfil pré-preenchido
    Dado que estou logado com um endereço salvo no perfil
    Quando eu chego à etapa Billing
    Então parte do endereço já vem preenchida com os dados do perfil
```

**Pontos em aberto:** a RN16 diz apenas que o endereço vem "parcialmente" pré-preenchido, sem dizer quais campos. A RN15 não diz se email, nome e sobrenome do convidado são obrigatórios nem quais validações eles têm.

## US07 – Escolha da forma de pagamento e conclusão

**Como** cliente, **quero** escolher uma forma de pagamento e concluir a compra, **para** finalizar meu pedido.

**RN cobertas:** RN17, RN19, RN25

| CA   | RN   | Critério                             | Resultado esperado                                              |
| ---- | ---- | ------------------------------------ | --------------------------------------------------------------- |
| CA01 | RN17 | Nenhuma forma de pagamento escolhida | Botão "Check payment" (finish) desabilitado                     |
| CA02 | RN19 | Cash on Delivery escolhido           | Nenhum campo extra aparece e o finish fica habilitado           |
| CA03 | RN25 | Pagamento válido confirmado          | "Payment was successful" aparece antes da confirmação do pedido |

```gherkin
Funcionalidade: Pagamento – forma de pagamento

  Cenário: Sem forma de pagamento
    Dado que estou na etapa Payment
    Quando nenhuma forma de pagamento está escolhida
    Então o botão "Check payment" fica desabilitado

  Cenário: Cash on Delivery libera o pagamento
    Dado que estou na etapa Payment
    Quando eu escolho "Cash on Delivery"
    Então nenhum campo extra é exibido
    E o botão finish fica habilitado

  Cenário: Pagamento válido mostra sucesso antes da confirmação
    Dado que estou na etapa Payment com uma forma de pagamento válida
    Quando eu clico em "Check payment"
    Então vejo a mensagem "Payment was successful"
    E só depois vejo a confirmação do pedido
```

## US08 – Pagamento com cartão de crédito

**Como** cliente, **quero** pagar com cartão de crédito, **para** concluir a compra com meu cartão.

**RN cobertas:** RN20, RN21, RN22, RN28

| CA   | RN   | Critério                                                     | Resultado esperado                                                      |
| ---- | ---- | ------------------------------------------------------------ | ----------------------------------------------------------------------- |
| CA01 | RN20 | Número fora do formato 9999-9999-9999-9999                   | "Invalid card number format."                                           |
| CA02 | RN21 | Validade fora do formato MM/YYYY                             | "Invalid date format. Use MM/YYYY."                                     |
| CA03 | RN21 | Validade no mês atual                                        | Validade aceita                                                         |
| CA04 | RN21 | Validade no mês anterior                                     | "Expiration date must be in the future."                                |
| CA05 | RN22 | CVV com 3 ou 4 dígitos                                       | CVV aceito                                                              |
| CA06 | RN22 | CVV com outra quantidade de dígitos                          | "CVV must be 3 or 4 digits."                                            |
| CA07 | RN28 | Titular com acento ou caractere que não seja letra ou espaço | Campo marcado como inválido e finish desabilitado, sem mensagem de erro |

```gherkin
Funcionalidade: Pagamento – Credit Card

  Contexto:
    Dado que estou na etapa Payment
    E escolho "Credit Card"

  Cenário: Número do cartão em formato inválido
    Quando eu informo um número fora do formato 9999-9999-9999-9999
    Então vejo a mensagem "Invalid card number format."

  Cenário: Validade em formato inválido
    Quando eu informo uma validade fora do formato MM/YYYY
    Então vejo a mensagem "Invalid date format. Use MM/YYYY."

  Cenário: Validade no mês atual é aceita
    Quando eu informo como validade o mês e o ano atuais no formato MM/YYYY
    Então a validade é aceita

  Cenário: Validade no mês anterior é rejeitada
    Quando eu informo como validade o mês anterior no formato MM/YYYY
    Então vejo a mensagem "Expiration date must be in the future."

  Esquema do Cenário: CVV com quantidade de dígitos válida
    Quando eu informo o CVV "<cvv>"
    Então o CVV é aceito

    Exemplos:
      | cvv  |
      | 123  |
      | 1234 |

  Esquema do Cenário: CVV com quantidade de dígitos inválida
    Quando eu informo o CVV "<cvv>"
    Então vejo a mensagem "CVV must be 3 or 4 digits."

    Exemplos:
      | cvv   |
      | 12    |
      | 12345 |

  Esquema do Cenário: Titular com caractere não permitido
    Quando eu informo o titular "<titular>"
    Então o campo titular fica inválido
    E o botão finish fica desabilitado
    E nenhuma mensagem de erro é exibida

    Exemplos:
      | titular      |
      | João Silva   |
      | Joao Silva 2 |

  Cenário: Titular com letras sem acento e espaços
    Quando eu informo o titular "Joao Silva"
    Então o campo titular é aceito
```

**Pontos em aberto:** a RN28 não traz mensagem de erro para o titular. Isso pode ser intencional ou um defeito de usabilidade e precisa ser confirmado com o PO.

## US09 – Pagamento com Bank Transfer, Buy Now Pay Later e Gift Card

**Como** cliente, **quero** pagar por transferência bancária, em parcelas ou com gift card, **para** ter outras opções além do cartão.

**RN cobertas:** RN18, RN23, RN24

| CA   | RN   | Critério                                                 | Resultado esperado                                                 |
| ---- | ---- | -------------------------------------------------------- | ------------------------------------------------------------------ |
| CA01 | RN18 | Nome do banco, nome da conta ou número da conta vazios   | O pagamento não é liberado, porque os três campos são obrigatórios |
| CA02 | RN18 | Nome do banco com caractere que não seja letra ou espaço | "Bank name can only contain letters and spaces."                   |
| CA03 | RN23 | Buy Now Pay Later sem parcela escolhida                  | finish desabilitado                                                |
| CA04 | RN23 | Parcela 3, 6, 9 ou 12 escolhida                          | Parcela aceita                                                     |
| CA05 | RN24 | Número do gift card sem exatamente 16 letras ou dígitos  | Mensagem "...exactly 16 letters and/or digits."                    |
| CA06 | RN24 | Código de validação sem exatamente 4 letras ou dígitos   | Mensagem "...exactly 4 letters and/or digits."                     |

```gherkin
Funcionalidade: Pagamento – Bank Transfer, Buy Now Pay Later e Gift Card

  Esquema do Cenário: Bank Transfer com campo obrigatório vazio
    Dado que estou na etapa Payment
    E escolho "Bank Transfer"
    Quando o campo "<campo>" está vazio
    Então o pagamento não é liberado

    Exemplos:
      | campo           |
      | nome do banco   |
      | nome da conta   |
      | número da conta |

  Cenário: Nome do banco com caractere não permitido
    Dado que estou na etapa Payment
    E escolho "Bank Transfer"
    Quando eu informo um nome do banco com dígitos
    Então vejo a mensagem "Bank name can only contain letters and spaces."

  Cenário: Buy Now Pay Later sem parcela
    Dado que estou na etapa Payment
    E escolho "Buy Now Pay Later"
    Quando nenhuma parcela está escolhida
    Então o botão finish fica desabilitado

  Esquema do Cenário: Buy Now Pay Later com parcela válida
    Dado que estou na etapa Payment
    E escolho "Buy Now Pay Later"
    Quando eu escolho <parcelas> parcelas
    Então a parcela é aceita

    Exemplos:
      | parcelas |
      | 3        |
      | 6        |
      | 9        |
      | 12       |

  Esquema do Cenário: Número do gift card fora do tamanho
    Dado que estou na etapa Payment
    E escolho "Gift Card"
    Quando eu informo um número com <tamanho> letras ou dígitos
    Então vejo a mensagem que termina em "exactly 16 letters and/or digits."

    Exemplos:
      | tamanho |
      | 15      |
      | 17      |

  Esquema do Cenário: Código de validação fora do tamanho
    Dado que estou na etapa Payment
    E escolho "Gift Card"
    Quando eu informo um código de validação com <tamanho> letras ou dígitos
    Então vejo a mensagem que termina em "exactly 4 letters and/or digits."

    Exemplos:
      | tamanho |
      | 3       |
      | 5       |
```

**Pontos em aberto:** a evidência da RN24 traz só o fim das mensagens, então o texto completo precisa ser confirmado. A RN18 não diz como o sistema reage a campo vazio (mensagem ou finish desabilitado).

## US10 – Busca no catálogo

**Como** cliente, **quero** buscar produtos pelo nome, **para** encontrar o que preciso. Quando nada é encontrado, quero ser avisado claramente.

**RN cobertas:** RN26

| CA   | RN   | Critério            | Resultado esperado                                                              |
| ---- | ---- | ------------------- | ------------------------------------------------------------------------------- |
| CA01 | RN26 | Busca sem resultado | Contador "0 products found for 'x'" e a mensagem "There are no products found." |

```gherkin
Funcionalidade: Busca no catálogo

  Cenário: Busca sem resultado
    Dado que estou no catálogo
    Quando eu busco por um termo "x" que não corresponde a nenhum produto
    Então vejo o contador "0 products found for 'x'"
    E vejo a mensagem "There are no products found."
```
