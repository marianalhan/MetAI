# Gate operacional - sessao administrativa server-side

## Objetivo

Impedir que o conteudo das paginas `/admin` seja incluido no payload antes de a sessao Supabase, a identity, a membership e os papeis serem validados no servidor.

O gate usa `@supabase/ssr` para armazenar a sessao em cookies e renovar tokens no middleware. A autorizacao continua baseada no JWT assinado, nas policies RLS e no contrato administrativo existente; nao ha `service_role` neste fluxo.

## Fluxo

1. `src/proxy.ts` executa somente em `/admin/:path*` e chama `getClaims()` para validar ou renovar a sessao em cookie.
2. `src/app/admin/layout.tsx` executa dinamicamente no servidor.
3. O layout confirma identity verificada, membership ativa e todos os papeis reconhecidos.
4. Somente o estado `authorized` inclui a pagina administrativa no payload de Server Components.
5. Sem autorizacao, o servidor entrega apenas o boundary de acesso; a pagina solicitada e substituida por `null`.
6. Depois do login, o cliente valida `/api/admin/access` e solicita `router.refresh()`. O servidor reavalia o gate antes de entregar a pagina.
7. No logout, o boundary oculta o conteudo imediatamente e solicita novo refresh server-side.

## Invariantes

- `getSession()` nunca e usado como decisao de identidade no servidor;
- `getClaims()` e `getUser()` validam a sessao antes das leituras administrativas;
- a consulta usa o contexto RLS do proprio usuario;
- `disabled`, `unavailable`, `signed_out` e `blocked` nunca incluem os filhos administrativos;
- redirects do callback aceitam somente `/admin` ou caminhos abaixo de `/admin/`;
- Proxy usa o runtime Node.js padrao do Next 16 e nao executa nas demais rotas do produto;
- cookies de Auth gerenciados pelo browser nao sao `HttpOnly`; protecao contra XSS continua obrigatoria.

Referencias: [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client), [Next.js 16 Proxy](https://nextjs.org/docs/app/getting-started/proxy).

## Ativacao de teste

1. Mesclar e publicar a branch do gate em ambiente de teste.
2. Definir `ADMIN_AUTH_READ_GATE_ENABLED=true` apenas nesse ambiente.
3. Garantir que a URL do ambiente esteja autorizada no Supabase Auth.
4. Abrir `/admin` em janela anonima e confirmar que nenhum modulo aparece antes do login.
5. Entrar com senha usando uma conta com membership ativa.
6. Confirmar nome, papeis e navegacao administrativa.
7. Sair e confirmar bloqueio imediato.
8. Revogar a membership em procedimento separado e confirmar acesso negado no request seguinte.

Para link por email em PKCE, o template do Supabase deve enviar `token_hash` para `/auth/confirm`, conforme a documentacao oficial. Ate essa configuracao ser confirmada, senha e o metodo obrigatorio de validacao deste gate.

## Rollback

Definir `ADMIN_AUTH_READ_GATE_ENABLED=false`. O middleware deixa de renovar a sessao administrativa, o layout retorna o estado `disabled` e nenhum payload de pagina administrativa e entregue.

## Evidencias locais

- 68 testes aprovados;
- typecheck aprovado;
- `git diff --check` aprovado;
- teste HTTP real nao executado: iniciar Next.js carregaria `.env.local`, proibido pelo protocolo do repositorio;
- o upgrade dedicado para Next.js 16.3.4 eliminou os advisories transitivos encontrados em `postcss` e `sharp`;
- `npm audit --omit=dev`: zero vulnerabilidades apos o upgrade.
