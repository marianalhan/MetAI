# Gate operacional - observabilidade de autenticacao administrativa

## Objetivo

Tornar negacoes, memberships inativas e indisponibilidade do provider visiveis nos logs do servidor sem criar escrita no Supabase e sem registrar dados pessoais ou credenciais.

Flag independente: `ADMIN_AUTH_OBSERVABILITY_ENABLED=true`. Qualquer outro valor desliga a emissao sem alterar a decisao de acesso.

## Contrato

Cada evento contem somente:

- `schemaVersion`;
- `kind`: `admin_auth_denied` ou `admin_auth_unavailable`;
- `surface`: `access_endpoint` ou `server_layout`;
- `status`: `401`, `403` ou `503`;
- motivo normalizado;
- `requestId` aleatorio;
- horario ISO.

Emails, UUIDs de usuario, IP, user-agent, cookies, tokens, payloads e nomes de policies nao fazem parte do tipo e nao podem ser adicionados por metadata arbitraria.

## Comportamento

- `200` e `404` nao geram evento;
- `401` registra `session_required`;
- `403` registra identity, membership ou papeis invalidos;
- membership revogada aparece como `membership_not_active`;
- `503` registra somente `admin_access_source_unavailable`;
- motivos desconhecidos sao normalizados e nunca refletidos;
- falha do sink e absorvida e nao altera autorizacao;
- a saida padrao e uma linha JSON no log do servidor com `channel=metai.admin.auth`.

## Ativacao em Preview

1. Publicar a branch dependente do upgrade Next.js 16.
2. Manter `ADMIN_AUTH_READ_GATE_ENABLED=true`.
3. Definir `ADMIN_AUTH_OBSERVABILITY_ENABLED=true` apenas no Preview.
4. Abrir `/admin` em janela anonima.
5. Localizar nos logs uma linha com `channel=metai.admin.auth`, `status=401` e `reason=session_required`.
6. Entrar com membership ativa e confirmar que o sucesso nao gera evento.
7. Sair e confirmar nova negacao sem email, user ID, token, cookie ou IP.
8. Desligar a flag ao final caso o Preview nao continue em uso.

A verificacao de revogacao fica reservada a Leo: depois de revogar uma membership por procedimento privilegiado, o request seguinte deve gerar `403 membership_not_active`.

## Rollback

Definir `ADMIN_AUTH_OBSERVABILITY_ENABLED=false`. Nenhum rollback de codigo, banco ou autenticacao e necessario.

## Evidencias locais

- 72 testes aprovados;
- typecheck aprovado;
- `git diff --check` aprovado;
- `npm audit --omit=dev`: zero vulnerabilidades na base Next.js 16.3.4;
- nenhuma migration, policy, tabela, segredo ou configuracao remota alterada.
