# Registro de código morto e quarentena

Nenhum item desta lista deve ser excluído nesta rodada. `status` descreve a situação após a ativação do novo fluxo.

| Caminho/objeto | Justificativa | Substituto | Risco antes da exclusão | Pré-condição de exclusão | Status |
|---|---|---|---|---|---|
| `src/lib/llm.ts` | Inferência web viola a separação de responsabilidades | Conta/modelo do Codex do funcionário | Algum import legado ainda existir | Build e busca de imports limpos após ciclo E2E | Quarentena |
| `src/app/api/pipeline/execute/route.ts` | Executa ciência no backend | MCP + coordenador Codex | Clientes antigos chamarem a rota | Telemetria sem chamadas e rota retornando 410 | Morto após ativação |
| `src/app/api/pipeline/callback/route.ts` | Callback do dispatcher antigo | Rascunhos/revisões MCP | Integração n8n ainda apontar para a rota | n8n formalmente desativado | Morto após ativação |
| `src/pipeline/dispatcher/orchestrator.ts` | Orquestração migra para o Codex | `AGENTS.md` e `.codex/agents/` | Tipos/UI ainda importarem o dispatcher | Zero imports no runtime | Morto após ativação |
| `src/pipeline/agents/picoAgent.ts` | Prompt web legado | agente Codex PICO/busca | Perda de regras úteis | Prompts revisados e aprovados | Morto após migração |
| `src/pipeline/agents/harvesterAgent.ts` | Pode fabricar dados de estudos | agente Codex busca/harvest | Remover antes de preservar critérios válidos | Testes E2E e prompt migrado | Morto após migração |
| `src/pipeline/agents/screeningAgent.ts` | Simulação científica | agente Codex screening | Perda de formato de saída | Schema formal validado | Morto após migração |
| `src/pipeline/agents/extractionAgent.ts` | Simulação científica | agente Codex extração/RoB | Perda de formato de saída | Schema formal validado | Morto após migração |
| `src/pipeline/agents/statisticalAgent.ts` | Inferência web não auditável | agente Codex estatístico + R determinístico | Cálculos antigos dependerem dele | Validação contra `metafor` | Morto após migração |
| `src/pipeline/agents/manuscriptAgent.ts` | Pode produzir referências sintéticas | agente Codex manuscrito | Perda de estrutura editorial | Prompt/schema migrados | Morto após migração |
| `src/pipeline/agents/blueprint.ts` | Contrato preso ao dispatcher antigo | schemas + instruções Codex | Imports transitivos | Zero imports no runtime | Morto após migração |
| `src/components/AgentOrchestratorModal.tsx` | Console web duplica o Codex | inspetor somente leitura | Fluxos internos ainda usarem o modal | Kanban novo aprovado | UI substituída |
| `agentPipelineData` no Kanban/store | Estado local não retomável | `production_runs`/`stage_runs` | Perda de dados locais de demonstração | Staging migrado | UI substituída |
| Auto-Pilot/Executar/movimentação manual | Burla revisão e máquina de estados | comandos Codex + transições MCP | Operação não treinada | Runbook e teste operacional | UI substituída |
| `src/lib/store.tsx` no runtime de produção | LocalStorage e seed demonstrativo | consultas Supabase | Páginas ainda dependerem do contexto | Todas as telas críticas em Supabase | Estado simulado substituído |
| `src/components/RoleSwitcher.tsx` em produção | Permite simular papel | sessão Supabase | QA local depender dele | Permanecer somente em development | Estado simulado substituído |
| blocos atuais de `src/app/checkout/page.tsx` | PIX/cartão simulados | Asaas Checkout hospedado | Regressão visual | Sandbox aprovado | Estado simulado substituído |
| conteúdo antigo de `src/app/api/mcp/route.ts` | JSON-RPC parcial, sem initialize/OAuth | SDK MCP Streamable HTTP | Clientes antigos | Inspector aprovado | Implementação substituída |
| conteúdo atual de `src/lib/supabase.ts` | Mock e cliente único | clientes browser/servidor explícitos | Imports amplos | Migração incremental completa | Implementação substituída |
| `src/lib/rate-limit.ts` | Memória de processo não é distribuída | controle persistente/gateway futuro | Endpoints dependentes | Proteção equivalente ativa | Implementação substituída |
| `src/pipeline/n8n/`, `workflows/` | n8n deixa de ser runtime | Codex + MCP | Workflows de referência | Um ciclo E2E estável | Quarentena n8n |
| `scripts/validate-n8n-workflow.mjs`, `legacy:validate:n8n` | Validador só do legado | testes MCP/integração | Necessário para inspeção histórica | Exclusão do n8n aprovada | Quarentena n8n |
| `tickets.agent_pipeline_data` | JSON agregado conflita com histórico normalizado | `stage_runs` | Dados históricos | Export/migração concluídos | Banco supersedido, sem drop |
| `agent_execution_logs` atual | Log preso a provider/model | `production_events` | Auditoria histórica | Política de retenção definida | Banco supersedido, sem drop |
| arquitetura de provedores e planos antigos, preservados no histórico Git | Descrevem runtime inválido | ADR-002 | Referências externas | Links atualizados | Documentação removida da árvore ativa |

## Preservado e reaproveitado

- `src/pipeline/schemas/`: contratos, após validação formal.
- `src/pipeline/r-engine/`: ferramenta determinística em quarentena científica até comparação com R/`metafor`.
- templates de `src/lib/email.ts`: serão ligados à outbox/Resend quando o domínio for provisionado.
- catálogo, PICO, pedidos, ticket e design do Kanban.
- migrations e RLS existentes como histórico.
