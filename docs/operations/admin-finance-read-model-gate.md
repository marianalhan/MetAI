# Gate operacional - read model financeiro

## Objetivo

Substituir o placeholder de `/admin/financeiro` por uma leitura server-side autenticada dos estados financeiros de pedidos, sem conectar o Asaas e sem expor operacoes de escrita.

## Contrato de dados

`AdminFinanceReadModel` usa a versao `1.0.0` e retorna `ready`, `empty`, `denied` ou `offline`. O payload inclui somente:

- identificador interno e numero do pedido;
- nome do cliente e especialidade;
- valor, estado, metodo e parcelas;
- datas de criacao, pagamento e atualizacao.

Ficam excluidos IDs e URLs do Asaas, email, telefone, CRM, PICO, comentarios, timeline, entregaveis e dados de producao cientifica.

Os totais sao derivados no servidor a partir do valor nominal do pedido:

- recebido: pedidos com `payment_status = paid`;
- a receber: pedidos pendentes ou vencidos;
- revertido ou disputado: pedidos reembolsados, em disputa ou chargeback;
- atencao: vencido, falhou, em disputa ou chargeback.

Esses totais nao substituem conciliacao contabil nem extrato do provedor.

## Autorizacao

1. A sessao deve produzir identidade verificada e membership ativa.
2. A aplicacao deve permitir `/admin/financeiro` ao papel atual.
3. A RPC `can_view_finance()` deve confirmar `founder`, `finance_operator` ou `auditor`.
4. Somente depois dessas verificacoes a consulta explicita em `tickets` e executada.

O reader usa cookies da sessao e chave publica. Nao usa `service_role`, endpoint administrativo ou fallback demonstrativo.

## Contrato SQL manual

- `supabase/manual/008_admin_finance_read_access.sql`: cria `can_view_finance()` e compoe a policy de `SELECT` de tickets com os acessos de cliente, legado, operacao cientifica e financeiro;
- `supabase/manual/009_admin_finance_read_verify.sql`: verifica funcoes, policy e grants por consultas de metadata.

O script 008 depende do 004 e deve ser aplicado depois dele. Reexecutar o 004 depois do 008 removeria a clausula financeira da policy; nesse caso, reaplicar o 008 antes de validar.

Nenhuma policy de `INSERT`, `UPDATE` ou `DELETE`, webhook, checkout, RPC de producao ou dado e alterado.

## Aplicacao em Preview ou staging

Somente apos revisao e autorizacao de Leo:

1. confirmar que 004/005 foram aplicados e aprovados no mesmo ambiente;
2. executar 008 completo no SQL Editor;
3. executar 009;
4. confirmar `security_definer=true`, `authenticated_execute=true` e `anon_execute=false` para `can_view_finance`;
5. confirmar que a policy de tickets contem os quatro caminhos de leitura;
6. confirmar que nenhum grant de escrita foi adicionado.

## Matriz de aceite

| Conta | Resultado esperado |
|---|---|
| Leo, founder ativo | resumo e pedidos permitidos |
| finance operator ativo | resumo e pedidos permitidos |
| auditor ativo | resumo e pedidos permitidos |
| scientific, commercial, marketing ou support | rota e leitura negadas |
| membership suspensa ou revogada | negada antes da consulta |
| cliente comum | continua vendo somente os proprios pedidos no fluxo de cliente |
| anonimo | sem rota e sem execucao da funcao |

Tentativas de alterar pagamentos, reembolsar ou aprovar operacoes devem continuar indisponiveis para todos nesta pagina.

## Evidencias locais

- consulta explicita e payload reduzido;
- parser e resumo financeiro testados;
- negacao na aplicacao ou no banco interrompe antes da consulta;
- erros retornam estado generico e sem dados parciais;
- scripts 008/009 validados estaticamente como read-only;
- 106 testes, typecheck e build aprovados.

## Rollback

Se o Preview falhar, interromper o rollout e restaurar a policy de tickets executando novamente o 004 revisado. A funcao `can_view_finance()` pode permanecer sem uso ate uma remocao separada; nao alterar dados para reverter este gate.
