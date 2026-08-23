# Insumo temporário — readiness e rollout

> **Não canônico:** este arquivo não é o backlog comercial nem determina o progresso do produto. Seus itens serão migrados para o futuro roadmap interativo e este arquivo será removido naquele PR.

## Bloqueadores externos

- [ ] **Provisionar Resend no Vercel Marketplace.** Decisão de 2026-08-19: adiado até haver domínio personalizado do MetAI. A conta possui `all-flow.app`, mas ele não foi reutilizado sem autorização explícita. Ao retomar: instalar `resend/resend-email`, selecionar região, verificar DNS, definir `RESEND_FROM_EMAIL` e ativar `METAI_EMAIL_DELIVERY_ENABLED=true` somente depois de um envio de staging.
- [ ] Conectar o projeto Vercel ao repositório GitHub `marianalhan/MetAI`; a tentativa automática falhou por permissão.
- [ ] Configurar Asaas Sandbox e cadastrar o webhook `/api/webhooks/asaas` com token dedicado.
- [ ] Habilitar OAuth 2.1 e DCR no Supabase staging, migrar JWT para assinatura assimétrica e validar PKCE/refresh/revogação.
- [ ] Criar o bucket privado `metai-private` e aplicar a migration de produção.
- [ ] Depois do primeiro deploy de staging, substituir a URL local em `.codex/config.toml` pela URL HTTPS estável do MCP e executar `codex mcp login metai`.
- [ ] Criar monitor de disponibilidade para o MCP HTTPS. Mesmo após o deploy, manter `required = false` até existir runbook de incidente e teste comprovando que uma falha do MCP não bloqueia o acesso ao projeto.
- [ ] Atualizar Next.js 15.5 para Next.js 16 em tarefa dedicada. `npm audit --omit=dev` reporta três vulnerabilidades altas transitivas em `postcss`/`sharp`; o reparo disponível instala Next 16.3.1 e é breaking, portanto não foi aplicado automaticamente nesta migração arquitetural.

## Gates de produção

- [ ] MCP aprovado no Inspector e em um login real do Codex Desktop.
- [ ] Validação do motor R contra `metafor`.
- [ ] Um ciclo E2E interno sem dados identificáveis.
- [ ] Retenção, backup e política de reatribuição aprovados.
- [ ] Revisar o registro de código morto após pelo menos um ciclo estável.

## Segurança a migrar

- [ ] Validar em staging que JWT, RLS e papéis impedem acesso cross-tenant e escalada de privilégios.
- [ ] Substituir rate limiting em memória por controle persistente ou equivalente antes de expor rotas sensíveis.
- [ ] Validar autenticação bearer/OAuth do MCP, revogação e escopo de todas as ferramentas de escrita.
- [ ] Sanitizar e tratar como não confiáveis textos e metadados extraídos de documentos enviados por clientes.

## Operação multiagente

- [ ] **DOCS-DELIVERY-OPS — Criar skill compartilhada de operação de entregas.** Padronizar o revezamento sequencial entre Codex, Claude e Gemini/Antigravity com backlog, branch, worktree exclusiva, Draft PR, handoff, checks e gates de deploy, sem alterar código de produto.
