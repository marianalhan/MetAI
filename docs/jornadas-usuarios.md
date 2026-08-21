# Mapeamento de jornadas de usuario

> **Insumo temporário e não canônico:** o texto abaixo é uma hipótese histórica e não descreve integralmente o produto atual. Seus fluxos válidos serão consolidados no futuro roadmap interativo; este arquivo será removido naquele PR.

Este documento parte do estado atual do repositorio: o projeto ainda nao tem produto, stack ou funcionalidades definidas. O mapeamento abaixo serve como hipotese inicial para alinhar escopo do MVP e orientar as primeiras Issues.

## Premissas iniciais

- O MetAI tera dois grupos principais de usuarios:
  - Cliente: pessoa que usa o produto para resolver uma necessidade, solicitar algo, acompanhar progresso ou consumir uma entrega.
  - Funcionario/admin: pessoa interna que configura, acompanha, valida, opera e melhora a experiencia do cliente.
- O MVP deve privilegiar fluxos curtos, rastreaveis e faceis de revisar.
- Toda interacao importante deve deixar historico: status, responsavel, data, acao tomada e resultado.

## Jornada do cliente

| Etapa | Objetivo do cliente | Acoes esperadas | Pontos de contato | Riscos/friccoes | Oportunidades para o MVP |
| --- | --- | --- | --- | --- | --- |
| Descoberta | Entender rapidamente o que o MetAI resolve | Acessa link, le descricao curta, avalia se faz sentido | Landing/app inicial, convite, indicacao | Proposta de valor vaga, linguagem tecnica demais | Mensagem simples de valor, exemplo real de uso, CTA direto |
| Cadastro ou entrada | Criar acesso sem atrito | Entra com e-mail, convite ou conta existente | Tela de login/cadastro | Processo longo, erro sem explicacao, falta de recuperacao de acesso | Login simples, convite por e-mail, estados de erro claros |
| Onboarding | Informar contexto minimo para personalizar a experiencia | Responde perguntas essenciais, escolhe objetivo ou tipo de demanda | Wizard curto, formulario inicial | Muitas perguntas cedo demais, campos ambiguos | Coletar apenas dados necessarios para primeira entrega |
| Criacao de demanda | Registrar o que precisa resolver | Descreve necessidade, anexa arquivos ou seleciona categoria | Formulario, chat, upload | Cliente nao sabe o que escrever, medo de enviar informacao errada | Templates de pedido, exemplos, validacao antes de enviar |
| Acompanhamento | Saber em que etapa esta e o que falta | Consulta status, recebe notificacoes, responde pendencias | Dashboard, e-mail, notificacoes | Falta de transparencia, prazos incertos | Linha do tempo com status e proximas acoes |
| Entrega/resultado | Receber valor concreto | Visualiza resposta, arquivo, recomendacao ou decisao | Pagina de resultado, download, compartilhamento | Resultado pouco acionavel, sem explicacao | Resultado com resumo, detalhes, fonte/contexto e proximos passos |
| Revisao/feedback | Ajustar ou validar a entrega | Aprova, comenta, pede alteracao ou reabre demanda | Comentarios, botoes de aprovacao, suporte | Feedback se perde, retrabalho sem historico | Fluxo de comentarios atrelado a demanda |
| Retencao | Voltar porque percebeu valor | Cria nova demanda, acompanha historico, recomenda | Historico, atalhos, relatorios | Valor percebido fica isolado em uma entrega | Biblioteca de demandas, favoritos, metricas simples de impacto |

## Jornada do funcionario/admin

| Etapa | Objetivo interno | Acoes esperadas | Pontos de contato | Riscos/friccoes | Oportunidades para o MVP |
| --- | --- | --- | --- | --- | --- |
| Acesso operacional | Entrar com permissoes corretas | Login, selecao de workspace/perfil | Painel admin | Permissoes confusas, acesso amplo demais | Papeis basicos: admin, operador, visualizador |
| Triagem | Entender novas demandas e prioridade | Lista demandas, filtra por status, prioridade e cliente | Inbox operacional, dashboard | Fila sem criterio, duplicidade, perda de SLA | Filtros essenciais, status padronizados, responsavel visivel |
| Analise de contexto | Ver tudo que precisa para agir | Le pedido, historico, anexos e dados do cliente | Detalhe da demanda | Informacao dispersa, anexos sem contexto | Pagina unica da demanda com timeline e dados-chave |
| Execucao | Produzir, validar ou encaminhar a solucao | Usa ferramentas internas, registra decisao, muda status | Editor, checklist, integracoes | Trabalho manual repetitivo, falta de padrao | Checklists por tipo de demanda e modelos de resposta |
| Revisao de qualidade | Garantir consistencia antes de entregar | Revisa conteudo, aprova, solicita ajuste interno | Fila de revisao, comentarios internos | Entrega errada chega ao cliente, ausencia de segunda revisao | Estado "em revisao" e comentarios internos separados dos externos |
| Comunicacao com cliente | Pedir informacao ou entregar resultado | Envia mensagem, responde comentario, registra pendencia | Comentarios, e-mail, notificacoes | Conversas fora do sistema, falta de historico | Mensagens vinculadas a demanda |
| Administracao | Configurar usuarios, categorias e regras | Gerencia usuarios, papeis, templates, status e SLAs | Configuracoes admin | Mudancas sem auditoria, configuracao tecnica demais | CRUD simples de usuarios, templates e categorias |
| Monitoramento | Medir saude da operacao | Ve volume, tempo de resposta, gargalos e satisfacao | Dashboard gerencial | Dados insuficientes, metricas vaidosas | Indicadores basicos: novas demandas, em atraso, tempo medio, aprovacao |

## Estados principais de uma demanda

1. `rascunho`: cliente ainda esta preenchendo.
2. `enviada`: demanda recebida pelo sistema.
3. `em_triagem`: equipe interna avalia prioridade e responsavel.
4. `aguardando_cliente`: falta informacao do cliente.
5. `em_execucao`: equipe trabalha na resposta/entrega.
6. `em_revisao`: resultado passa por controle de qualidade.
7. `entregue`: cliente recebeu o resultado.
8. `aprovada`: cliente aceitou a entrega.
9. `reaberta`: cliente pediu ajuste apos entrega.
10. `cancelada`: demanda encerrada sem entrega.

## Requisitos de MVP derivados das jornadas

- Autenticacao simples para cliente e funcionario/admin.
- Perfis de acesso basicos.
- Cadastro/listagem/detalhe de demandas.
- Status padronizados e historico de alteracoes.
- Comentarios internos e comentarios visiveis ao cliente.
- Upload ou referencia a anexos, se o produto depender de documentos.
- Dashboard do cliente com demandas e status.
- Inbox operacional para funcionario/admin.
- Templates de demanda e de resposta.
- Metricas operacionais basicas.

## Questoes abertas

- Qual e a proposta exata do MetAI?
- O cliente e pessoa fisica, empresa ou ambos?
- A demanda sera criada por formulario, chat, upload de arquivo ou combinacao desses canais?
- A equipe interna realmente revisa entregas ou o produto sera majoritariamente automatico?
- Ha pagamento, plano, assinatura ou uso interno sem cobranca?
- Quais dados sensiveis podem aparecer e quais controles de privacidade sao obrigatorios?
- Qual sera a primeira entrega validavel em ate uma ou duas semanas?

## Primeiras Issues sugeridas

1. Definir proposta de valor e publico-alvo do MetAI.
2. Definir escopo do MVP e estados de uma demanda.
3. Criar wireframe do dashboard do cliente.
4. Criar wireframe do inbox operacional.
5. Escolher stack tecnica e estrategia de deploy.
6. Definir modelo de permissoes para cliente, funcionario e admin.
