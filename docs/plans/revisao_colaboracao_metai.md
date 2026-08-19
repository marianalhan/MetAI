# Revisao de colaboracao MetAI

Data: 2026-08-19

Este documento registra o estado verificado apos a sincronizacao feita pela colaboradora e serve como handoff para continuar o trabalho no MetAI.

## Confirmado no remoto

- O commit `60bcce2` esta em `origin/main`.
- O checkout local foi reconstruido a partir de `origin/main` e esta alinhado com esse commit.
- O workflow n8n esta versionado em `workflows/n8n-metai.json`.
- O JSON do n8n foi parseado localmente com sucesso:
  - Nome: `MetAI - Master Multi-Agent Pipeline & Subworkflows`
  - Nodes: 9
  - Conexoes principais: 8
- Em 2026-08-19, o arquivo `workflows/n8n-metai.json` foi corrigido e importado com sucesso via CLI do n8n em ambiente local isolado.
- Existem no repo:
  - `.tasks.html`
  - `docs/PRINCIPLES.md`
  - `docs/TEMPLATES_LIBRARY.md`
  - `docs/plans/implementation_plan.md`
  - `docs/plans/security_review.md`
  - `docs/plans/task.md`
  - `docs/plans/walkthrough.md`
  - `src/app/api/mcp/route.ts`
  - `src/lib/email.ts`
  - `src/lib/rate-limit.ts`
  - `supabase/migrations/20260819_agent_pipeline.sql`
- O projeto principal segue sendo uma aplicacao Next.js com Supabase e uma esteira multiagente.
- `npm install` rodou localmente com sucesso apos liberar rede.
- `npm run build` rodou localmente com sucesso, gerando 13 rotas.

## Observacoes do build local

- Build executado em 2026-08-19 com `npm run build`.
- Resultado: sucesso.
- Rotas geradas: 13.
- Warning observado: Next.js inferiu um workspace root acima do projeto porque existe outro `package-lock.json` fora do repo. Isso nao quebrou o build, mas pode ser silenciado configurando `outputFileTracingRoot` em `next.config.ts` se necessario.

## Pontos que ainda precisam revisao

Alguns documentos ainda mencionam `MetaFlow` e conceitos que podem ou nao pertencer ao MetAI atual. Eles podem ser reaproveitados, mas precisam de curadoria de produto antes de virar fonte oficial.

- `docs/PRINCIPLES.md`
- `docs/TEMPLATES_LIBRARY.md`
- `docs/plans/implementation_plan.md`
- `docs/plans/security_review.md`
- `docs/plans/task.md`
- `docs/plans/walkthrough.md`

## Risco de seguranca pendente

A migration `supabase/migrations/20260815_init.sql` habilita RLS, mas contem policies permissivas demais para producao, incluindo:

- `WITH CHECK (true)` para inserts/updates em tabelas sensiveis.
- `USING (true)` para leitura ampla.
- `USING (auth.jwt() ->> 'role' IN ('staff', 'admin') OR true)` em update de tickets.

Antes de deploy publico, as policies precisam ser endurecidas e testadas com usuarios cliente, staff e admin.

Atualizacao em 2026-08-19: foi adicionada a migration `supabase/migrations/20260819_rls_hardening.sql` para substituir as policies abertas por regras explicitas de cliente, staff e admin. Ainda falta aplicar em um projeto Supabase real e testar com usuarios de cada papel.

## Vulnerabilidades npm pendentes

`npm install` reportou 3 vulnerabilidades high severity. `npm audit --omit=dev` aponta:

- `postcss <=8.5.22`, via `next`.
- `sharp <0.35.0`, via `next`.

O fix automatico sugerido pelo npm e `npm audit fix --force`, mas ele atualizaria para Next.js 16.x, que e breaking change. Nao aplicar automaticamente sem uma tarefa especifica de upgrade.

## Pendencias explicitas

1. Configurar as credenciais Gemini na instancia n8n real e associar aos quatro nodes de IA.
2. Trocar `http://localhost:3000` pelas URLs acessiveis pela instancia n8n, se ela rodar fora da mesma maquina/container do app.
3. Disparar um payload real no webhook `POST /webhook/metai-agent-trigger` e validar a execucao ponta a ponta ate o callback do MetAI.
4. Documentar variaveis e credenciais necessarias para n8n sem incluir segredos.
5. Revisar e adaptar documentos que ainda mencionam MetaFlow.
6. Aplicar `supabase/migrations/20260819_rls_hardening.sql` em um projeto Supabase real e testar acesso por cliente, staff e admin.
7. Planejar upgrade controlado do Next.js para resolver vulnerabilidades transitivas.
8. Configurar CI para rodar `npm run build` e `npm run validate:n8n` em todo push/PR.
