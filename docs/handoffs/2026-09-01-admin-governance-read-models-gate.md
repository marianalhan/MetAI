# Handoff - read models de governanca

## Entrega

A branch `codex/admin-governance-read-models-gate`, empilhada sobre `codex/admin-scientific-read-model-gate`, transforma auditoria e equipe em paginas server-side reais e somente leitura.

## Mudancas

- `/admin/auditoria` lista ate 100 eventos recentes com metadata redigida;
- `/admin/equipe` compoe identidades, memberships e papeis atuais;
- as duas leituras revalidam sessao, membership, permissao da rota e permissao do banco;
- consultas usam somente colunas explicitas e a sessao publica do usuario;
- falhas retornam `denied` ou `offline`, sem dados parciais;
- nenhum controle de concessao, alteracao ou revogacao foi criado;
- scripts manuais 006 e 007 preparam e verificam acesso read-only de auditores.

## Validacao local

- typecheck aprovado;
- 98 testes aprovados;
- build de producao aprovado com Next.js 16.3.4;
- nenhuma migration automatica ou alteracao remota executada;
- nenhuma credencial ou arquivo `.env*` foi lido;
- `docs/operations/supabase-read-only-validation.md` permaneceu intocado e fora do commit.

## Acao externa futura

Somente quando Leo autorizar este gate para Preview/staging, a titular do Supabase devera:

1. executar `supabase/manual/006_admin_governance_read_access.sql` no SQL Editor;
2. executar `supabase/manual/007_admin_governance_read_verify.sql`;
3. devolver a saida de metadata do 007;
4. validar Leo e auditor com acesso, e todos os demais papeis sem acesso;
5. nao executar `db push` e nao aplicar nada em producao.

Runbook: `docs/operations/admin-governance-read-models-gate.md`.

HANDOFF PRONTO PARA MARIANA QUANDO LEO AUTORIZAR O SQL
