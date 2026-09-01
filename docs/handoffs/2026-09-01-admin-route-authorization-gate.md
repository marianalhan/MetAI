# Handoff - autorizacao administrativa por rota

## Entrega

A branch `codex/admin-route-authorization-gate` adiciona autorizacao granular para cada rota administrativa. Ela depende, nesta ordem, de:

1. `codex/admin-server-session-gate` (`5538181`);
2. `codex/next16-security-upgrade` (`cdd453d`);
3. `codex/admin-auth-observability-gate` (`1e9ed9c`).

O novo commit do gate deve ser aplicado por ultimo.

## Comportamento

- membership ativa nao libera mais todo o `/admin`;
- o Proxy encaminha um caminho interno confiavel e sobrescreve tentativas do cliente;
- o layout server-side omite o payload de paginas sem permissao `view`;
- a navegacao mostra apenas dominios permitidos;
- Mariana e Eduardo, com papeis cientificos, acessam somente visao geral, roadmap e operacao;
- Leo/founder e auditor visualizam os oito dominios;
- papeis desconhecidos e rotas desconhecidas falham fechados;
- negacao de rota usa evento redigido e opt-in;
- nenhuma regra de alto risco foi ampliada.

## Arquivos centrais

- `src/lib/admin/route-access.ts`: mapa unico de rota para dominio e decisoes puras;
- `src/lib/supabase/admin-middleware.ts`: cabecalho interno derivado do caminho real;
- `src/app/admin/layout.tsx`: bloqueio server-side do payload;
- `src/components/admin/AdminShell.tsx`: menu filtrado e estado de permissao;
- `tests/admin-route-access.test.mjs`: matriz e cenarios fail-closed;
- `docs/operations/admin-route-authorization-gate.md`: runbook completo.

## Evidencias

- `npm run typecheck`: aprovado;
- `npm test`: 79/79 aprovados;
- `npm run build`: aprovado com Next.js 16.3.4;
- `git diff --check`: aprovado antes da documentacao;
- nenhuma migration, RLS, dado remoto ou credencial alterada;
- `docs/operations/supabase-read-only-validation.md` permaneceu intocado e fora do commit.

## Proxima acao para Mariana

As tres branches pendentes foram publicadas por Leo em `origin`. Abrir os PRs empilhados com as bases abaixo para manter cada diff isolado:

1. `codex/admin-server-session-gate` -> `codex/next16-security-upgrade`;
2. `codex/next16-security-upgrade` -> `codex/admin-auth-observability-gate`;
3. `codex/admin-auth-observability-gate` -> `codex/admin-route-authorization-gate`.

Nenhuma execucao no SQL Editor e necessaria. Revisar os diffs e validar em Preview com uma conta cientifica: menu com tres areas, `/admin/kanban` permitido e `/admin/equipe` negado. Nao fazer merge, rebase, `db push` ou mudanca de papel sem instrucao explicita de Leo.

HANDOFF PRONTO PARA MARIANA
