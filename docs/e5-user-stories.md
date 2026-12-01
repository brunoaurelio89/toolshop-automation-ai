# E5 – User stories

User stories do Toolshop escritas no formato do CTFL 4.0 (seção 4.5.1), a partir das regras RN01–RN29 de [`e0-exploracao.md`](e0-exploracao.md) e da revisão estática em [`e5-casos-de-teste.md`](e5-casos-de-teste.md) (achados RE-xx).

Estas histórias foram escritas nos passos 3 e 4 a partir do comportamento observado. No passo 6, foram encontradas as [user stories oficiais da v5](https://github.com/testsmith-io/practice-software-testing/blob/3cb414a/docs/user-stories/v5.md) (commit `3cb414a`). A seção [Base oficial (spec v5)](#base-oficial-spec-v5) mostra como cada história se relaciona com elas, o que a spec acrescentou e onde a spec e o site divergem (achados SC-xx em [`e5-casos-de-teste.md`](e5-casos-de-teste.md)).

Regra mantida: o que não foi observado nem está na spec aparece como **"a observar"** e só vira regra depois da exploração (passo 14 da E5).

## Como ler

Cada história segue os **3C** do CTFL:

- **Cartão:** "Como [ator], quero [meta], para [valor]".
- **Conversação:** pontos que precisam de conversa, com os achados da revisão estática (RE-xx).
- **Confirmação:** condições de alto nível para aceitar a história. Os critérios de aceite detalhados (tabela de regras + Given/When/Then) ficam no passo 4.

Atores: **visitante** (sem login), **cliente** (logado com conta própria) e **convidado** (compra sem conta).

### Critérios de aceite (passo 4)

Cada história tem critérios de aceite nos dois formatos do CTFL (4.5.2):

- **Orientado por regras:** tabela condição → resultado esperado, com a RN e o caso de teste (CT) que cobre a linha.
- **Orientado a cenários:** Given/When/Then em Gherkin (palavras-chave em português). Não é executado com Cucumber (decisão da E2): os testes Playwright seguem as tabelas.

Regras do ATDD (4.5.3) aplicadas: **positivos primeiro, depois negativos**, e nada além do que a história pede. As mensagens são as observadas na E0, em inglês (RE-25).

Tags usadas nos cenários:

- `@a-observar`: comportamento ainda não observado no site. É hipótese, não regra, e só vira critério depois da exploração (passo 14).
- `@spec-v5`: critério tirado da spec oficial e ainda não observado no site.
- `@conta-descartavel`: só pode rodar com uma conta criada para o teste, nunca a do `.env` nem a dos secrets (RN27).
- `@bug-conhecido`: o critério segue a regra, mas o site hoje se comporta diferente.

## Mapa das histórias

| ID    | História                             | Regras                             | Achados                    |
| ----- | ------------------------------------ | ---------------------------------- | -------------------------- |
| US-01 | Entrar na conta                      | RN01, RN02, RN27                   | RE-01, RE-02, RE-03        |
| US-02 | Criar uma conta                      | RN03, RN04, RN05, RN06             | RE-11, RE-12, RE-13, RE-14 |
| US-03 | Trocar e recuperar a senha           | — (escopo do RE-24)                | RE-24                      |
| US-04 | Falar com a loja                     | RN07, RN08                         | RE-15                      |
| US-05 | Encontrar produtos no catálogo       | RN26 + escopo do RE-24             | RE-23, RE-24               |
| US-06 | Ver um produto e favoritar           | RN09, RN10, RN11                   | RE-16                      |
| US-07 | Montar o carrinho                    | RN12, RN13, RN29                   | RE-16, RE-17, RE-18        |
| US-08 | Identificar-se e informar o endereço | RN14, RN15, RN16                   | RE-14, RE-19, RE-20, RE-21 |
| US-09 | Pagar sem cartão                     | RN17, RN18, RN19, RN23, RN24, RN25 | RE-09, RE-10, RE-19, RE-22 |
| US-10 | Pagar com cartão de crédito          | RN17, RN20, RN21, RN22, RN25, RN28 | RE-04 a RE-09              |
| US-11 | Consultar as faturas                 | — (escopo do RE-24)                | RE-18, RE-19, RE-24        |
| US-12 | Alugar um equipamento                | — (escopo do RE-24)                | RE-24                      |

Todas as RN01–RN29 aparecem em pelo menos uma história. A RN25 aparece em duas (US-09 e US-10), porque vale para todas as formas de pagamento.

## Histórias

### US-01 – Entrar na conta

**Cartão:** Como cliente, quero entrar na minha conta com e-mail e senha, para acessar meus dados, favoritos e pedidos.

**Conversação:**

- A mensagem de erro não diz qual campo está errado (RN02), mas a mensagem de bloqueio só aparece para conta cadastrada (RE-01): isso revela que o e-mail existe?
- O bloqueio aparece na 3ª ou na 4ª tentativa? Um login correto zera o contador (RE-02, RE-03)?
- O bloqueio não expira e não vale para administrador (RN27): o desbloqueio está fora do escopo.

**Confirmação:**

- E-mail e senha válidos levam à área do cliente (`/account`).
- Campo vazio mostra a mensagem do campo (RN01).
- Credencial errada mostra uma mensagem genérica (RN02).
- Senhas erradas seguidas bloqueiam a conta, com a mensagem de bloqueio (RN27).

**Critérios de aceite:**

| Condição                               | Resultado esperado                                                                                     | RN   | CT    |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------ | ---- | ----- |
| E-mail e senha de conta cadastrada     | Vai para `/account`, com o título "My account"                                                         | RN01 | CT-01 |
| E-mail vazio                           | "Email is required"; continua no login                                                                 | RN01 | CT-02 |
| Senha vazia                            | "Password is required"                                                                                 | RN01 | CT-03 |
| E-mail cadastrado + senha errada       | "Invalid email or password"                                                                            | RN02 | CT-04 |
| E-mail não cadastrado                  | "Invalid email or password" (a mesma mensagem)                                                         | RN02 | CT-05 |
| Senhas erradas seguidas na mesma conta | "Account locked, too many failed attempts. Please contact the administrator." (tentativa exata: RE-02) | RN27 | CT-97 |
| Conta bloqueada + senha certa          | Continua bloqueada                                                                                     | RN27 | CT-99 |

```gherkin
# language: pt
Funcionalidade: Entrar na conta

  Cenário: login com credenciais válidas
    Dado que estou na página de login
    Quando informo o e-mail e a senha de uma conta cadastrada
    E clico em "Login"
    Então sou levado para a área "My account"

  Cenário: e-mail não cadastrado recebe a mensagem genérica
    Dado que estou na página de login
    Quando informo um e-mail que não está cadastrado e qualquer senha
    E clico em "Login"
    Então vejo "Invalid email or password"
    E continuo na página de login

  Esquema do Cenário: campo obrigatório vazio
    Dado que estou na página de login
    Quando deixo o campo <campo> vazio e preencho o outro
    E clico em "Login"
    Então vejo "<mensagem>"

    Exemplos:
      | campo  | mensagem             |
      | e-mail | Email is required    |
      | senha  | Password is required |

  @conta-descartavel
  Cenário: conta bloqueada depois de senhas erradas seguidas
    Dado uma conta descartável sem tentativas de login com erro
    Quando informo a senha errada 3 vezes seguidas
    Então vejo "Account locked, too many failed attempts. Please contact the administrator."
    E a senha correta também não permite entrar
```

### US-02 – Criar uma conta

**Cartão:** Como visitante, quero criar uma conta, para comprar sem preencher meus dados a cada pedido.

**Conversação:**

- Quais caracteres a senha não aceita? Existe tamanho máximo (RE-11)?
- A data de nascimento aceita data futura? Existe idade mínima (RE-12)?
- Para onde o cadastro leva? Qual a mensagem de e-mail já cadastrado (RE-13)?
- O que é um e-mail "em formato válido" (RE-14)?

**Confirmação:**

- Com os 12 campos válidos, a conta é criada (RN03).
- Cada campo vazio mostra a sua mensagem (RN03).
- Data fora do formato YYYY-MM-DD, e-mail inválido e senha com menos de 6 caracteres ou caractere inválido são rejeitados com a mensagem da regra (RN04–RN06).

**Critérios de aceite:**

| Condição                                        | Resultado esperado                                    | RN   | CT       |
| ----------------------------------------------- | ----------------------------------------------------- | ---- | -------- |
| Os 12 campos válidos, e-mail novo, senha com 6+ | Conta criada (tela seguinte: RE-13)                   | RN03 | CT-06    |
| Um campo obrigatório vazio por vez              | Só a mensagem daquele campo (ex.: "City is required") | RN03 | CT-07a–l |
| Data de nascimento fora de YYYY-MM-DD           | "Please enter a valid date in YYYY-MM-DD format."     | RN04 | CT-08    |
| E-mail sem formato (ex.: `abc`)                 | "Email format is invalid"                             | RN05 | CT-09    |
| Senha com 5 caracteres                          | "Password must be minimal 6 characters long."         | RN06 | CT-10    |
| Senha com 6 caracteres                          | Sem erro de senha                                     | RN06 | CT-11    |
| Senha com caractere inválido (conjunto: RE-11)  | "Password can not include invalid characters."        | RN06 | CT-12    |

```gherkin
# language: pt
Funcionalidade: Criar uma conta

  Cenário: cadastro com todos os dados válidos
    Dado que estou na página de registro
    Quando preencho os 12 campos com dados válidos e um e-mail ainda não cadastrado
    E clico em "Register"
    Então a conta é criada

  Esquema do Cenário: limite mínimo da senha
    Dado que estou na página de registro com os outros campos válidos
    Quando informo uma senha com <tamanho> caracteres
    E clico em "Register"
    Então <resultado>

    Exemplos:
      | tamanho | resultado                                                   |
      | 6       | não vejo erro de senha                                      |
      | 5       | vejo "Password must be minimal 6 characters long."          |

  Cenário: data de nascimento em outro formato
    Dado que estou na página de registro com os outros campos válidos
    Quando informo a data de nascimento "15/01/1990"
    E clico em "Register"
    Então vejo "Please enter a valid date in YYYY-MM-DD format."

  Cenário: e-mail sem formato válido
    Dado que estou na página de registro com os outros campos válidos
    Quando informo o e-mail "abc"
    E clico em "Register"
    Então vejo "Email format is invalid"
```

### US-03 – Trocar e recuperar a senha

**Cartão:** Como cliente, quero trocar minha senha e recuperá-la quando esquecer, para manter o acesso à conta com segurança.

**Conversação:**

- Não há RN observada; os critérios vêm da spec v5 ("Change Password" e "Forgot Password"), ainda não observados no site.
- A tela de perfil tem senha atual, nova senha e confirmação, com o mesmo indicador de força do registro. A recuperação fica em `/auth/forgot-password`.
- A recuperação **gera uma senha nova** e a envia por e-mail; o e-mail não cadastrado recebe erro. Isso revela se a conta existe, como no RE-01.
- A autenticação em dois fatores (2FA/TOTP) também fica no perfil, mas está **fora** desta história.

**Confirmação:**

- A troca exige a senha atual correta, uma nova senha diferente da atual e a mesma confirmação.
- Depois da troca, a conta é deslogada.
- A recuperação gera uma senha nova para e-mail cadastrado e dá erro para e-mail não cadastrado.

**Critérios de aceite** (todos `@spec-v5` e `@conta-descartavel`):

| Condição                                             | Resultado esperado                                                 | Spec v5             | CT     |
| ---------------------------------------------------- | ------------------------------------------------------------------ | ------------------- | ------ |
| Senha atual correta + nova senha válida e confirmada | Mensagem de sucesso; a conta é deslogada depois de 5 segundos      | Change Password AC6 | CT-117 |
| Nova senha diferente da confirmação                  | "Passwords do not match."                                          | Change Password AC3 | CT-118 |
| Senha atual errada                                   | "Your current password does not matches with the password."        | Change Password AC4 | CT-119 |
| Nova senha igual à atual                             | "New Password cannot be same as your current password."            | Change Password AC5 | CT-120 |
| Recuperação com e-mail cadastrado                    | Senha nova enviada por e-mail; mensagem de confirmação some em 3 s | Forgot Password AC3 | CT-121 |
| Recuperação com e-mail não cadastrado                | Mensagem de erro (texto a observar)                                | Forgot Password AC4 | CT-108 |

```gherkin
# language: pt
@spec-v5 @conta-descartavel
Funcionalidade: Trocar e recuperar a senha

  Cenário: troca de senha com dados válidos
    Dado que estou logado com uma conta descartável, na página de perfil
    Quando informo a senha atual, uma nova senha válida e a mesma confirmação
    E confirmo a troca
    Então vejo a mensagem de sucesso
    E sou deslogado depois de 5 segundos

  Cenário: confirmação diferente da nova senha
    Dado que estou logado com uma conta descartável, na página de perfil
    Quando informo uma nova senha e uma confirmação diferente
    Então vejo "Passwords do not match."

  Cenário: senha atual errada
    Dado que estou logado com uma conta descartável, na página de perfil
    Quando informo uma senha atual errada e uma nova senha válida
    E confirmo a troca
    Então vejo "Your current password does not matches with the password."

  Cenário: nova senha igual à atual
    Dado que estou logado com uma conta descartável, na página de perfil
    Quando informo a nova senha igual à atual
    E confirmo a troca
    Então vejo "New Password cannot be same as your current password."

  Cenário: recuperação com e-mail não cadastrado
    Dado que estou na página "Forgot password"
    Quando peço a recuperação para um e-mail que não está cadastrado
    Então vejo uma mensagem de erro
```

> ⚠️ A recuperação troca a senha da conta por uma senha fixa. Rodar **só** com conta descartável: com a conta do `.env` ou dos secrets, o login do CI quebra.
>
> **Hipótese corrigida:** no passo 4, esta história supunha que a recuperação daria "a mesma resposta" para e-mail cadastrado ou não. A spec (AC4) diz o contrário. A hipótese foi trocada pelo critério da spec.

### US-04 – Falar com a loja

**Cartão:** Como visitante, quero enviar uma mensagem para a loja, para tirar dúvidas antes de comprar.

**Conversação:**

- Espaços contam para o mínimo de 50 caracteres? Quais os limites do anexo? Qual a mensagem de sucesso (RE-15)?

**Confirmação:**

- Com nome, sobrenome, e-mail, assunto e mensagem preenchidos, a mensagem é enviada (RN07).
- Cada campo vazio mostra a sua mensagem (RN07).
- Mensagem com menos de 50 caracteres é rejeitada (RN08).

**Critérios de aceite:**

| Condição                                 | Resultado esperado                                       | RN   | CT       |
| ---------------------------------------- | -------------------------------------------------------- | ---- | -------- |
| Os 5 campos preenchidos, mensagem com 50 | Mensagem enviada (confirmação: RE-15)                    | RN07 | CT-14    |
| Um campo vazio por vez                   | Só a mensagem daquele campo (ex.: "Subject is required") | RN07 | CT-15a–e |
| Mensagem com 49 caracteres               | "Message must be minimal 50 characters"                  | RN08 | CT-16    |

```gherkin
# language: pt
Funcionalidade: Falar com a loja

  Esquema do Cenário: limite mínimo da mensagem
    Dado que estou na página de contato com nome, sobrenome, e-mail e assunto preenchidos
    Quando escrevo uma mensagem com <tamanho> caracteres
    E clico em "Send"
    Então <resultado>

    Exemplos:
      | tamanho | resultado                                         |
      | 50      | a mensagem é enviada                              |
      | 49      | vejo "Message must be minimal 50 characters"      |

  Cenário: assunto vazio
    Dado que estou na página de contato com os outros campos preenchidos
    Quando deixo o assunto vazio
    E clico em "Send"
    Então vejo "Subject is required"
```

### US-05 – Encontrar produtos no catálogo

**Cartão:** Como visitante, quero buscar, filtrar, ordenar e paginar os produtos, para achar rápido a ferramenta de que preciso.

**Conversação:**

- A busca só tem regra para "sem resultado" (RN26). Ela é parcial? Diferencia maiúsculas? Tem tamanho mínimo (RE-23)?
- Ordenação, filtros e paginação entraram no escopo sem RN (RE-24). Na E0 foram mapeados: ordenação por nome, preço e CO₂; filtros de preço (0–200), categoria, marca e eco-friendly; 9 produtos por página.
- A massa de dados é pública e muda: os testes não podem depender de nomes de marca nem de contagens absolutas (E2).

**Confirmação:**

- Busca sem resultado mostra o contador 0 e a mensagem (RN26).
- A observar: busca com resultado lista só produtos que contêm o termo.
- A observar: cada ordenação deixa a lista na ordem escolhida.
- A observar: cada filtro mostra só produtos que atendem ao filtro.
- A observar: a paginação mostra no máximo 9 produtos por página, sem repetir produtos entre páginas.

**Critérios de aceite:**

| Condição                                 | Resultado esperado                                                     | RN          | CT             |
| ---------------------------------------- | ---------------------------------------------------------------------- | ----------- | -------------- |
| Busca com resultado (ex.: `plier`)       | Só produtos com o termo no nome (sem fixar a quantidade: a massa muda) | RN26 (hip.) | CT-65          |
| Busca sem resultado (ex.: `zzzzz`)       | "0 products found for 'zzzzz'" e "There are no products found."        | RN26        | CT-66          |
| Ordenação por nome, preço ou CO₂         | Lista na ordem escolhida (`@a-observar`)                               | —           | CT-110         |
| Filtro de preço, categoria, marca ou eco | Só produtos que atendem ao filtro (`@a-observar`)                      | —           | CT-111, CT-112 |
| Navegar entre páginas                    | No máximo 9 produtos por página, sem repetir produtos (`@a-observar`)  | —           | CT-113         |

```gherkin
# language: pt
Funcionalidade: Encontrar produtos no catálogo

  Cenário: busca com resultado
    Dado que estou no catálogo
    Quando busco por "plier"
    Então todos os produtos listados têm "plier" no nome

  Cenário: busca sem resultado
    Dado que estou no catálogo
    Quando busco por "zzzzz"
    Então vejo "0 products found for 'zzzzz'"
    E vejo "There are no products found."

  @a-observar
  Esquema do Cenário: ordenação do catálogo
    Dado que estou no catálogo
    Quando ordeno por "<ordem>"
    Então os produtos aparecem em ordem <criterio>

    Exemplos:
      | ordem                 | criterio                     |
      | Name (A - Z)          | alfabética crescente         |
      | Price (High - Low)    | de preço decrescente         |

  @a-observar
  Cenário: filtro por faixa de preço
    Dado que estou no catálogo
    Quando limito a faixa de preço
    Então todos os produtos listados têm preço dentro da faixa

  @a-observar
  Cenário: paginação sem repetição
    Dado que estou no catálogo
    Quando passo da página 1 para a página 2
    Então cada página mostra no máximo 9 produtos
    E nenhum produto da página 1 aparece na página 2
```

> Os rótulos exatos da ordenação ("Name (A - Z)", "Price (High - Low)") são hipóteses a confirmar no site.

### US-06 – Ver um produto e favoritar

**Cartão:** Como visitante, quero ver os detalhes de um produto e escolher a quantidade, para decidir a compra; como cliente, quero favoritar produtos para voltar a eles depois.

**Conversação:**

- Na página do produto, digitar 0 bloqueia ou volta para 1, como no carrinho (RE-16)?

**Confirmação:**

- A quantidade fica entre 1 e 99; acima de 99, vira 99 com aviso (RN09).
- Produto sem estoque não pode ir ao carrinho (RN10).
- Favoritar sem login mostra o aviso de não autorizado; logado, o produto vai para os favoritos (RN11).

**Critérios de aceite:**

| Condição                               | Resultado esperado                                                     | RN   | CT    |
| -------------------------------------- | ---------------------------------------------------------------------- | ---- | ----- |
| Quantidade 99 + "Add to cart"          | "Product added to shopping cart."                                      | RN09 | CT-20 |
| Quantidade 1 + botão −                 | Continua 1                                                             | RN09 | CT-18 |
| Quantidade acima de 99                 | Vira 99, com "You can order at most 99 of this product."               | RN09 | CT-21 |
| Quantidade 0 digitada                  | `@a-observar` (RE-16)                                                  | RN09 | CT-19 |
| Produto sem estoque                    | "Out of stock" visível e "Add to cart" desabilitado                    | RN10 | CT-22 |
| Visitante clica em "Add to favourites" | "Unauthorized, can not add product to your favorite list."; nada salvo | RN11 | CT-23 |
| Cliente clica em "Add to favourites"   | O produto aparece em My favorites                                      | RN11 | CT-24 |

```gherkin
# language: pt
Funcionalidade: Ver um produto e favoritar

  Cenário: adicionar a quantidade máxima ao carrinho
    Dado que estou na página de um produto em estoque
    Quando informo a quantidade 99
    E clico em "Add to cart"
    Então vejo "Product added to shopping cart."

  Cenário: cliente favorita um produto
    Dado que estou logado, na página de um produto fora dos meus favoritos
    Quando clico em "Add to favourites"
    Então o produto aparece em "My favorites"

  Cenário: quantidade acima do máximo
    Dado que estou na página de um produto em estoque
    Quando informo a quantidade 1000
    Então a quantidade vira 99
    E vejo "You can order at most 99 of this product."

  Cenário: produto sem estoque
    Dado que estou na página de um produto sem estoque
    Então vejo "Out of stock"
    E o botão "Add to cart" está desabilitado

  Cenário: visitante tenta favoritar
    Dado que não estou logado, na página de um produto
    Quando clico em "Add to favourites"
    Então vejo "Unauthorized, can not add product to your favorite list."
```

### US-07 – Montar o carrinho

**Cartão:** Como visitante ou cliente, quero adicionar produtos ao carrinho e ajustar as quantidades, para ver quanto vou pagar antes do checkout.

**Conversação:**

- O badge mostra a soma das quantidades ou o número de produtos distintos (RE-17)?
- Existe desconto, imposto ou frete no total (RE-18)?

**Confirmação:**

- Adicionar um produto mostra o aviso e atualiza o badge (RN12).
- Preço da linha = quantidade × preço unitário; total = soma das linhas (RN13).
- Quantidade 0 ou negativa volta para 1; acima de 99 vira 99 (RN29).

**Critérios de aceite:**

| Condição                                            | Resultado esperado                                       | RN   | CT     |
| --------------------------------------------------- | -------------------------------------------------------- | ---- | ------ |
| Adicionar Combination Pliers ($14.15), quantidade 1 | "Product added to shopping cart."; linha e total $14.15  | RN12 | CT-26  |
| O mesmo produto com quantidade 2                    | Linha e total $28.30                                     | RN13 | CT-27  |
| Combination Pliers ($14.15) + Pliers ($12.01)       | Linhas $14.15 e $12.01; total $26.16                     | RN13 | CT-28  |
| Alterar a quantidade no carrinho para 3             | Linha e total recalculados para $42.45                   | RN13 | CT-29  |
| Quantidade 0 ou negativa no carrinho                | Volta para 1                                             | RN29 | CT-25  |
| Quantidade acima de 99 no carrinho                  | Vira 99, com "You can order at most 99 of this product." | RN29 | CT-85  |
| Valor do badge com 2 produtos (qtd 3 + 1)           | `@a-observar` (RE-17)                                    | RN12 | CT-106 |

> Os preços vêm da massa pública observada na E0. Na automação, comparar o total com a soma das linhas, e não com valores fixos.

```gherkin
# language: pt
Funcionalidade: Montar o carrinho

  Esquema do Cenário: total do carrinho
    Dado que o carrinho está vazio
    Quando adiciono <itens>
    Então cada linha mostra quantidade × preço unitário
    E o total é <total>

    Exemplos:
      | itens                                         | total  |
      | 1 Combination Pliers                          | $14.15 |
      | 2 Combination Pliers                          | $28.30 |
      | 1 Combination Pliers e 1 Pliers               | $26.16 |

  Esquema do Cenário: quantidade fora da faixa no carrinho
    Dado que tenho 1 item no carrinho
    Quando altero a quantidade para <digitado>
    Então a quantidade fica <final>

    Exemplos:
      | digitado | final |
      | 0        | 1     |
      | -1       | 1     |
      | 100      | 99    |
```

### US-08 – Identificar-se e informar o endereço

**Cartão:** Como cliente ou convidado, quero me identificar e informar o endereço de cobrança, para seguir para o pagamento.

**Conversação:**

- É possível voltar a um passo anterior? O que acontece ao abrir o checkout com o carrinho vazio (RE-20)?
- Quais campos do endereço vêm do perfil (RE-21)?
- O convidado tem as mesmas validações de e-mail do registro (RE-14)?
- **Dependência:** precisa de um carrinho com itens (US-07). Nos testes, o carrinho é preparado antes (fixture ou API).

**Confirmação:**

- Os passos seguem a ordem Cart → Sign in → Billing → Payment (RN14).
- O passo 2 aceita login ou convidado com e-mail, nome e sobrenome (RN15).
- O endereço só avança com os 6 campos preenchidos (RN16).

**Critérios de aceite:**

| Condição                                             | Resultado esperado                                      | RN   | CT       |
| ---------------------------------------------------- | ------------------------------------------------------- | ---- | -------- |
| Cliente logado com item no carrinho avança os passos | Cart → Sign in → Billing Address → Payment, nessa ordem | RN14 | CT-30    |
| Convidado com e-mail, nome e sobrenome               | Avança para o Billing                                   | RN15 | CT-35    |
| Convidado com e-mail inválido                        | Não avança (mensagem: RE-14)                            | RN15 | CT-36    |
| Convidado com um campo vazio                         | Não avança                                              | RN15 | CT-37a–c |
| Sem login nem convidado                              | Não há como ir ao Billing                               | RN14 | CT-32    |
| Os 6 campos do endereço preenchidos                  | `proceed-3` habilitado                                  | RN16 | CT-34    |
| Um campo do endereço vazio por vez                   | `proceed-3` desabilitado                                | RN16 | CT-33a–f |
| Cliente com endereço no perfil chega ao endereço     | Parte dos campos já vem preenchida (quais: RE-21)       | RN16 | CT-34    |

```gherkin
# language: pt
Funcionalidade: Identificar-se e informar o endereço

  Cenário: cliente percorre os passos até o pagamento
    Dado que estou logado e tenho um item no carrinho
    Quando avanço do carrinho para a identificação
    E avanço da identificação para o endereço
    E preencho os 6 campos do endereço e avanço
    Então estou no passo "Payment"

  Cenário: compra como convidado
    Dado que não estou logado e tenho um item no carrinho, no passo de identificação
    Quando escolho "Continue as Guest" e informo e-mail, nome e sobrenome válidos
    E confirmo como convidado
    Então avanço para o passo de endereço

  Esquema do Cenário: endereço incompleto não avança
    Dado que estou no passo de endereço
    Quando deixo o campo <campo> vazio e preencho os outros
    Então o botão para avançar fica desabilitado

    Exemplos:
      | campo  |
      | país   |
      | CEP    |
      | número |
      | rua    |
      | cidade |
      | estado |
```

### US-09 – Pagar sem cartão

**Cartão:** Como cliente ou convidado, quero pagar por transferência, na entrega, parcelado ou com vale-presente, para escolher a forma que me atende.

**Conversação:**

- O botão de pagar desabilita com qualquer campo inválido, em todas as formas (RE-09)?
- O bug da troca de forma de pagamento (botão habilitado com campos vazios) precisa virar issue (RE-10).
- O número da conta bancária aceita letras (RE-22)?
- O que aparece depois de "Payment was successful"? A fatura é criada (RE-19)?
- **Divisão (INVEST – Small):** o pagamento foi dividido em duas histórias, sem cartão (US-09) e com cartão (US-10).

**Confirmação:**

- Sem forma escolhida, o pagamento fica bloqueado (RN17).
- Transferência: os 3 campos são obrigatórios e o nome do banco aceita só letras e espaços (RN18).
- Na entrega: libera o pagamento direto (RN19).
- Parcelado: exige 3, 6, 9 ou 12 parcelas (RN23).
- Vale-presente: número com 16 e código com 4 letras ou dígitos (RN24).
- Pagamento válido mostra "Payment was successful" (RN25).

**Critérios de aceite** (pré-condição: no passo Payment, com endereço válido):

| Condição                                                        | Resultado esperado                                                         | RN   | CT       |
| --------------------------------------------------------------- | -------------------------------------------------------------------------- | ---- | -------- |
| Cash on Delivery                                                | "Check payment" habilitado, sem campos extras; "Payment was successful"    | RN19 | CT-56    |
| Bank Transfer: `Test Bank`, `Test User`, `12345678`             | "Payment was successful"                                                   | RN18 | CT-53    |
| Buy Now Pay Later com 3, 6, 9 ou 12 parcelas                    | "Payment was successful"                                                   | RN23 | CT-57a–d |
| Gift Card com número de 16 e código de 4 letras/dígitos         | "Payment was successful" (`@a-observar`: a E0 só viu o botão habilitar)    | RN24 | CT-59    |
| Nenhuma forma escolhida                                         | "Check payment" desabilitado                                               | RN17 | CT-39    |
| Nome do banco com dígito (`Bank1`)                              | "Bank name can only contain letters and spaces."                           | RN18 | CT-54    |
| Um campo do Bank Transfer vazio por vez                         | "Check payment" desabilitado                                               | RN18 | CT-55a–c |
| Buy Now Pay Later sem parcela                                   | "Check payment" desabilitado                                               | RN23 | CT-58    |
| Número do vale com 15 ou 17                                     | "Please enter a valid gift card number: exactly 16 letters and/or digits." | RN24 | CT-60/61 |
| Código do vale com 3 ou 5                                       | "Please enter a valid validation code: exactly 4 letters and/or digits."   | RN24 | CT-62/63 |
| Trocar Gift Card → Credit Card sem preencher (`@bug-conhecido`) | "Check payment" desabilitado (hoje fica habilitado: RE-10)                 | RN17 | CT-52    |

```gherkin
# language: pt
Funcionalidade: Pagar sem cartão

  Cenário: pagamento na entrega
    Dado que estou no passo de pagamento
    Quando escolho "Cash on Delivery"
    E clico em "Check payment"
    Então vejo "Payment was successful"

  Cenário: pagamento por transferência
    Dado que estou no passo de pagamento
    Quando escolho "Bank Transfer" e informo banco "Test Bank", titular "Test User" e conta "12345678"
    E clico em "Check payment"
    Então vejo "Payment was successful"

  Esquema do Cenário: pagamento parcelado
    Dado que estou no passo de pagamento
    Quando escolho "Buy Now Pay Later" com <parcelas> parcelas
    E clico em "Check payment"
    Então vejo "Payment was successful"

    Exemplos:
      | parcelas |
      | 3        |
      | 6        |
      | 9        |
      | 12       |

  Cenário: sem forma de pagamento
    Dado que estou no passo de pagamento
    Quando não escolho nenhuma forma de pagamento
    Então o botão "Check payment" está desabilitado

  Cenário: nome do banco com dígito
    Dado que estou no passo de pagamento com "Bank Transfer" escolhido
    Quando informo o nome do banco "Bank1" e saio do campo
    Então vejo "Bank name can only contain letters and spaces."

  Esquema do Cenário: tamanho do número do vale-presente
    Dado que estou no passo de pagamento com "Gift Card" escolhido
    Quando informo um número com <tamanho> letras ou dígitos e saio do campo
    Então vejo "Please enter a valid gift card number: exactly 16 letters and/or digits."

    Exemplos:
      | tamanho |
      | 15      |
      | 17      |

  @bug-conhecido
  Cenário: trocar de forma de pagamento não libera o botão
    Dado que estou no passo de pagamento com "Gift Card" escolhido
    Quando troco para "Credit Card" sem preencher nenhum campo
    Então o botão "Check payment" está desabilitado
```

### US-10 – Pagar com cartão de crédito

**Cartão:** Como cliente ou convidado, quero pagar com cartão de crédito, para concluir a compra sem sair da loja.

**Conversação:**

- A validade aceita o mês atual, embora a mensagem diga "no futuro" (RE-04). Existe ano máximo (RE-05)?
- O hífen do número é obrigatório? O número passa pelo dígito verificador (RE-06)?
- O titular inválido bloqueia o pagamento sem mensagem (RE-07). Hífen e apóstrofo são aceitos (RE-08)?

**Confirmação:**

- Número no formato 9999-9999-9999-9999 (RN20).
- Validade MM/YYYY a partir do mês atual (RN21).
- CVV com 3 ou 4 dígitos (RN22).
- Titular só com letras sem acento e espaços (RN28).
- Pagamento válido mostra "Payment was successful" (RN25).

**Critérios de aceite** (pré-condição: no passo Payment, com "Credit Card" escolhido e os outros campos válidos):

| Condição                                                    | Resultado esperado                             | RN   | CT       |
| ----------------------------------------------------------- | ---------------------------------------------- | ---- | -------- |
| `1111-1111-1111-1111`, mês seguinte, CVV `123`, `Test User` | "Payment was successful"                       | RN25 | CT-40    |
| CVV com 4 dígitos                                           | Sem erro de CVV                                | RN22 | CT-48    |
| Validade no mês atual                                       | Aceita (RE-04)                                 | RN21 | CT-45    |
| Número `1`                                                  | "Invalid card number format."                  | RN20 | CT-41    |
| Validade `1`                                                | "Invalid date format. Use MM/YYYY."            | RN21 | CT-43    |
| Validade no mês anterior                                    | "Expiration date must be in the future."       | RN21 | CT-44    |
| CVV com 2 ou 5 dígitos                                      | "CVV must be 3 or 4 digits."                   | RN22 | CT-47/49 |
| Titular `Jo1`                                               | "Check payment" desabilitado, **sem mensagem** | RN28 | CT-50    |
| Titular com acento (`João Silva`)                           | "Check payment" desabilitado, **sem mensagem** | RN28 | CT-70    |

```gherkin
# language: pt
Funcionalidade: Pagar com cartão de crédito

  Cenário: pagamento aprovado com cartão válido
    Dado que estou no passo de pagamento com um item no carrinho
    Quando escolho "Credit Card" e informo número, validade, CVV e titular válidos
    E clico em "Check payment"
    Então vejo "Payment was successful"

  Cenário: validade no mês atual é aceita
    Dado que estou no passo de pagamento com "Credit Card" escolhido
    Quando informo a validade com o mês e o ano atuais
    Então não vejo erro de validade

  Esquema do Cenário: limites do CVV
    Dado que estou no passo de pagamento com "Credit Card" escolhido
    Quando informo um CVV com <digitos> dígitos e saio do campo
    Então <resultado>

    Exemplos:
      | digitos | resultado                              |
      | 3       | não vejo erro de CVV                   |
      | 4       | não vejo erro de CVV                   |
      | 2       | vejo "CVV must be 3 or 4 digits."      |
      | 5       | vejo "CVV must be 3 or 4 digits."      |

  Cenário: validade vencida
    Dado que estou no passo de pagamento com "Credit Card" escolhido
    Quando informo a validade do mês anterior e saio do campo
    Então vejo "Expiration date must be in the future."

  Cenário: titular com dígito é rejeitado sem mensagem
    Dado que estou no passo de pagamento com "Credit Card" e os outros campos válidos
    Quando informo o titular "Jo1"
    Então o botão "Check payment" está desabilitado
    E nenhuma mensagem de erro é exibida
```

### US-11 – Consultar as faturas

**Cartão:** Como cliente, quero consultar as faturas dos meus pedidos, para conferir o que comprei e quanto paguei.

**Conversação:**

- Não há RN observada; os critérios vêm da spec v5 ("Invoices"). Na E0 foram mapeados a lista paginada em My invoices e, na API, os campos da fatura (número, subtotal, total, status, linhas com preço com desconto e percentual).
- O pedido concluído mostra o número da fatura (RE-19). Os descontos são o de 15% por combinar aluguel e produto comum e o de localização (RE-18).
- **Dependência:** precisa de um pedido concluído (US-08 + US-09 ou US-10).

**Confirmação:**

- Um pedido concluído aparece na lista de faturas, com o mesmo número mostrado na confirmação.
- O detalhe da fatura mostra os mesmos itens, quantidades e total do carrinho pago, com o desconto quando houver.

**Critérios de aceite** (todos `@spec-v5`):

| Condição                               | Resultado esperado                                                                          | Spec v5          | CT     |
| -------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------- | ------ |
| Abrir My invoices                      | Tabela paginada: número, rua de cobrança, data, total e link de detalhes                    | Invoices AC1     | CT-114 |
| Abrir a fatura de um pedido            | Número, data, total, endereço, forma de pagamento e linhas (quantidade, nome, preço, total) | Invoices AC2     | CT-115 |
| Fatura de outro cliente ou inexistente | Mensagem "not found"                                                                        | Invoices AC3     | CT-109 |
| Fatura com desconto                    | Subtotal, percentual e valor do desconto e total final                                      | Invoices AC4     | CT-116 |
| Fatura aberta                          | Botão "Download PDF" (desabilitado enquanto o PDF é gerado)                                 | Invoices AC6–AC7 | CT-115 |

```gherkin
# language: pt
@spec-v5
Funcionalidade: Consultar as faturas

  Cenário: pedido concluído aparece nas faturas
    Dado que conclui um pedido com "Cash on Delivery" e anotei o número da fatura
    Quando abro "My invoices"
    Então vejo uma fatura com esse número

  Cenário: fatura confere com o carrinho pago
    Dado que conclui um pedido com 2 unidades de um produto
    Quando abro a fatura desse pedido
    Então a linha mostra quantidade 2, o mesmo preço unitário e o total da linha
    E o total da fatura é igual ao total pago

  Cenário: fatura de outro cliente
    Dado que estou logado
    Quando abro o endereço de uma fatura que não é minha
    Então vejo a mensagem de "not found"
```

### US-12 – Alugar um equipamento

**Cartão:** Como visitante ou cliente, quero alugar um equipamento pesado por hora, para usar sem precisar comprar.

**Conversação:**

- Não há RN e a área não foi verificada na E0; os critérios vêm da spec v5 ("Rental Products"). Foram mapeados três equipamentos (Excavator, Bulldozer, Crane) e a ausência de seletor de quantidade.
- A duração é escolhida num slider de **1 a 10 horas**. O aluguel passa pelo mesmo carrinho e checkout.
- Carrinho com aluguel e produto comum ganha **15%** de desconto no subtotal (RE-18): o critério fica na US-07.

**Confirmação:**

- O equipamento mostra o slider de duração no lugar dos botões de quantidade.
- Total = horas × preço por hora.
- No carrinho, o item aparece marcado como aluguel.

**Critérios de aceite** (todos `@spec-v5`):

| Condição                | Resultado esperado                                  | Spec v5       | CT     |
| ----------------------- | --------------------------------------------------- | ------------- | ------ |
| Abrir Rentals           | Lista de equipamentos com imagem, nome e descrição  | Rentals AC1–2 | CT-122 |
| Abrir um equipamento    | Slider de duração de 1 a 10 horas, sem botões + e − | Rentals AC3   | CT-90  |
| Escolher a duração      | Total = horas × preço por hora                      | Rentals AC3   | CT-90  |
| Equipamento no carrinho | Marcado com "This is a rental item"                 | Rentals AC4   | CT-123 |

```gherkin
# language: pt
@spec-v5
Funcionalidade: Alugar um equipamento

  Esquema do Cenário: aluguel calculado por hora
    Dado que estou na página de um equipamento em "Rentals"
    Quando escolho <horas> horas no slider de duração
    Então o total é <horas> vezes o preço por hora

    Exemplos:
      | horas |
      | 1     |
      | 10    |

  Cenário: aluguel identificado no carrinho
    Dado que adicionei um equipamento de aluguel ao carrinho
    Quando abro o carrinho
    Então o item aparece com "This is a rental item"
```

## Base oficial (spec v5)

As [user stories oficiais da v5](https://github.com/testsmith-io/practice-software-testing/blob/3cb414a/docs/user-stories/v5.md) foram encontradas no passo 6. Esta seção liga as nossas histórias às oficiais e lista o que a spec acrescenta. As divergências entre a spec e o site estão em [`e5-casos-de-teste.md`](e5-casos-de-teste.md) (SC-01 a SC-08); nelas, o critério segue o site.

### Correspondência

| Nossa história | Histórias oficiais da v5                       | Situação                                                                        |
| -------------- | ---------------------------------------------- | ------------------------------------------------------------------------------- |
| US-01          | User Login                                     | Alinhada; a spec responde RE-02 e RE-03                                         |
| US-02          | User Registration                              | Diverge na senha (SC-01)                                                        |
| US-03          | Change Password, Forgot Password               | Critérios reescritos com a spec (passo 6)                                       |
| US-04          | Contact Form (Advanced)                        | A spec acrescenta assunto em lista, anexo e preenchimento para cliente logado   |
| US-05          | Product Overview, Browse Products by Category  | A spec define busca de 3 a 40 caracteres, filtros e slider de preço             |
| US-06          | Product Detail                                 | Diverge na quantidade máxima (SC-02); a spec acrescenta mensagens de favorito   |
| US-07          | Checkout – Cart Review, Combination Discount   | A spec acrescenta mensagens, exclusão de item, carrinho vazio e desconto de 15% |
| US-08          | Checkout – Sign In, Checkout – Billing Address | Diverge nos campos do endereço (SC-07)                                          |
| US-09          | Checkout – Payment (Advanced)                  | Diverge no vale-presente (SC-04) e na troca de forma de pagamento (SC-08)       |
| US-10          | Checkout – Payment (Advanced)                  | Diverge na validade (SC-03)                                                     |
| US-11          | Invoices                                       | Critérios reescritos com a spec (passo 6)                                       |
| US-12          | Rental Products                                | Critérios reescritos com a spec (passo 6)                                       |

### Critérios da spec que entram nos passos 6 a 9

Todos `@spec-v5` até serem observados no site:

| História | Critério                                                                                                       | Spec v5                      |
| -------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| US-01    | A 3ª senha errada ainda mostra "Invalid email or password"; a tentativa seguinte mostra "Account locked…"      | User Login AC4               |
| US-01    | Login correto zera o contador de falhas (pelo código)                                                          | `UserService.php`            |
| US-02    | E-mail já cadastrado: "Email is already in use."                                                               | User Registration AC5        |
| US-02    | Cadastro concluído leva à página de login                                                                      | User Registration AC6        |
| US-02    | Telefone só com dígitos; e-mail com até 256 caracteres                                                         | User Registration AC1        |
| US-04    | Anexo que não é `.txt`: "File should have a txt extension."; anexo com conteúdo: "File should be empty."       | Contact Form AC5–AC6         |
| US-04    | Cliente logado: nome e e-mail preenchidos e ocultos, com "Known user, [nome]"                                  | Contact Form AC1             |
| US-05    | Busca com 3 a 40 caracteres; a busca limpa os filtros                                                          | Product Overview AC4         |
| US-05    | Marcar a categoria pai marca as filhas                                                                         | Product Overview AC6         |
| US-05    | Slider de preço com faixa padrão de $1 a $100 e máximo de $200                                                 | Product Overview AC10        |
| US-06    | Favoritar logado: "Product added to your favorites list."; repetido: "Product already in your favorites list." | Product Detail AC11–AC12     |
| US-07    | Alterar a quantidade: "Product quantity updated."                                                              | Cart Review AC2              |
| US-07    | Excluir item recalcula o total; carrinho vazio: "Your shopping cart is empty"                                  | Cart Review AC3–AC4          |
| US-07    | Aluguel + produto comum: 15% no subtotal; tirar um dos tipos remove o desconto                                 | Combination Discount AC1–AC3 |
| US-08    | Cliente já logado: "You are already signed in as [nome]"                                                       | Checkout – Sign In AC5       |
| US-08    | Limites do endereço: rua 70, cidade 40, estado 40, país 40, CEP 10 caracteres                                  | Billing Address AC1          |
| US-09    | Nome da conta: letras, dígitos, espaço, ponto, apóstrofo e hífen; número da conta: só dígitos                  | Payment AC2                  |
| US-09    | Pedido concluído: número da fatura, carrinho esvaziado                                                         | Payment AC9                  |

### Fora do escopo da E5

A spec também descreve funções que não estão nas nossas histórias e ficam **fora do escopo** por decisão de 28/11 (o RE-24 só incluiu senha, catálogo, faturas e Rentals): autenticação em dois fatores, perfil, página de favoritos, mensagens, painel de administração, widget de chat, desconto por localização, troca de idioma e política de privacidade. Elas podem entrar nas fases extras.

## Resumo dos critérios de aceite

| Item                                            | Quantidade                                  |
| ----------------------------------------------- | ------------------------------------------- |
| Linhas de regra (tabelas)                       | 79                                          |
| Linhas ligadas a casos (CT)                     | 79 (as 23 "novo" ganharam caso no passo 16) |
| Linhas sem caso                                 | 0                                           |
| Cenários Gherkin (12 funcionalidades)           | 47                                          |
| Histórias com critérios só da spec (`@spec-v5`) | 3 (US-03, US-11, US-12)                     |
| Critérios da spec a acrescentar (passos 6 a 9)  | 18                                          |

As linhas que estavam "novo" viraram casos nos passos 6 a 16 (até o CT-123). Os critérios `@spec-v5` e `@a-observar` precisam ser confirmados no site (passo 14) antes de virarem oráculo da automação.

## Comparação com a IA (passo 5)

**Método:** um subagente do Claude Code, isolado (sem acesso ao repositório nem a estas histórias), recebeu só o prompt do passo 5 e a tabela RN01–RN29 da E0. A saída bruta está em [`e5-ia-user-stories.md`](e5-ia-user-stories.md).

| Item                        | Esta versão               | IA                                |
| --------------------------- | ------------------------- | --------------------------------- |
| Histórias                   | 12                        | 10                                |
| RN cobertas                 | 29 de 29                  | 29 de 29                          |
| Cenários Gherkin            | 43 (no passo 5)           | 49                                |
| Funções sem RN (RE-24)      | 4 histórias com hipóteses | Nenhuma (o prompt só tinha as RN) |
| Regras inventadas (REG)     | —                         | **0**                             |
| Achados da revisão estática | 25 (RE-01 a RE-25)        | 6 dos 25 + 1 novo (RE-26)         |

### O que a IA errou

| #   | Onde                                     | O que a IA gerou                                                                                                           | Revisão                                                                                 | Código |
| --- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------ |
| 1   | US01, US02, US04, US08, US09             | Sem o cenário positivo principal: login com sucesso, cadastro concluído, favoritar logado e pagamento aprovado em 4 formas | Esta versão tem os positivos (US-01, US-02, US-06, US-09 e US-10)                       | OUT    |
| 2   | US01, US02, US03, US04, US07, US08, US09 | Negativos antes dos positivos                                                                                              | ATDD (4.5.3): positivos primeiro                                                        | OUT    |
| 3   | US04, US08, US09                         | Oráculo fraco: "a quantidade é aceita", "o CVV é aceito", "a parcela é aceita"                                             | Resultado observável: sem mensagem de erro, ou "Payment was successful"                 | ASS    |
| 4   | US02, US03, US04, US06, US07, US08       | IDs técnicos no Gherkin (`<campo>-error`, `add-to-cart`, `proceed-1`, `finish`)                                            | Critério em linguagem de negócio; o seletor fica no Page Object (regra 1 da E2)         | ARQ    |
| 5   | US01 "Bloqueio após 3 senhas erradas"    | Usa "uma conta de cliente" qualquer                                                                                        | Só conta descartável: a RN27 bloqueia para sempre. É o mesmo erro do plano da E3        | OUT    |
| 6   | US01 CA06                                | Errar 3 vezes a senha da conta admin                                                                                       | A regra existe, mas o admin do site público é compartilhado: descartado, fora do escopo | OUT    |

Não foi erro da IA: as mensagens da RN24 saíram cortadas ("...exactly 16 letters and/or digits.") porque a evidência da E0 está cortada na tabela.

### O que a IA trouxe e foi incorporado

- **Pergunta nova:** quando a quantidade volta para 1 no carrinho, aparece alguma mensagem? Virou o **RE-26** em [`e5-casos-de-teste.md`](e5-casos-de-teste.md).
- **Partição do titular com acento** (`João Silva`): nova linha na US-10.
- **Endereço pré-preenchido** (RN16): nova linha na US-08.

**Achados da revisão que a IA também levantou:** RE-02 (tentativa do bloqueio), RE-07 (titular sem mensagem), RE-09 (reação a campo vazio no Bank Transfer), RE-11 (caracteres inválidos da senha), RE-14 (validação do convidado) e RE-21 (campos pré-preenchidos). Ela não questionou a contradição RE-01 (o bloqueio revela que a conta existe) nem a RE-04 (a mensagem "no futuro" contra o mês atual aceito).

**Conclusão:** a IA respeitou as regras (0 REG, 29 de 29 cobertas), mas não aplicou o processo: faltaram os positivos, a ordem do ATDD, oráculos observáveis e o cuidado com o dado de teste. Ela também questionou pouco a base: levantou 7 pontos em aberto, contra 25 da revisão estática. Dos 49 cenários, 3 ideias foram aproveitadas e nenhum cenário entrou sem mudança.

## Verificação INVEST

Legenda: ✓ atende · ⚠ atende com ressalva (explicada na coluna Observação).

| ID    | I   | N   | V   | E   | S   | T   | Observação                                                                                      |
| ----- | --- | --- | --- | --- | --- | --- | ----------------------------------------------------------------------------------------------- |
| US-01 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | O bloqueio (RN27) só pode ser testado com conta descartável                                     |
| US-02 | ✓   | ✓   | ✓   | ✓   | ✓   | ⚠   | T: a regra da senha diverge entre a spec e o site (SC-01)                                       |
| US-03 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | Critérios da spec v5 (passo 6); só com conta descartável                                        |
| US-04 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | —                                                                                               |
| US-05 | ✓   | ✓   | ✓   | ✓   | ⚠   | ✓   | S: busca, ordenação, filtros e paginação juntos; dividir se crescer. E e T resolvidos pela spec |
| US-06 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | —                                                                                               |
| US-07 | ✓   | ✓   | ✓   | ✓   | ✓   | ⚠   | T: badge ambíguo (RE-17); o desconto foi definido pela spec (RE-18)                             |
| US-08 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende de um carrinho com itens (US-07); resolvido preparando o carrinho nos testes         |
| US-09 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende do checkout (US-08). S: já é o resultado da divisão do pagamento em duas histórias   |
| US-10 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende do checkout (US-08)                                                                  |
| US-11 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende de um pedido concluído. E e T resolvidos pela spec                                   |
| US-12 | ✓   | ✓   | ⚠   | ✓   | ✓   | ✓   | V: fora do foco de pagamento do projeto. E e T resolvidos pela spec                             |

**Resultado (atualizado no passo 6):** 4 histórias atendem a todos os critérios (US-01, US-03, US-04 e US-06). A ressalva mais comum agora é **I (independente)**, em 4 histórias, por dependência do fluxo de compra. Só 2 histórias têm ressalva em **T (testável)** (US-02 e US-07), contra 6 no passo 3: a spec v5 respondeu o que faltava para testar US-03, US-05, US-11 e US-12. Como diz o CTFL, se não se sabe como testar uma história, ela ainda não está clara.
