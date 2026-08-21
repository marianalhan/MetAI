# Configuração local do MetAI

Este guia parte de um clone existente do repositório oficial. Não reinicialize o Git e não crie outro repositório para executar o projeto.

## Requisitos

- Node.js 22 ou superior.
- npm compatível com o `package-lock.json`.
- Um projeto Supabase de desenvolvimento ou staging para testar fluxos reais.

## Instalação

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Preencha `.env.local` localmente. Nunca cole valores reais em Issues, PRs, chats de IA ou arquivos versionados.

## Serviços

### Supabase

O Supabase fornece banco, autenticação, RLS e Storage privado. Aplique migrations somente em ambiente identificado e revise o diff antes de qualquer `db push`. O bucket esperado é `metai-private`.

### Asaas

Use o Sandbox até os fluxos de criação do checkout, webhook idempotente, expiração e cancelamento passarem no staging. O navegador nunca confirma pagamento diretamente.

### MCP

Em desenvolvimento, o endpoint é `http://localhost:3000/api/mcp`. Conexões locais devem permanecer opcionais no bootstrap do cliente de IA; uma porta offline não pode impedir a abertura do projeto.

### E-mail

Envios permanecem desativados enquanto não houver recurso Resend e domínio verificado. Nesse estado, mensagens ficam pendentes na outbox; não existe simulação de sucesso.

## Verificação obrigatória

```bash
npm test
npm run typecheck
npm run build
```

Para a ferramenta de roadmap:

```bash
cd tools/roadmap-generator
node --test tests/kit.test.mjs
node validate-roadmap.mjs examples/b2c-simple
```

## GitHub

Nunca trabalhe diretamente na `main`. Abra uma Issue técnica, crie um branch curto, publique um PR com evidências e faça merge somente depois dos checks previstos em `CONTRIBUTING.md`.
