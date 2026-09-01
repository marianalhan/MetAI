# Handoff - sessao administrativa server-side

## Entrega

A branch `codex/admin-server-session-gate` adiciona sessao Supabase em cookies, renovacao de token no middleware e autorizacao server-side antes de incluir qualquer pagina `/admin` no payload.

O layout administrativo reutiliza o contrato existente de identity, membership e papeis. Somente `authorized` recebe os filhos da rota. Login, logout, revogacao, fonte indisponivel, gate desligado e papeis invalidos permanecem fail-closed.

## Mudancas principais

- dependencia oficial `@supabase/ssr@0.12.5`;
- middleware Node.js restrito a `/admin/:path*`;
- cliente administrativo do navegador com sessao em cookie;
- layout dinamico que omite conteudo sem autorizacao;
- refresh de Server Components depois do login e logout;
- callback `/auth/confirm` com redirect interno sanitizado;
- provider Supabase reutilizado tanto com bearer quanto com cookie;
- 68 testes e typecheck aprovados.

## Limites e riscos

- nenhum segredo ou arquivo `.env*` foi lido;
- por essa restricao, o servidor local e o login real nao foram executados;
- Magic Link em PKCE depende da configuracao do template de email no Supabase; validar primeiro com senha;
- `npm audit` aponta tres vulnerabilidades altas herdadas de Next.js 15. O fix automatico exige upgrade quebravel para Next.js 16 e ficou fora deste gate;
- nenhuma migration, policy, membership ou configuracao remota foi alterada.

## Teste externo unico

Depois do merge e deploy de teste com `ADMIN_AUTH_READ_GATE_ENABLED=true`, Mariana deve abrir `/admin` em janela anonima, confirmar ausencia do painel, entrar por senha, conferir seus dois papeis, navegar, sair e confirmar bloqueio imediato. O retorno deve conter apenas URL, resultado por etapa e eventual codigo HTTP, sem credenciais.

HANDOFF PRONTO PARA MARIANA
