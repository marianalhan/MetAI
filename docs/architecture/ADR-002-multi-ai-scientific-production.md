# ADR-002 — Produção científica multi-IA com controle humano

- Status: aceita
- Data: 2026-08-21
- Responsáveis: Leo, Mariana e Eduardo
- Substitui: ADR-001

## Contexto

A equipe já produz meta-análises com apoio de ferramentas externas como ambientes Claude, Gemini, Codex e serviços científicos especializados. O problema a resolver não é criar um modelo próprio, mas organizar captação, pagamento, responsabilidade, etapas, revisão, arquivos e entrega sem dispersão operacional.

A ADR-001 separou corretamente o site da inferência científica, mas fixou o Codex como único ambiente de produção. Isso não representa a prática da equipe: Leo alterna Claude, Gemini e Codex; Mariana usa Gemini; Eduardo usa Codex.

## Decisão

O site e o Supabase são o sistema de registro. Ambientes externos de IA executam assistência científica por um protocolo comum e acessam somente ferramentas MCP autorizadas. O backend não recebe chaves de modelos nem executa uma esteira autônoma.

Cada pedido possui um único dono entre Leo, Mariana e Eduardo. O dono conduz o pedido inteiro, escolhe a ferramenta adequada a cada etapa e permanece responsável por revisar os resultados.

## Fluxo operacional

1. o backend cria o pedido em `awaiting_payment` e redireciona ao checkout Asaas;
2. somente webhook confirmado libera `ready_for_assignment`;
3. uma pessoa assume atomicamente o pedido e permanece como dona;
4. o ambiente externo escolhido lê pelo MCP apenas o contexto da etapa atual;
5. a ferramenta salva rascunho, fontes, limitações e artefatos, sem poder aprovar ou entregar;
6. o dono aprova ou solicita correções no painel;
7. a etapa seguinte só é liberada depois da aprovação humana;
8. após seis aprovações, PDF íntegro e confirmação explícita, a entrega é publicada e entra na outbox de e-mail.

## Etapas científicas

1. `pico_search`: PICO, critérios, protocolo e estratégias de busca;
2. `harvest_dedup`: coleta reproduzível, consolidação de relatórios e deduplicação;
3. `screening`: triagem, elegibilidade por texto completo e fluxo PRISMA;
4. `extraction_rob`: extração com proveniência e avaliação de risco de viés;
5. `statistical`: síntese reproduzível, scripts, validações e gráficos;
6. `manuscript`: manuscrito, limitações, referências verificadas e relatório final.

Estados de etapa: `pending`, `in_progress`, `draft`, `changes_requested`, `approved`, `failed`.

## Revisão e independência

O dono aprova cada etapa. Para decisões que exigem independência metodológica, outro dos três sócios realiza uma revisão separada, coordenada pelo WhatsApp. A conversa permanece como registro primário externo; o MetaAI registra apenas a confirmação da consulta quando aplicável.

Essa escolha reduz a auditabilidade interna. O método de cada trabalho deve relatar fielmente número de revisores, independência, resolução de divergências e uso material de ferramentas. A plataforma não autoriza descrever como manual uma atividade que não foi manual.

## Painel e permissões

Operação científica e desenvolvimento do produto são domínios separados. O shell administrativo futuro poderá incluir Visão geral, Roadmap, Operação, Clientes, Financeiro, Equipe e acessos, Auditoria e Configurações, com permissões granulares e trilha de auditoria.

## Comunicação e GitHub

Dados científicos e conversas de clientes não entram no Git. Desenvolvimento usa Issues e PRs para handoffs estruturados. Tarefas técnicas só são concluídas após merge; trabalho não técnico permanece fora do repositório quando não produzir um artefato versionável.

## Consequências

- o Kanban é inspetor e superfície de aprovação, não executor autônomo;
- Codex, Gemini/Antigravity e Claude seguem o mesmo protocolo;
- a troca de ferramenta não muda estados nem critérios científicos;
- n8n, inferência web, Auto-Pilot e mocks permanecem em quarentena até substituição comprovada;
- marketing não depende de menção a IA, enquanto documentos científicos mantêm relato verdadeiro e proporcional;
- o painel interativo de roadmap será especificado em tarefa posterior, sem usar o HTML estático antigo como fonte de status.
