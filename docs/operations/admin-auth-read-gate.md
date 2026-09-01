# Gate operacional — Supabase Auth e leitura administrativa

## Escopo

Este gate ativa a validação de sessão Supabase, a leitura do próprio registro administrativo e a barreira visual de todas as páginas `/admin`. Ele não cria usuários, identities, memberships ou papéis; não grava auditoria; não usa `service_role`; e não executa sincronizações.

A barreira visual continua como defesa em profundidade. A proteção server-side por cookie foi implementada no gate seguinte e está documentada em `docs/operations/admin-server-session-gate.md`; conteúdo administrativo real ainda deve vir somente de APIs autenticadas.

Endpoint controlado: `GET /api/admin/access`.

Flag de ativação: `ADMIN_AUTH_READ_GATE_ENABLED=true`. Qualquer outro valor mantém o endpoint indisponível com HTTP 404.

## Pré-requisitos Supabase

1. Selecionar um projeto ou branch de staging específico do MetaAI; não testar no projeto de produção.
2. Garantir que o MCP ou a CLI utilizada tenha acesso somente ao ambiente escolhido.
3. As tabelas `admin_identities`, `admin_memberships` e `admin_role_assignments` devem existir no ambiente-alvo.
4. RLS deve estar habilitado nas três tabelas.
5. O usuário autenticado deve conseguir ler somente a própria identity, membership e role assignments.
6. Leo deve ter procedimento separado para bootstrap e concessão; esse procedimento não faz parte deste gate.
7. `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` devem estar configuradas no ambiente. Não expor nem enviar os valores em handoff.

## Contrato de requisição

```http
GET /api/admin/access
Authorization: Bearer <supabase-access-token>
```

O servidor valida assinatura, claims e expiração por `supabase.auth.getClaims(token)`, confirma a sessão atual por `supabase.auth.getUser(token)` e executa as consultas PostgREST com o mesmo JWT. A leitura depende das policies RLS; não há fallback privilegiado.

## Respostas

| Status | Significado |
|---|---|
| `200` | identity verificada, membership ativa e papéis reconhecidos |
| `401` | bearer ausente, inválido ou expirado |
| `403` | identity não verificada, membership inativa ou papéis inválidos |
| `404` | gate desligado |
| `503` | schema ou fonte administrativa indisponível |

A resposta autorizada contém apenas `userId`, `displayName`, estado, papéis e data da concessão. Token e email não são retornados.

## Ativação controlada

1. Executar `supabase/manual/001_admin_access_schema.sql` no SQL Editor do ambiente escolhido.
2. Confirmar que Leo, Mariana e Eduardo já existem no Supabase Auth com email confirmado.
3. Substituir os três emails de `supabase/manual/002_admin_access_bootstrap.sql` e executar o script. Mariana e Eduardo recebem os papéis de operação e revisão científica.
4. Executar `supabase/manual/003_admin_access_verify.sql` e preservar somente o resultado estrutural, sem tokens.
5. Confirmar que `authenticated` possui somente `SELECT` nas quatro tabelas `admin_*` e nenhum `INSERT`, `UPDATE`, `DELETE` ou `TRUNCATE`.
6. Configurar a flag somente no ambiente de teste.
7. Abrir `/admin` em uma sessão limpa e confirmar que o shell e as páginas permanecem ocultos antes da autorização.
8. Entrar com a própria conta por senha; o link por email só deve ser testado quando a URL `/admin` do ambiente estiver autorizada nos redirects do Supabase Auth.
9. Validar respostas `401`, `403`, `200` e `503` com usuários distintos.
10. Sair e confirmar que o shell desaparece imediatamente, sem reaparecer por resposta atrasada.
11. Revogar uma membership por procedimento privilegiado e confirmar que o próximo request retorna `403` sem cache.
12. Verificar nos logs que tokens e payloads de autenticação não são registrados.

## Rollback

Remover ou definir `ADMIN_AUTH_READ_GATE_ENABLED=false`. O endpoint volta a responder `404` sem exigir rollback de código ou banco. Não apagar identities, memberships ou histórico para desativar o gate.

## Evidência do ambiente MetaAI

Em 2026-09-01, a saída do script `003_admin_access_verify.sql` confirmou apenas os seguintes grants para `authenticated`: `SELECT` em `admin_audit_events`, `admin_identities`, `admin_memberships` e `admin_role_assignments`. Nenhum grant de escrita foi encontrado.
