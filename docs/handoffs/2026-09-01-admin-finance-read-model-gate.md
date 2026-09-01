# Handoff - read model financeiro

## Entrega

A branch `codex/admin-finance-read-model-gate`, empilhada sobre `codex/admin-governance-read-models-gate`, transforma `/admin/financeiro` em uma pagina server-side somente leitura.

## Mudancas

- resumo de valores recebidos, a receber, revertidos/disputados e itens de atencao;
- tabela de pedidos com subconjunto financeiro explicito;
- autorizacao conferida na aplicacao e na RPC antes da leitura;
- IDs do Asaas e dados cientificos excluidos;
- estados `ready`, `empty`, `denied` e `offline` fechados;
- scripts manuais 008 e 009, sem migration automatica ou escrita.

## Validacao local

- 106 testes aprovados;
- typecheck aprovado;
- build aprovado com Next.js 16.3.4;
- nenhuma integracao externa ou alteracao remota executada;
- `docs/operations/supabase-read-only-validation.md` permaneceu intocado e fora do commit.

## Acao externa futura

Somente quando Leo autorizar este gate para Preview/staging, a titular do Supabase devera executar 008 e depois 009, devolver a metadata e testar Leo, finance operator, auditor, papel sem acesso, cliente comum e membership revogada.

Nao executar `db push`, nao conectar o Asaas e nao aplicar em producao.

Runbook: `docs/operations/admin-finance-read-model-gate.md`.

HANDOFF PRONTO PARA MARIANA QUANDO LEO AUTORIZAR O SQL
