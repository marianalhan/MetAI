# 🚀 Guia de Configuração e Conexão CLI / MCP: MetAI

Este guia fornece o passo a passo exato para conectar o repositório **GitHub**, o banco de dados **Supabase** (via CLI e MCP) e realizar o deploy contínuo na **Vercel**.

---

## 1. 🐙 Conectar e Criar Repositório no GitHub (via GitHub CLI `gh`)

Se você já possui o GitHub CLI (`gh`) instalado e autenticado na sua máquina:

```bash
# 1. Inicializar o repositório Git local
git init
git add .
git commit -m "feat: initial commit - MetAI client acquisition & 7-day meta-analysis platform"

# 2. Criar repositório remoto no seu GitHub (público ou privado) e fazer o primeiro push
gh repo create MetAI --public --source=. --remote=origin --push
```

> **Se o GitHub CLI ainda não estiver autenticado:**  
> Execute `gh auth login` e siga as instruções no navegador ou terminal.

---

## 2. ⚡ Conectar o Supabase (CLI & MCP)

O script SQL com todo o schema (tabelas de tickets, fases do Kanban, entregáveis, RLS e dados iniciais) está pronto em:  
[`supabase/migrations/20260815_init.sql`](file:///Users/marianahan/MetAI/supabase/migrations/20260815_init.sql).

### Opção A: Aplicar via Supabase Dashboard (Mais Rápido)
1. Acesse [database.new](https://database.new) e crie um novo projeto Supabase.
2. Vá em **SQL Editor** no menu lateral.
3. Copie o conteúdo de [`supabase/migrations/20260815_init.sql`](file:///Users/marianahan/MetAI/supabase/migrations/20260815_init.sql) e clique em **Run**.
4. Vá em **Project Settings > API** e copie:
   - `Project URL`
   - `anon public key`
5. Crie um arquivo `.env.local` na raiz do projeto:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
   ```

### Opção B: Conectar via Supabase CLI
```bash
# 1. Login no Supabase CLI
npx supabase login

# 2. Conectar ao seu projeto remoto
npx supabase link --project-ref <SEU_PROJECT_REF>

# 3. Aplicar as migrações SQL automaticamente
npx supabase db push
```

### Opção C: Conectar via MCP (Model Context Protocol)
Para que o agente AI consiga interagir diretamente com o seu Supabase (rodar queries, inspecionar tabelas e gerar relatórios), você pode adicionar o MCP do Supabase nas configurações do Antigravity / IDE:

```json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": [
        "-y",
        "@supabase/mcp-server",
        "--project-ref",
        "<SEU_PROJECT_REF>",
        "--api-key",
        "<SUA_SERVICE_ROLE_KEY>"
      ]
    }
  }
}
```

---

## 3. ▲ Conectar e Fazer Deploy na Vercel (via Vercel CLI)

1. Instale e autentique a Vercel CLI:
   ```bash
   npx -y vercel login
   ```

2. Vincule o projeto e realize o deploy:
   ```bash
   # Vincular o projeto
   npx vercel link

   # Enviar variáveis de ambiente para a Vercel
   npx vercel env add NEXT_PUBLIC_SUPABASE_URL
   npx vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

   # Fazer deploy de produção
   npx vercel --prod
   ```

Ou conecte diretamente o repositório GitHub criado no passo 1 através do painel [vercel.com/new](https://vercel.com/new) para ter deploys automáticos a cada `git push`.

---

## 4. 💻 Rodar Localmente em Modo de Desenvolvimento

O projeto já conta com persistência em cache local e simuladores interativos de pagamento PIX e cartão, funcionando perfeitamente mesmo antes de você configurar as chaves do Supabase:

```bash
# Iniciar o servidor de desenvolvimento
npm run dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

- **Alternador de Perfil**: No canto inferior direito da tela, você encontrará o seletor flutuante para testar como **Médico/Cliente** (fazer pedidos, ver SLA e baixar entregáveis) ou como **Equipe Científica** (gerenciar o pipeline CRM Kanban, avançar fases e anexar arquivos).
