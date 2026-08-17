# Tokyo Bears — Painel de Atividade

Sistema de controle de atividade comercial do time Tokyo Bears: registro diário de ligações e reuniões por assessor, metas com pace por dias úteis, visão consolidada para o líder (master) e importação de captação a partir do Google Sheets.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **SQLite** + Prisma ORM (arquivo local `prisma/dev.db`)
- **NextAuth** (login com usuário/senha, hash bcrypt)
- **Tailwind CSS** (tema neon Tokyo Bears)
- **Google Sheets API** via conta de serviço (`googleapis`)
- **node-cron** para sincronização automática diária

## Setup

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar o `.env`

Copie `.env.example` para `.env` e ajuste:

```bash
cp .env.example .env
```

| Variável | Descrição |
| --- | --- |
| `DATABASE_URL` | Caminho do SQLite (padrão já funciona) |
| `NEXTAUTH_SECRET` | Segredo de sessão — gere um valor forte (ex.: `openssl rand -base64 32`) |
| `NEXTAUTH_URL` | URL local, `http://localhost:3000` |
| `GOOGLE_SHEETS_CREDENTIALS_PATH` | Caminho do JSON da conta de serviço |
| `GOOGLE_SHEETS_ID` | ID da planilha (trecho entre `/d/` e `/edit` na URL) |
| `GOOGLE_SHEETS_TAB` | Nome da aba com os dados de captação |
| `GOOGLE_SHEETS_COL_NOME` / `_BRUTA` / `_LIQUIDA` | Letras das colunas de nome, captação bruta e líquida |
| `GOOGLE_SHEETS_PRIMEIRA_LINHA` | Primeira linha de dados (2 = pula cabeçalho) |
| `SHEETS_SYNC_CRON` | Agenda da sincronização automática (padrão: 19h, seg–sex). Deixe vazio para desativar |

### 3. Criar o banco e o usuário master

```bash
npx prisma migrate dev --name init
```

```bash
npx prisma db seed
```

O seed cria:

- Usuário **master** → login `master`, senha `tokyobears123` (**troque depois**)
- Metas padrão por nível (placeholders — edite no painel do master)

### 4. Rodar

```bash
npm run dev
```

Acesse http://localhost:3000.

## Uso

- **Assessores** criam conta em `/cadastro`, escolhendo o nível (Júnior/Pleno/Sênior), que define as metas iniciais. Cada assessor vê e edita apenas os próprios registros diários; a meta é somente leitura.
- **Master** loga com o usuário do seed e vê o dashboard consolidado (ordenado do mais atrasado ao mais adiantado), o detalhe de cada assessor, edita metas individuais e as metas padrão por nível.
- **Registro diário**: ligações, reuniões marcadas, reuniões realizadas, bolo, horário de início e desistências. Salvar duas vezes no mesmo dia atualiza o registro.
- **Pace**: calculado sobre dias úteis (seg–sex). Mostra o esperado até hoje, a diferença e quanto falta por dia útil restante para bater a meta.

## Integração com Google Sheets

1. Crie um projeto no [Google Cloud Console](https://console.cloud.google.com), ative a **Google Sheets API** e crie uma **conta de serviço**.
2. Baixe o JSON de credenciais e salve no caminho apontado por `GOOGLE_SHEETS_CREDENTIALS_PATH` (padrão: `credentials/service-account.json` — a pasta está no `.gitignore`).
3. **Compartilhe a planilha** com o e-mail da conta de serviço (permissão de leitura basta).
4. Preencha `GOOGLE_SHEETS_ID` e as colunas no `.env`.
5. No painel do master, clique em **Sincronizar com Google Sheets**. A correspondência é feita pelo **nome do assessor** (ignorando maiúsculas/minúsculas, acentos e espaços extras). Nomes da planilha sem assessor cadastrado são listados como aviso.
6. Com `SHEETS_SYNC_CRON` definido, a sincronização também roda automaticamente enquanto o servidor estiver ativo.

## Estrutura

```
app/               páginas e rotas de API
components/        componentes React (formulários, tabelas, cards)
lib/               prisma, auth, pace (dias úteis), sheets (sincronização)
prisma/            schema, migrations e seed
instrumentation.ts agendador da sincronização automática
```
