# Handoff - upgrade de seguranca Next.js 16

## Entrega

A branch `codex/next16-security-upgrade` atualiza a base para Next.js 16.3.4 e React 19.2.8, com versoes fixadas. A convencao `middleware.ts` foi migrada para `proxy.ts`; o Proxy continua restrito a `/admin/:path*` e usa o runtime Node.js padrao do Next 16.

## Evidencias

- Node.js local: 24.16.0;
- Next.js: 16.3.4;
- React e React DOM: 19.2.8;
- 68 testes aprovados;
- typecheck aprovado;
- `git diff --check` aprovado;
- `npm audit --omit=dev`: zero vulnerabilidades.

## Compatibilidade revisada

- cookies e demais APIs request-time ja eram assincronas;
- a rota dinamica de checkout ja aguardava `params`;
- nao ha AMP, runtime config, PPR experimental, `next lint` ou runtime Edge;
- nenhuma regra de negocio, migration, policy ou integracao remota foi alterada.

## Limite

O build e o servidor HTTP nao foram executados porque o Next carregaria `.env.local`, proibido pelo protocolo do repositorio. O PR deve exigir build no CI/Preview, onde as variaveis sao geridas pelo ambiente e nao expostas ao agente.

HANDOFF PRONTO PARA MARIANA
