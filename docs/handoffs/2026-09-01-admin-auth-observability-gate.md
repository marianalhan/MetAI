# Handoff - observabilidade de autenticacao administrativa

## Entrega

A branch `codex/admin-auth-observability-gate`, dependente de `codex/next16-security-upgrade`, adiciona logs estruturados e opt-in para falhas de autenticacao administrativa.

Foram conectadas as superficies `GET /api/admin/access` e o layout server-side. Somente `401`, `403` e `503` geram eventos; acessos autorizados e gate desligado nao geram ruido.

## Seguranca

- sem escrita em `admin_audit_events` ou qualquer tabela;
- sem `service_role`;
- sem email, user ID, IP, user-agent, cookie ou token;
- motivos desconhecidos nao sao refletidos;
- falha de logging nunca bloqueia nem libera acesso;
- emissao desligada por padrao.

## Evidencias

- Next.js 16.3.4 e React 19.2.8;
- 72 testes aprovados;
- typecheck aprovado;
- audit npm com zero vulnerabilidades;
- nenhuma credencial ou arquivo `.env*` lido.

## Validacao externa minima

No Preview, definir `ADMIN_AUTH_OBSERVABILITY_ENABLED=true`, abrir `/admin` sem sessao e confirmar um evento `metai.admin.auth` com `401 session_required`. Depois entrar e sair, confirmando que o log nao contem identificadores ou credenciais. Revogacao continua exclusiva de Leo.

HANDOFF PRONTO PARA MARIANA
