# Gate operacional - contrato read-only de leads

## Objetivo

Criar um dominio minimo para interesses anteriores ao checkout sem confundi-los com tickets pagos, conectar WhatsApp ou liberar escrita.

## Dados aceitos

`admin_leads` registra nome, ao menos um meio de contato, especialidade e resumo opcionais, origem, etapa do funil, estado do consentimento de WhatsApp e datas operacionais.

Etapas fixas: `new`, `contacted`, `qualified`, `proposal`, `won` e `lost`. Origens fixas: `website`, `referral`, `whatsapp`, `organic` e `other`.

Consentimento `granted` exige telefone e timestamp. Ausencia de consentimento nunca e interpretada como autorizacao. Este gate nao envia mensagens e nao converte leads em pedidos.

## Leitura

`AdminLeadsReadModel` usa os estados `ready`, `empty`, `denied` e `offline`. A aplicacao e a RPC `can_view_leads()` precisam concordar antes da consulta.

Papeis de leitura: Leo/founder, commercial operator, marketing operator, support operator e auditor, sempre com identidade verificada e membership ativa.

O reader usa sessao por cookie e chave publica, selecao explicita e nenhum fallback. Nao usa `service_role`.

## SQL manual

- 010 cria tabela, constraints, indice, RLS forcada, funcao e policy de `SELECT`;
- 011 verifica colunas, policy, grants e execucao da funcao sem escrever.

Nao existe policy de `INSERT`, `UPDATE` ou `DELETE`. Portanto, mesmo apos aplicar 010, o painel deve permanecer vazio ate um gate separado definir origem, base legal, retencao, idempotencia e auditoria da captura.

## Aceite em Preview

Somente apos autorizacao de Leo, executar 010 e 011 no SQL Editor de Preview/staging. Confirmar `SELECT` apenas para `authenticated`, nenhuma permissao para `anon`, funcao indisponivel para `anon` e negacao para papeis fora do dominio.

Nao inserir dados pessoais de teste reais. Usar registros sinteticos somente depois de existir um caminho de insercao explicitamente revisado.

## Evidencias locais

- 113 testes aprovados;
- typecheck e build aprovados;
- consulta sem curingas;
- negacoes encerram antes da leitura;
- consentimento e contato protegidos por constraints;
- nenhuma integracao, migration automatica ou escrita remota.

## Proximo gate

Definir captura de leads e retencao de dados como contrato separado. Esse gate precisara de aprovacao explicita de Leo antes de adicionar qualquer policy de escrita ou provedor de mensagens.
