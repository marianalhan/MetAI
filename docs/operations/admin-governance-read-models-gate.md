# Gate operacional - read models de governanca

## Objetivo

Substituir os placeholders de `/admin/auditoria` e `/admin/equipe` por leituras server-side autenticadas, com autorizacao conferida na aplicacao e no banco antes de qualquer consulta de governanca.

Este gate e estritamente read-only. Ele nao concede membership, nao atribui papeis, nao revoga acesso e nao altera eventos de auditoria.

## Contratos

Os read models usam a versao `1.0.0` e os estados:

- `ready`: fonte autorizada com registros validos;
- `empty`: fonte autorizada sem registros;
- `denied`: sessao, membership, rota ou permissao de banco insuficiente;
- `offline`: autenticacao, RPC, consulta ou validacao indisponivel.

Erros fecham o acesso e nunca retornam mensagem do Supabase, SQL, policy, token ou dados parciais.

## Auditoria

`/admin/auditoria` consulta no maximo os 100 eventos mais recentes. O servidor seleciona explicitamente `event_id`, `kind`, `actor_id`, `target_id`, `request_id`, `occurred_at` e `metadata`.

Antes da consulta:

1. `readAdminServerAccess` exige identidade verificada e membership ativa;
2. a rota exige `audit:view` na camada de aplicacao;
3. o banco exige Leo ou o papel `auditor` pela sessao do usuario.

Metadata passa novamente por redacao antes de chegar a pagina. O reader usa a chave publica e os cookies da sessao; `service_role` e proibida.

## Equipe

`/admin/equipe` le, com seletores explicitos, identidades, memberships e atribuicoes de papel. O read model valida as tres fontes, compoe cada pessoa pelo identificador e ordena papeis e nomes de forma deterministica.

A pagina permanece sem controles de escrita. Ela mostra somente o estado administrativo efetivo e os contratos ja aprovados de papeis, risco e sincronizacao.

## Contrato SQL manual

Os scripts ficam fora de `supabase/migrations`:

- `supabase/manual/006_admin_governance_read_access.sql`: preserva a leitura do proprio registro e de Leo e permite ao papel `auditor` ler identidades, memberships e atribuicoes;
- `supabase/manual/007_admin_governance_read_verify.sql`: inspeciona policies e grants sem escrever.

O script 006 nao adiciona `INSERT`, `UPDATE`, `DELETE`, funcoes de mutacao ou novos papeis. A auditoria ja usa o contrato de leitura definido no gate administrativo anterior.

## Aplicacao em Preview ou staging

Esta etapa somente ocorre depois de revisao e autorizacao de Leo.

1. Confirmar que os scripts administrativos 001 a 005 foram aplicados e verificados no mesmo ambiente.
2. Executar o arquivo 006 completo no SQL Editor de Preview/staging.
3. Executar o arquivo 007 sem alteracoes.
4. Confirmar uma policy `SELECT` de governanca para cada uma das tres tabelas.
5. Confirmar que `authenticated` possui somente os grants esperados e que `anon` nao recebeu acesso novo.
6. Guardar a saida do 007 sem dados de usuarios ou credenciais.

## Matriz de aceite

| Conta | Auditoria | Equipe |
|---|---|---|
| Leo, founder ativo | permitida | permitida |
| auditor ativo | permitida | permitida |
| scientific operator/reviewer | negada | negada |
| support, finance, commercial ou marketing | negada | negada |
| membership suspensa ou revogada | negada antes da consulta | negada antes da consulta |
| cliente comum ou anonimo | negada | negada |

Tambem deve ser confirmado que nenhuma dessas contas consegue conceder, alterar ou revogar acesso pelas novas paginas.

## Evidencias locais

- seletores explicitos e sem `*`;
- limite de 100 eventos de auditoria;
- validacao integral com Zod;
- testes provam que negacao e divergencia com o banco encerram antes da consulta;
- metadata sensivel e redigida;
- scripts 006 e 007 passam no contrato estatico de leitura;
- `npm test`, `npm run typecheck` e `npm run build` aprovados.

## Rollback

Se a validacao em Preview falhar, interromper o rollout. Restaurar as tres policies anteriores a partir de `supabase/manual/001_admin_access_contract.sql` em uma transacao separada e revisada por Leo. Nao remover tabelas nem alterar dados para reverter este gate.
