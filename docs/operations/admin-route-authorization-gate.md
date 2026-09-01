# Gate operacional - autorizacao administrativa por rota

## Objetivo

Aplicar a matriz de papeis existente a cada dominio de `/admin`, tanto na renderizacao server-side quanto na navegacao do shell. Autenticacao valida e membership ativa deixam de liberar automaticamente todas as paginas administrativas.

Este gate nao cria migrations, nao altera RLS, nao escreve no Supabase e nao adiciona integracoes reais.

## Mapa de rotas

| Rota | Dominio | Acao exigida |
|---|---|---|
| `/admin` | `overview` | `view` |
| `/admin/roadmap` | `roadmap` | `view` |
| `/admin/kanban` | `scientific_operations` | `view` |
| `/admin/leads` | `leads_customers` | `view` |
| `/admin/financeiro` | `finance` | `view` |
| `/admin/equipe` | `team_access` | `view` |
| `/admin/auditoria` | `audit` | `view` |
| `/admin/configuracoes` | `settings` | `view` |

Subrotas herdam o dominio da rota pai. Caminhos ausentes, desconhecidos ou apenas parecidos, como `/admin/roadmap-evil`, falham fechados.

## Fluxo de decisao

1. O Proxy intercepta `/admin/:path*`.
2. O Proxy ignora qualquer `x-metai-admin-path` recebido e o sobrescreve com `request.nextUrl.pathname`.
3. O layout server-side valida sessao, identidade, membership e papeis pelo gate existente.
4. Com acesso administrativo valido, o layout resolve o caminho para um dominio e exige a permissao `view`.
5. Sem a permissao, os `children` da pagina nao sao incluidos na resposta server-side.
6. O shell exibe apenas rotas permitidas pelos papeis atuais.
7. A verificacao cliente repete a decisao para remover conteudo se uma atualizacao de sessao trouxer menos papeis.
8. Negacoes por rota podem emitir `403 route_permission_not_granted` no canal opt-in `metai.admin.auth`, sem caminho, identidade ou credenciais.

## Matriz operacional atual

- `founder`: visualiza todos os dominios;
- `auditor`: visualiza todos os dominios, sem receber acoes de escrita;
- `scientific_operator` e `scientific_reviewer`: visualizam visao geral, roadmap e operacao;
- `commercial_operator`: visualiza visao geral, leads e clientes;
- `finance_operator`: visualiza visao geral e financeiro;
- `marketing_operator`: visualiza visao geral, roadmap, leads e clientes;
- `support_operator`: visualiza visao geral, leads e clientes, e operacao.

Acoes `draft`, `review`, `manage`, `approve`, `sync` e `export` continuam decididas separadamente. As permissoes de alto risco permanecem exclusivas de Leo.

## Validacao local executada

1. `npm run typecheck` aprovado.
2. `npm test` aprovado com 79 testes.
3. `npm run build` aprovado no Next.js 16.3.4.
4. O build reconheceu as oito rotas administrativas como dinamicas e o Proxy como ativo.
5. Testes cobrem o mapa completo, papeis cientificos, founder, auditor, operador financeiro, URL desconhecida, confusao de prefixo e sobrescrita do cabecalho interno.
6. Parser do navegador rejeita papeis que nao pertencem ao contrato `ADMIN_ROLES`.

## Validacao em Preview

1. Publicar a pilha de branches na ordem indicada no handoff.
2. Manter `ADMIN_AUTH_READ_GATE_ENABLED=true` no Preview.
3. Entrar como Mariana ou Eduardo com os papeis `scientific_operator` e `scientific_reviewer`.
4. Confirmar que a navegacao mostra somente visao geral, roadmap e operacao.
5. Abrir diretamente `/admin/equipe` e confirmar a tela de permissao, sem conteudo da pagina.
6. Abrir `/admin/kanban` e confirmar o conteudo autorizado.
7. Entrar como Leo/founder e confirmar as oito rotas.
8. Se a observabilidade estiver ativa, confirmar um evento redigido para a negacao de `/admin/equipe`, sem URL, email, user ID, cookie, token ou IP.

## Rollback

Reverter apenas o commit deste gate. Nao ha rollback de banco, migration, policy, membership ou segredo.
