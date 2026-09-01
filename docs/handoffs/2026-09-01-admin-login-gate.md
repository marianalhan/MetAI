# Handoff - gate de login administrativo

## Resultado

A verificacao `003_admin_access_verify.sql` do projeto MetaAI foi aceita. O papel `authenticated` possui apenas `SELECT` em `admin_audit_events`, `admin_identities`, `admin_memberships` e `admin_role_assignments`; nenhum privilegio de escrita foi encontrado.

A branch `codex/admin-login-gate` adiciona login do Supabase em `/admin` e bloqueia todo o shell administrativo ate que `GET /api/admin/access` confirme identity verificada, membership ativa e papeis validos. O fluxo oferece senha e link por email, logout, nova tentativa e estados fail-closed para gate desligado, indisponibilidade e acesso negado.

## Seguranca

- nenhuma senha, token, email ou credencial foi lida ou versionada;
- o navegador usa somente a chave publica ja configurada;
- o endpoint usa o JWT do proprio usuario e as policies RLS;
- nao ha `service_role`, escrita administrativa ou migration nova;
- uma resposta atrasada do endpoint nao reautoriza o usuario depois do logout;
- o shell e seus filhos nao renderizam no navegador antes da autorizacao.

As paginas ainda sao geradas estaticamente. Portanto, qualquer dado administrativo real deve continuar vindo de API autenticada. Protecao server-side por cookie e middleware e o proximo gate, nao uma promessa implicita desta entrega.

## Validacao

- `npm test`: 64 testes aprovados;
- `npm run build`: aprovado, incluindo `GET /api/admin/access` e todas as rotas `/admin`;
- verificacao local em `http://localhost:3003/admin` disponibilizada para inspecao;
- `npm run typecheck` deve ser executado depois do build para evitar a corrida conhecida entre os dois comandos sobre `.next/types`.

## Acao unica da Mariana

1. Revisar e mesclar a branch `codex/admin-login-gate` depois dos checks.
2. No ambiente de teste, definir `ADMIN_AUTH_READ_GATE_ENABLED=true`.
3. Entrar em `/admin` com a propria conta, confirmar nome e papeis, sair e confirmar que o painel fecha imediatamente.
4. Se for testar link por email, autorizar antes a URL exata `<origem-do-ambiente>/admin` nos redirects do Supabase Auth.
5. Retornar somente: URL do ambiente, resultado de login, papeis exibidos, resultado do logout e eventual codigo HTTP. Nao enviar senha, token, cookie ou chave.

HANDOFF PRONTO PARA MARIANA
