# web-admin-console — Presencia Admin Panel

Painel administrativo interno da plataforma **Presencia**. Permite gerenciar clientes, usuários internos, cupons de desconto e visualizar logs de operações em tempo real.

Construído com Next.js 15 App Router, autenticação via Firebase e arquitetura DDD.

---

## Stack

| Camada              | Tecnologia                              |
| ------------------- | --------------------------------------- |
| Framework           | Next.js 15 (App Router, Server Actions) |
| Linguagem           | TypeScript 5                            |
| Estilização         | Tailwind CSS v4, Radix UI, shadcn/ui    |
| Animações           | Framer Motion                           |
| Gráficos            | Recharts                                |
| Autenticação        | Firebase Admin SDK                      |
| Banco de dados      | Firestore (Firebase)                    |
| Validação de schema | Zod                                     |
| Formulários         | React Hook Form                         |
| Runtime             | Node.js 20 / Edge (middleware)          |
| Container           | Docker (multi-stage, standalone)        |

---

## Arquitetura

O projeto segue **Domain-Driven Design (DDD)** com separação estrita de camadas:

```
src/
├── api/
│   ├── domain/          # Entidades e interfaces de repositório
│   ├── application/     # Use cases e DTOs
│   ├── infrastructure/  # Implementações (Firestore, Firebase Auth, mocks)
│   └── presentation/    # ViewModels e transformações de UI
├── actions/             # Server Actions (ponto de entrada do cliente)
├── app/                 # Rotas Next.js (App Router)
├── config/              # Validação de variáveis de ambiente (Zod)
└── lib/                 # Utilitários, componentes compartilhados, auth
```

Regra de dependência: `domain ← application ← infrastructure ← presentation ← actions ← app`.

---

## Módulos e Permissões

| Módulo    | ADMIN | SUPPORT | BILLING |
| --------- | :---: | :-----: | :-----: |
| Dashboard |   ✓   |    —    |    ✓    |
| Clientes  |   ✓   |    ✓    |    —    |
| Usuários  |   ✓   |    —    |    —    |
| Cupons    |   ✓   |    —    |    ✓    |
| Logs      |   ✓   |    ✓    |    —    |

Roles são definidas como custom claims no Firebase: `INTERNAL_ADMIN`, `INTERNAL_SUPPORT`, `INTERNAL_BILLING`.

---

## Pré-requisitos

- **Node.js** 20+
- **npm** 10+
- **Projeto Firebase** com Firestore e Authentication habilitados
- Service account com permissões de Admin SDK

---

## Configuração

### 1. Clone e dependências

```bash
git clone https://github.com/useagendaflow/web-admin-console.git
cd web-admin-console
npm install
```

### 2. Variáveis de ambiente

Copie o arquivo de exemplo e preencha com as credenciais do seu projeto:

```bash
cp .env.example .env
```

| Variável                               | Obrigatória | Descrição                                                                                        |
| -------------------------------------- | :---------: | ------------------------------------------------------------------------------------------------ |
| `FIREBASE_PROJECT_ID`                  |      ✓      | ID do projeto Firebase                                                                           |
| `FIREBASE_CLIENT_EMAIL`                |      ✓      | E-mail da service account                                                                        |
| `FIREBASE_PRIVATE_KEY`                 |      ✓      | Chave privada da service account                                                                 |
| `FIREBASE_WEB_API_KEY`                 |      ✓      | Web API Key (envio de e-mail de reset)                                                           |
| `WEB_PRESENCIA_URL`                    |      ✓      | URL do app web (redirect pós-login/logout)                                                       |
| `API_PRESENCIA_URL`                    |      —      | URL da API (tenants); usa mock quando ausente                                                    |
| `DEV_AUTH_BYPASS`                      |      —      | `true` para bypassar auth em desenvolvimento                                                     |
| `CLOUDINARY_API_KEY`                   |      ✓      | Upload/exclusão de imagens (módulo Artigos)                                                      |
| `CLOUDINARY_API_SECRET`                |      ✓      | Upload/exclusão de imagens (módulo Artigos)                                                      |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`    |      ✓      | Cloud name da conta Cloudinary do projeto                                                        |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` |      -      | Preset de upload sem assinatura (client-side)                                                    |
| `ADMIN_SCOPE_SECRET`                   |      -      | Assina o escopo do cliente Enterprise (≥ 32 caracteres); sem ele só a equipe da plataforma entra |
| `CRON_SECRET`                          |      -      | Segredo da varredura de PDFs de formulários (≥ 32 caracteres); sem ele a rota fica desligada     |

> `NEXT_PUBLIC_APP_VERSION` é injetado automaticamente a partir do `package.json` em build time — não precisa ser definido manualmente.

### 3. Desenvolvimento

```bash
npm run dev
```

O servidor sobe em `http://localhost:3000`. Em modo de desenvolvimento, defina `DEV_AUTH_BYPASS=true` no `.env` para acessar o painel sem autenticação Firebase (sessão mock `INTERNAL_ADMIN`).

---

## Scripts

| Comando             | Descrição                                                |
| ------------------- | -------------------------------------------------------- |
| `npm run dev`       | Servidor de desenvolvimento                              |
| `npm run build`     | Build de produção                                        |
| `npm run start`     | Inicia o build de produção localmente                    |
| `npm run typecheck` | Verificação de tipos TypeScript                          |
| `npm run lint`      | Lint com ESLint                                          |
| `npm run commit`    | Commit interativo com Commitizen                         |
| `npm run release`   | Bump de versão e geração de CHANGELOG (standard-version) |

---

## Docker

Build multi-stage otimizado com output `standalone` do Next.js:

```bash
# Build
docker build -t web-admin-console .

# Run
docker run -p 3000:3000 --env-file .env web-admin-console
```

A imagem final usa um usuário não-root (`nextjs`) e não inclui `node_modules` — apenas os artefatos necessários para produção.

---

## CI/CD

### CI (`/.github/workflows/CI.yml`)

Dispara em push/PR para `main` e `develop`:

1. **Type Check** — `tsc --noEmit`
2. **Build** — `next build`
3. **Release** _(apenas em push para `main`)_ — bump de versão e push das tags via `standard-version`

### CD (`/.github/workflows/CD.yml`)

Dispara após CI bem-sucedido na `main`:

1. Build e push da imagem Docker para o GitHub Container Registry (GHCR)
2. Deploy na VPS via SSH — atualiza a tag da imagem no `.env` do compose e recria o container
3. Healthcheck em `APP_HEALTH_URL` — em caso de falha, faz rollback automático para a tag anterior

#### Secrets necessários no repositório

| Secret         | Descrição                                                          |
| -------------- | ------------------------------------------------------------------ |
| `VPS_HOST`     | Endereço IP ou hostname da VPS                                     |
| `VPS_USER`     | Usuário SSH                                                        |
| `VPS_SSH_KEY`  | Chave privada SSH                                                  |
| `ADMIN_DOMAIN` | Domínio do painel admin em produção (ex: `admin.presencia.com.br`) |

> `GITHUB_TOKEN` é provido automaticamente pelo Actions — não é necessário configurar um secret separado para o GHCR.

---

## Autenticação

O fluxo de login é gerenciado pelo `web-presencia`. Após autenticação, o usuário é redirecionado para `/api/auth/callback?token=<firebase-id-token>`, onde o token é verificado, a role é validada e uma sessão HTTP-only é criada.

O middleware valida o cookie em todas as rotas protegidas antes de atingir qualquer Server Component ou Action.

---

## Plano Enterprise: formulários direto no admin

O cliente do plano **Enterprise** (plano de produto, que não se troca pela tela de Clientes) é levado pelo web-presencia direto a este admin, na aba **Formulários**, e não vê mais nada além disso.

- **Entrada:** o web-presencia manda o ID token para `/sso-callback` (igual ao Kontal e à Ouvidoria). O callback verifica o token e, como a pessoa não tem papel de plataforma, pergunta à api-presencia (`GET /auth/tenants`, com o token dela) se há vínculo ativo num tenant de plano `enterprise` (tenant de teste nunca conta). Se sim, grava o cookie de sessão e o cookie `admin_scope`, assinado (HMAC-SHA256, segredo `ADMIN_SCOPE_SECRET`) com o `uid`, o tenant e a validade do token; sem plano Enterprise, ou se a consulta falhar, ninguém entra.
- **Sessão:** o papel é `TENANT_FORMS` (existe só aqui; não é papel de plataforma e não vai à api-presencia). Um cookie de escopo de outra pessoa, vencido ou adulterado não vale.
- **O que vê:** só **Formulários**, e só os do próprio tenant, de qualquer autor da equipe dele. O formulário novo é sempre do tenant dele, mesmo que o navegador mande outro `tenantId`; a marca e o domínio mostrados são os dele. Artigos, Cupons, Ouvidoria e as demais telas redirecionam para Formulários, e as ações delas recusam o papel.
- **Marca:** o formulário usa `form_brands/{tenantId}`, com o id do tenant na api-presencia. Crie o documento (e o domínio em `/forms/dominios`) para o tenant ficar com o visual dele; sem ele a página pública usa a marca da Presencia.

---

## PDF na tela final dos formulários

O editor de formulários aceita um PDF (só PDF, até 10 MB) que vira o botão de download da tela final. O arquivo é público para quem tiver o link.

- **Envio:** direto do navegador ao Cloudinary, no mesmo preset das imagens, na pasta `presencia/forms/{tenant}` e com a etiqueta `forms-pending`. **O preset precisa aceitar o formato `pdf`** (Allowed formats), e a conta precisa permitir a entrega de PDF (Settings > Security > Restricted media types).
- **Ao salvar o formulário:** a etiqueta sai (o arquivo passa a ser do formulário) e o PDF substituído ou removido é apagado na hora, a menos que outro formulário o use. Trocar ou remover um PDF recém-enviado e ainda não salvo também o apaga na hora.
- **Varredura de órfãos:** PDFs enviados e nunca salvos são apagados depois de 2 horas por `POST /api/cron/forms-files` (`Authorization: Bearer ${CRON_SECRET}`), chamado a cada 30 minutos pelo workflow `forms-files-sweep.yml`. Configure os secrets `ADMIN_URL` (ex.: `https://admin.presencia.com.br`) e `CRON_SECRET` no repositório, e o mesmo `CRON_SECRET` no servidor.

---

## Mensagem personalizada do WhatsApp na tela final

Na seção "Tela final" do editor, o checkbox **Mensagem personalizada (WhatsApp)** troca o link de redirecionamento por `https://wa.me/` (já preenchido) mais o número do responsável do tenant, e abre o texto da mensagem. Digitar `/` no texto abre o menu de variáveis: a saudação (bom dia, boa tarde ou boa noite, pelo horário de Brasília) e a resposta de qualquer pergunta do formulário, exceto CPF, CNPJ e o aceite da LGPD. A mensagem é gravada com marcadores (`{{saudacao}}`, `{{id da pergunta}}`) e validada ao salvar: exige o número do WhatsApp e só aceita perguntas que existem. Quem monta o link final é o forms-presencia, com as respostas da pessoa.

---

## Firestore

Este projeto compartilha o mesmo projeto Firebase (`api-agendaflow`) com o `news-presencia`. Os índices da coleção `articles` são espelhados em `firestore.indexes.json` nos dois repositórios: `news-presencia` é a fonte primária (dono do domínio de artigos), e este arquivo deve ser mantido em sincronia manualmente sempre que um novo índice de `articles` for adicionado lá. `firebase deploy --only firestore:indexes` é destrutivo, ele remove do projeto qualquer índice que não esteja declarado no arquivo do repositório de onde o deploy é feito, então rodar esse comando aqui sem espelhar os índices apagaria os do `news-presencia`.

---

## Observabilidade

Erros em Server Actions são automaticamente persistidos no Firestore sob `logs/{correlationId}/entries` com `level: error`, `module`, `message`, `context` e `timestamp`. O `correlationId` é gerado por request no middleware e propagado via header `x-correlation-id`.
