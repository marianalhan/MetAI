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
- o SQL administrativo foi movido para `supabase/drafts`, evitando aplicação acidental por `db push`;
- a policy vulnerável de self-update foi removida antes de qualquer ativação.

## Próxima dependência real

Revisar o SQL administrativo e gerar uma migration nova para ambiente não produtivo. Depois, executar o bootstrap operador-only de Leo e cadastrar identities/memberships de Mariana e Eduardo. O runbook completo está em `docs/operations/admin-auth-read-gate.md`.

HANDOFF PRONTO PARA MARIANA
