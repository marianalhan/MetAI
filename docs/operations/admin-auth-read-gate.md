# Gate operacional — Supabase Auth e leitura administrativa

## Escopo

Este gate ativa apenas a validação de sessão Supabase e a leitura do próprio registro administrativo. Ele não cria usuários, identities, memberships ou papéis; não grava auditoria; não usa `service_role`; não executa sincronizações; e não protege ainda todas as páginas `/admin`.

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

1. Revisar `supabase/drafts/admin_access_contract.sql` e gerar uma migration timestamped somente para ambiente não produtivo.
2. Criar identity de Leo e membership founder por procedimento operador-only.
3. Criar identities de Mariana e Eduardo após cadastro no Supabase Auth.
4. Leo concede membership e papéis mínimos necessários.
5. Configurar a flag somente no ambiente de teste.
6. Validar respostas `401`, `403`, `200` e `503` com usuários distintos.
7. Revogar uma membership e confirmar que o próximo request retorna `403` sem depender de cache.
8. Verificar nos logs que tokens e payloads de autenticação não são registrados.
9. Só depois abrir um gate separado para proteção das páginas `/admin`.

## Rollback

Remover ou definir `ADMIN_AUTH_READ_GATE_ENABLED=false`. O endpoint volta a responder `404` sem exigir rollback de código ou banco. Não apagar identities, memberships ou histórico para desativar o gate.
