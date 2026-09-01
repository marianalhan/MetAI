# Gate operacional - read model cientifico server-side

## Objetivo

Remover a consulta ampla executada pelo navegador em `/admin/kanban` e entregar a mesma tela por um read model server-side, autenticado pela sessao Supabase do usuario e protegido por autorizacao granular e RLS.

Este gate preserva deliberadamente a tela completa escolhida por Leo: dados de contato, preco, PICO, comentarios, timeline e entregaveis continuam no payload autorizado. Essa exposicao e um risco aceito e exige validar isolamento entre papeis antes de producao.

## Contrato

`ScientificOperationsReadModel` usa a versao `1.0.0` e possui quatro estados:

- `ready`: fonte autorizada com um ou mais tickets;
- `empty`: fonte autorizada sem tickets;
- `denied`: sessao, membership, papel de aplicacao ou permissao RLS insuficiente;
- `offline`: autenticacao, funcao RLS, consulta ou validacao indisponivel.

O estado nunca inclui mensagem do Supabase, nome de policy, SQL, token ou detalhes internos. Nao existe fallback para fixtures ou tickets demonstrativos.

## Fluxo de leitura

1. A pagina server-side chama `readAdminServerAccess` novamente, sem depender apenas do layout.
2. A membership deve estar ativa e conter um papel conhecido com `scientific_operations:view`.
3. O servidor chama `can_view_scientific_operations()` usando a mesma sessao e a chave publica.
4. Somente se aplicacao e banco autorizarem, a consulta explicita de tickets e relacoes e executada.
5. O retorno e validado integralmente antes de ser convertido para `Ticket`.
6. A UI cliente recebe apenas o read model pronto para busca, modal e copia do comando Codex.

O reader nao usa `service_role`, nao cria endpoint HTTP e nao oferece metodo de escrita.

## Contrato SQL manual

Os scripts permanecem fora de `supabase/migrations`:

- `supabase/manual/004_admin_scientific_read_access.sql`: cria a funcao fixa e substitui somente quatro policies de `SELECT`;
- `supabase/manual/005_admin_scientific_read_verify.sql`: consulta metadata sem modificar objetos.

A funcao aceita somente `founder`, `scientific_operator`, `scientific_reviewer`, `support_operator` e `auditor`, sempre com identidade verificada e membership ativa. `anon` nao recebe `EXECUTE`.

O SQL 004 nao altera `can_access_ticket`, policies de escrita, RPCs de producao, funcoes MCP, claiming, revisao ou entrega.

## Aplicacao em Preview ou staging

1. Confirmar que os scripts 001, 002 e 003 do acesso administrativo ja foram aplicados e verificados.
2. Abrir `004_admin_scientific_read_access.sql` no SQL Editor do ambiente de Preview/staging.
3. Executar o arquivo completo uma unica vez.
4. Abrir e executar `005_admin_scientific_read_verify.sql`.
5. Confirmar na primeira consulta: `security_definer=true`, `authenticated_execute=true` e `anon_execute=false`.
6. Confirmar nas policies das quatro tabelas: papel `authenticated`, comando `SELECT` e `with_check` vazio.
7. Confirmar nos grants que `anon` e `authenticated` nao receberam `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE` ou `ALL` por este gate.
8. Guardar a saida completa do 005 no handoff, sem copiar credenciais ou dados de tickets.

## Matriz de aceite

| Conta | Resultado esperado |
|---|---|
| Leo, founder ativo | Kanban completo |
| Mariana, papeis cientificos ativos | Kanban completo |
| Eduardo, papeis cientificos ativos | Kanban completo |
| support ou auditor ativo | Kanban completo, somente leitura |
| finance, commercial ou marketing | Rota e leitura negadas |
| membership suspensa ou revogada | Leitura negada antes da consulta |
| cliente comum | Sem rota admin; RLS preserva leitura apenas dos proprios tickets nos fluxos de cliente |
| anonimo | Sem rota admin e sem execucao da funcao |

## Evidencias locais

- consulta sem `*`, com colunas e relacoes explicitas;
- parser integral com Zod;
- testes provam que negacao e divergencia RLS nao consultam tickets;
- scripts 004 e 005 cobertos por contrato estatico;
- nenhuma migration automatica, segredo ou alteracao remota neste commit.

## Rollback

Nao aplicar rollback improvisado. Se o Preview falhar, interromper o rollout e restaurar as quatro policies de leitura a partir da migration `20260819_rls_hardening.sql` em uma transacao revisada por Leo. A funcao nova pode permanecer sem uso ate uma remocao separada e revisada.
