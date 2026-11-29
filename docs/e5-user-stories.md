# E5 – User stories

User stories do Toolshop escritas no formato do CTFL 4.0 (seção 4.5.1), a partir das regras RN01–RN29 de [`e0-exploracao.md`](e0-exploracao.md) e da revisão estática em [`e5-casos-de-teste.md`](e5-casos-de-teste.md) (achados RE-xx).

O Toolshop não tem user stories oficiais: estas foram escritas a partir do comportamento observado. Elas não acrescentam regras: o que não foi observado aparece como **"a observar"** e só vira regra depois da exploração (passo 14 da E5).

## Como ler

Cada história segue os **3C** do CTFL:

- **Cartão:** "Como [ator], quero [meta], para [valor]".
- **Conversação:** pontos que precisam de conversa, com os achados da revisão estática (RE-xx).
- **Confirmação:** condições de alto nível para aceitar a história. Os critérios de aceite detalhados (tabela de regras + Given/When/Then) ficam no passo 4.

Atores: **visitante** (sem login), **cliente** (logado com conta própria) e **convidado** (compra sem conta).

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

### US-03 – Trocar e recuperar a senha

**Cartão:** Como cliente, quero trocar minha senha e recuperá-la quando esquecer, para manter o acesso à conta com segurança.

**Conversação:**

- Não há RN observada: as regras saem da exploração (RE-24).
- A tela de perfil tem senha atual, nova senha e confirmação. A recuperação fica em `/auth/forgot-password`.
- A autenticação em dois fatores (2FA/TOTP) também fica no perfil, mas está **fora** desta história.

**Confirmação (a observar):**

- A troca exige a senha atual correta.
- A nova senha segue as regras do registro (RN06) e precisa ser igual à confirmação.
- Depois da troca, o login funciona com a nova senha.
- A recuperação mostra uma mensagem sem revelar se o e-mail existe.

### US-04 – Falar com a loja

**Cartão:** Como visitante, quero enviar uma mensagem para a loja, para tirar dúvidas antes de comprar.

**Conversação:**

- Espaços contam para o mínimo de 50 caracteres? Quais os limites do anexo? Qual a mensagem de sucesso (RE-15)?

**Confirmação:**

- Com nome, sobrenome, e-mail, assunto e mensagem preenchidos, a mensagem é enviada (RN07).
- Cada campo vazio mostra a sua mensagem (RN07).
- Mensagem com menos de 50 caracteres é rejeitada (RN08).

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

### US-06 – Ver um produto e favoritar

**Cartão:** Como visitante, quero ver os detalhes de um produto e escolher a quantidade, para decidir a compra; como cliente, quero favoritar produtos para voltar a eles depois.

**Conversação:**

- Na página do produto, digitar 0 bloqueia ou volta para 1, como no carrinho (RE-16)?

**Confirmação:**

- A quantidade fica entre 1 e 99; acima de 99, vira 99 com aviso (RN09).
- Produto sem estoque não pode ir ao carrinho (RN10).
- Favoritar sem login mostra o aviso de não autorizado; logado, o produto vai para os favoritos (RN11).

### US-07 – Montar o carrinho

**Cartão:** Como visitante ou cliente, quero adicionar produtos ao carrinho e ajustar as quantidades, para ver quanto vou pagar antes do checkout.

**Conversação:**

- O badge mostra a soma das quantidades ou o número de produtos distintos (RE-17)?
- Existe desconto, imposto ou frete no total (RE-18)?

**Confirmação:**

- Adicionar um produto mostra o aviso e atualiza o badge (RN12).
- Preço da linha = quantidade × preço unitário; total = soma das linhas (RN13).
- Quantidade 0 ou negativa volta para 1; acima de 99 vira 99 (RN29).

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

### US-11 – Consultar as faturas

**Cartão:** Como cliente, quero consultar as faturas dos meus pedidos, para conferir o que comprei e quanto paguei.

**Conversação:**

- Não há RN observada (RE-24). Na E0 foram mapeados: a lista paginada em My invoices e, na API, número da fatura, subtotal, total, status e linhas (preço unitário, quantidade, preço com desconto, percentual de desconto).
- Quando a fatura é criada (RE-19)? Quando há desconto (RE-18)?
- **Dependência:** precisa de um pedido concluído (US-08 + US-09 ou US-10).

**Confirmação (a observar):**

- Um pedido concluído aparece na lista de faturas.
- A fatura mostra os mesmos itens, quantidades e total do carrinho pago.
- Total da fatura = soma das linhas, considerando o desconto quando houver.

### US-12 – Alugar um equipamento

**Cartão:** Como visitante ou cliente, quero alugar um equipamento pesado por hora, para usar sem precisar comprar.

**Conversação:**

- Não há RN e a área não foi verificada na E0 (RE-24). Foram mapeados só três equipamentos (Excavator, Bulldozer, Crane), aluguel por hora e a ausência de seletor de quantidade.
- Como se informa a duração? O aluguel passa pelo mesmo carrinho e checkout?

**Confirmação (a observar):**

- Cada equipamento mostra o preço por hora.
- O aluguel vai para o carrinho com a duração escolhida, e o total = horas × preço por hora.

## Verificação INVEST

Legenda: ✓ atende · ⚠ atende com ressalva (explicada na coluna Observação).

| ID    | I   | N   | V   | E   | S   | T   | Observação                                                                                    |
| ----- | --- | --- | --- | --- | --- | --- | --------------------------------------------------------------------------------------------- |
| US-01 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | O bloqueio (RN27) só pode ser testado com conta descartável                                   |
| US-02 | ✓   | ✓   | ✓   | ✓   | ✓   | ⚠   | T: senha sem conjunto de caracteres inválidos definido (RE-11)                                |
| US-03 | ✓   | ✓   | ✓   | ⚠   | ✓   | ⚠   | E e T: sem regras observadas; dependem da exploração                                          |
| US-04 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | —                                                                                             |
| US-05 | ✓   | ✓   | ✓   | ⚠   | ⚠   | ⚠   | S: busca, ordenação, filtros e paginação juntos; dividir se crescer. E e T: regras a observar |
| US-06 | ✓   | ✓   | ✓   | ✓   | ✓   | ✓   | —                                                                                             |
| US-07 | ✓   | ✓   | ✓   | ✓   | ✓   | ⚠   | T: badge e desconto ambíguos (RE-17, RE-18)                                                   |
| US-08 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende de um carrinho com itens (US-07); resolvido preparando o carrinho nos testes       |
| US-09 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende do checkout (US-08). S: já é o resultado da divisão do pagamento em duas histórias |
| US-10 | ⚠   | ✓   | ✓   | ✓   | ✓   | ✓   | I: depende do checkout (US-08)                                                                |
| US-11 | ⚠   | ✓   | ✓   | ⚠   | ✓   | ⚠   | I: depende de um pedido concluído. E e T: regras a observar                                   |
| US-12 | ✓   | ✓   | ⚠   | ⚠   | ✓   | ⚠   | V: fora do foco de pagamento do projeto. E e T: área não verificada; regras a observar        |

**Resultado:** 3 histórias atendem a todos os critérios (US-01, US-04 e US-06). As ressalvas mais comuns são **T (testável)**, em 6 histórias (US-02, US-03, US-05, US-07, US-11 e US-12), e **I (independente)**, em 4, por dependência do fluxo de compra. As ressalvas de T apontam exatamente o que a exploração precisa responder: elas apontam exatamente o que a exploração precisa responder. Como diz o CTFL, se não se sabe como testar uma história, ela ainda não está clara.
