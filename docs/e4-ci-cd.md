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

## Como criar e alterar os secrets

Os workflows leem `USER_EMAIL` e `USER_PASSWORD` dos **GitHub Secrets** do repositório. Os valores são os mesmos do `.env` local. Nos exemplos abaixo, troque `seu-usuario/seu-repositorio` pelo dono e pelo nome do seu repositório.

### Criar pelo site

1. Abra `https://github.com/seu-usuario/seu-repositorio/settings/secrets/actions`
   (ou **Settings** → **Secrets and variables** → **Actions**; a aba Settings só aparece para quem administra o repositório).
2. Na aba **Secrets** (não em **Variables**, que é para valores públicos), clique em **New repository secret**.
3. **Name:** `USER_EMAIL` · **Secret:** o e-mail da conta de teste · **Add secret**.
4. Repita com **Name:** `USER_PASSWORD` · **Secret:** a senha dessa conta.
5. Os dois aparecem em **Repository secrets**.

### Alterar pelo site

Clique no lápis ao lado do secret, cole o valor novo e salve. O valor antigo nunca é exibido, nem para o dono do repositório.

### Criar ou alterar pelo terminal (GitHub CLI)

O mesmo comando cria o secret, ou substitui o valor se ele já existir. Ele pede o valor no terminal: cole e aperte Enter.

```powershell
gh secret set USER_EMAIL -R seu-usuario/seu-repositorio
gh secret set USER_PASSWORD -R seu-usuario/seu-repositorio
```

Para enviar tudo de uma vez a partir do `.env`:

```powershell
gh secret set -f .env -R seu-usuario/seu-repositorio
gh secret delete TEST_ENV -R seu-usuario/seu-repositorio   # o ambiente já vem do workflow
```

Para conferir (mostra só os nomes e a data da última alteração, nunca o valor):

```powershell
gh secret list -R seu-usuario/seu-repositorio
```

### Cuidados

- O nome tem que ser exatamente `USER_EMAIL` e `USER_PASSWORD`: com outro nome, o valor chega vazio e o login válido aparece como _skipped_.
- Cole o valor sem espaço nem quebra de linha no começo ou no fim.
- Não use `gh secret set USER_PASSWORD --body "senha"`: a senha fica salva no histórico do terminal.
- Use só a conta de teste própria, nunca a conta demo nem uma conta pessoal.
- Trocou a senha no Toolshop? Atualize o `.env` e o secret na mesma hora. Três senhas erradas bloqueiam a conta para sempre (RN27), e um secret desatualizado faz o CI errar a senha a cada execução.

## Regra da main (complementa a E1)

- Exigir PR antes do merge (E1)
- Exigir que a checagem **smoke** passe (novo)
- Exigir que a branch esteja atualizada com a `main` (novo)
- Não permitir bypass, nem para administradores (novo: sem isso, o dono do repositório faz merge com o check vermelho)
- Bloquear force push e exigir histórico linear (E1)

## Limitação: Cloudflare no CI

Na primeira execução do PR, o teste de login válido falhou nas 3 tentativas: o login funcionou (a URL foi para `/account`), mas o Cloudflare do Toolshop mostrou a tela **"Performing security verification"** no lugar da área da conta. O site trata o IP de datacenter do GitHub Actions como possível bot. Localmente, com IP residencial, os dois testes passam.

Decisão provisória: no CI (`process.env.CI`), o teste `entra com credenciais válidas` é **pulado** com o motivo no relatório. O smoke do PR continua validando o lint e o login inválido. O login válido segue coberto pela execução local.

O teste não tenta burlar a verificação do Cloudflare: ela é a proteção de um site de terceiros. A solução definitiva é rodar o Toolshop em Docker dentro do próprio CI, com o `docker-compose` oficial da Testsmith e um novo `TEST_ENV=local`. Isso elimina o Cloudflare e também a carga no site público.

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
