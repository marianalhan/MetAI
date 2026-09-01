# Handoff - read model cientifico server-side

## Entrega

A branch `codex/admin-scientific-read-model-gate`, baseada em `codex/admin-route-authorization-gate`, move o carregamento do Kanban para o servidor e adiciona o contrato RLS manual necessario para papeis administrativos granulares.

## Mudancas

- `/admin/kanban` agora e Server Component;
- busca, modal e copia de comando permanecem no componente cliente;
- o hook compartilhado `useProductionTickets` nao foi alterado;
- nenhuma fixture aparece quando a fonte esta ausente;
- aplicacao e banco precisam autorizar antes da consulta;
- o payload completo escolhido por Leo foi preservado;
- consulta e relacoes nao usam `*`;
- scripts 004 e 005 ficam fora das migrations automaticas;
- nenhuma policy de escrita ou RPC de producao foi alterada.

## Validacao local

- typecheck aprovado;
- 89 testes aprovados, incluindo read model, fail-closed e SQL;
- build de producao aprovado com Next.js 16.3.4;
- nenhuma credencial ou arquivo `.env*` foi lido;
- `docs/operations/supabase-read-only-validation.md` permaneceu intocado e fora do commit.

## Acao de Mariana

1. Revisar o PR com base `codex/admin-route-authorization-gate`.
2. Nao executar os scripts em producao.
3. Apos autorizacao de Leo, executar 004 no SQL Editor de Preview/staging.
4. Executar 005 e enviar a saida completa de metadata para Leo.
5. Validar Mariana, Eduardo, Leo, cliente comum e membership revogada conforme o runbook.
6. Nao executar `db push`, nao alterar papeis e nao testar mutacoes com dados reais.

Runbook: `docs/operations/admin-scientific-read-model-gate.md`.

HANDOFF PRONTO PARA MARIANA
