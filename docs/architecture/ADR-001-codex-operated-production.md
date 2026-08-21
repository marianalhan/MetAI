# ADR-001 — Produção científica operada pelo Codex

- Status: supersedida pela ADR-002
- Data: 2026-08-19
- Responsáveis: produto e operação científica MetAI

## Contexto

O runtime atual mistura venda, demonstração de pagamento e execução científica no navegador/backend. Ele contém checkout simulado, agentes web com provedores de IA e dados científicos de fallback. Isso impede rastreabilidade, revisão humana obrigatória e separação clara entre o sistema transacional e o ambiente de produção científica.

## Decisão

O site será o sistema de registro: autenticação, venda, pagamento, pedidos, estados, arquivos, auditoria e entrega. O Codex autenticado do funcionário será o ambiente de produção e coordenará seis agentes científicos sequencialmente. O backend não terá chaves de modelos de IA e os agentes do projeto não fixarão um modelo.

O fluxo oficial é:

1. o backend cria o pedido em `awaiting_payment` e redireciona para o Asaas Checkout hospedado;
2. somente webhooks Asaas confirmados tornam o pedido `ready_for_assignment`;
3. um funcionário autenticado reserva atomicamente o próximo pedido pelo MCP;
4. o coordenador do Codex executa uma etapa por vez, grava o rascunho e aguarda revisão humana;
5. os artefatos são enviados ao Supabase Storage privado por URL assinada;
6. após seis aprovações e PDF final íntegro, o funcionário confirma a entrega;
7. a entrega é publicada de forma transacional e gera uma entrada idempotente na outbox de e-mail.

## Contratos e limites

- Banco/Auth/Storage: Supabase, com RLS e OAuth 2.1.
- MCP: Streamable HTTP, bearer OAuth, ferramentas específicas e sem mutação genérica de estados.
- Disponibilidade do Codex: MCP local é integração opcional no bootstrap (`required = false`), para que uma porta local offline nunca bloqueie o histórico ou a criação de tarefas. A produção científica continua exigindo MCP funcional para operar pedidos.
- Pagamentos: Asaas Sandbox primeiro; `externalReference = ticket.id`; webhook é fonte de verdade.
- Produção científica: seis etapas, sequenciais, com revisão humana obrigatória.
- Inferência: conta/modelo do Codex do funcionário.
- E-mail: Resend. Provisionamento adiado até existir domínio verificado; a outbox permanece ativa e não simula envio.
- Dados locais de trabalho: `.metai-work/`, sempre fora do Git.
- Proibido inventar estudos, DOI, PMID, referências, números ou avaliações de risco de viés.

## Etapas científicas

1. `pico_search`
2. `harvest_dedup`
3. `screening`
4. `extraction_rob`
5. `statistical`
6. `manuscript`

Estados de etapa: `pending`, `in_progress`, `draft`, `changes_requested`, `approved`, `failed`.

## Segurança e consistência

- `claim_next_ready_ticket()` usa `FOR UPDATE SKIP LOCKED` e mantém a atribuição até liberação explícita.
- Usuários MCP precisam ter perfil ativo `staff` ou `admin`.
- Aprovação, liberação e entrega exigem confirmação explícita do funcionário.
- Eventos financeiros e entrega têm inbox/outbox idempotentes.
- Rascunhos, logs internos e arquivos privados nunca são exibidos ao cliente.
- OAuth Supabase é gate de produção enquanto estiver em beta: descoberta, DCR, PKCE, refresh e revogação precisam passar em staging.

## Consequências

O Kanban deixa de executar IA e passa a mostrar atribuição, etapa, revisão e auditoria. O console web de agentes, o dispatcher e a inferência web entram em quarentena. A produção depende do Codex do funcionário e pode ser retomada em outra conversa a partir do estado persistido.

O projeto deve continuar abrindo mesmo quando o MCP estiver indisponível. Nesse estado, o funcionário pode acessar o código e o histórico, mas não pode reservar nem alterar pedidos até restabelecer a conexão. `required = true` não deve ser usado com `localhost`.

## Rollout

1. Asaas Sandbox, Supabase staging e domínio de preview.
2. Um funcionário e pedidos sem dados identificáveis.
3. Teste pelo MCP Inspector e Codex Desktop.
4. Um ciclo completo com seis revisões e entrega.
5. Expansão gradual; remoção física do legado somente após estabilidade.

## Referências

- [Codex MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli)
- [Codex custom agents](https://learn.chatgpt.com/docs/agent-configuration/subagents)
- [Supabase OAuth para MCP](https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication)
- [Asaas Checkout](https://docs.asaas.com/docs/checkout-asaas)
- [Asaas Webhooks](https://docs.asaas.com/docs/sobre-os-webhooks)
