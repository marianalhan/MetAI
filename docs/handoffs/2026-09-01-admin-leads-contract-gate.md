# Handoff - contrato read-only de leads

## Entrega

A branch `codex/admin-leads-contract-gate`, empilhada sobre `codex/admin-finance-read-model-gate`, adiciona o dominio minimo de leads anteriores ao checkout e transforma `/admin/leads` em leitura server-side.

## Garantias

- tickets pagos nao sao reinterpretados como leads;
- consentimento de WhatsApp e explicito e consistente;
- nenhum envio, automacao, cadastro, edicao ou conversao foi criado;
- tabela e acesso permanecem em scripts manuais 010/011;
- nenhuma policy de escrita existe;
- 113 testes, typecheck e build aprovados.

## Acao externa futura

Somente quando Leo autorizar, a titular do Supabase executara 010 e 011 em Preview/staging e devolverá apenas a metadata. Nao inserir contatos reais, nao executar `db push` e nao aplicar em producao.

Runbook: `docs/operations/admin-leads-contract-gate.md`.

HANDOFF PRONTO PARA MARIANA QUANDO LEO AUTORIZAR O SQL
