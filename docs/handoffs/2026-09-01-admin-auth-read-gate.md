# Handoff — Supabase Auth e leitura administrativa

## Entrega

A branch `codex/admin-auth-read-gate` implementa o provider Supabase read-only e o endpoint controlado `GET /api/admin/access`. O JWT é validado pelo Supabase e reutilizado nas leituras protegidas por RLS; não há uso de `service_role`.

## Segurança

- gate desligado por padrão;
- bearer ausente ou inválido retorna `401`;
- identity, membership ou papéis inválidos retornam `403`;
- indisponibilidade do schema retorna `503` genérico;
- token e email não aparecem na resposta;
- nenhuma migration ou alteração remota foi executada.
- três scripts manuais foram preparados em `supabase/manual/`, evitando aplicação acidental por `db push`;
- a policy vulnerável de self-update foi removida antes de qualquer ativação.

## Próxima dependência real

Executar, em ordem, os scripts `001_admin_access_schema.sql`, `002_admin_access_bootstrap.sql` e `003_admin_access_verify.sql`. O segundo exige substituir somente os emails de Leo, Mariana e Eduardo; os dois colaboradores recebem operação e revisão científica, sem ações de alto risco. O runbook completo está em `docs/operations/admin-auth-read-gate.md`.

## Estado do MCP Supabase

O MCP disponível foi consultado apenas em leitura. Ele não tem permissão no projeto MetaAI `htcufaleqliudftehkbf` e não apresenta um staging MetaAI acessível. Nenhuma operação remota foi realizada. O próximo avanço exige acesso do MCP a um staging existente ou autorização explícita para criar um ambiente de staging após consulta e confirmação de custo.

HANDOFF PRONTO PARA MARIANA
