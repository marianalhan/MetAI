# Desenho de persistência administrativa

Status: scripts manuais preparados, não aplicados. Schema: `supabase/manual/001_admin_access_schema.sql`; bootstrap: `supabase/manual/002_admin_access_bootstrap.sql`; verificação: `supabase/manual/003_admin_access_verify.sql`.

Os scripts ficam deliberadamente fora de `supabase/migrations`, portanto `supabase db push` não pode aplicá-los por acidente. O schema manual concede somente `SELECT` ao papel `authenticated`; o bootstrap depende do SQL Editor privilegiado e exige os três usuários já confirmados no Supabase Auth.

O draft foi preparado para Supabase Auth e mantém o acesso administrativo separado de `profiles.role`, que continua representando o modelo legado (`client`, `staff`, `admin`). O bootstrap inicial de Leo foi deliberadamente omitido e exige procedimento operador-only aprovado.

## Entidades

| Entidade | Chave | Responsabilidade |
|---|---|---|
| `admin_identities` | `user_id` | identidade verificada e perfil mínimo |
| `admin_memberships` | `membership_id` | concessão, revogação e autor de acesso administrativo |
| `admin_role_assignments` | `membership_id + role` | papéis granulares atribuídos |
| `sync_contracts` | `contract_id` | fonte, direção, estado e idempotência |
| `sync_observations` | `contract_id + field + source_version` | evidência observada por fonte |
| `sync_resolutions` | `resolution_id` | valor aceito, conflito e decisão humana |
| `admin_audit_events` | `event_id` | trilha imutável de ações sensíveis |

## Campos obrigatórios

Todas as entidades devem ter `created_at`, e entidades mutáveis devem ter `updated_at`. Identificadores externos devem ser armazenados com `source` e `source_version`; nunca usar título como identidade.

`admin_memberships` deve conter `user_id`, `granted_by`, `state`, `granted_at` e `revoked_at`. O estado padrão é `invited`; somente Leo pode promover para `active` ou revogar.

`sync_contracts` deve conter `schema_version`, `contract_version`, `entity_type`, `stable_id`, `idempotency_key`, `state`, `writes_customer_data` e `requires_human_approval`.

`sync_resolutions` deve preservar `authority`, `resolution`, `reason`, `resolved_by` e `resolved_at`. Conflito sem resolução humana não pode virar estado sincronizado.

## RLS proposta

| Caso | Regra proposta |
|---|---|
| identidade própria | usuário lê apenas o próprio registro; não existe self-update |
| membership próprio | usuário lê o próprio membership ativo; concessão e revogação são Leo-only |
| papéis | leitura limitada ao próprio membership ou auditoria autorizada |
| read model | leitura somente para membership administrativo ativo |
| contratos | leitura conforme domínio e papel; escrita somente por fluxo autorizado |
| observações | append por adaptador autorizado; sem update destrutivo |
| resoluções | criação/alteração somente por revisão humana autorizada |
| auditoria | sem append neste gate; leitura por auditor e Leo; sem delete |
| dados de cliente | nenhum acesso implícito; exige policy específica por domínio |

## Invariantes

- `active` exige identidade verificada e `granted_by` válido.
- Membership revogado não pode recuperar acesso por cache.
- Uma `idempotency_key` não pode produzir duas resoluções efetivas.
- Um conflito exige `requires_human_approval = true`.
- Nenhuma policy deve depender apenas de uma flag enviada pelo cliente.
- Dados de cliente não entram no read model administrativo sem autorização de domínio.
- Auditoria não pode armazenar tokens, segredos ou payloads sensíveis completos.

## Ordem de implementação futura

1. Leo aprova o schema lógico e a matriz RLS.
2. Converter o desenho em migration revisável e testável.
3. Aplicar em ambiente não produtivo.
4. Executar testes de isolamento entre usuários, papéis e estados revogados.
5. Só então considerar persistência de produção.
