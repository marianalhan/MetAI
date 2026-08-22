# Handoff — painel administrativo e roadmap

## Estado

- Plano de produto aprovado em 2026-08-22.
- Branch de implementação: `codex/admin-roadmap-foundation`.
- Base local confirmada: `cd9a02f`.
- Issue/PR remoto ainda não criado: GitHub estava indisponível por falha de DNS nesta sessão.
- Nenhuma migration, RLS, pagamento, segredo ou dado de cliente foi alterado.

## Escopo aprovado

- Separar visual e tecnicamente `Operação` de `Roadmap`.
- Criar shell administrativo com Visão geral, Roadmap, Operação, Leads e clientes, Financeiro, Equipe e acessos, Auditoria e Configurações.
- GitHub é a fonte de verdade das tarefas técnicas; Supabase é a fonte das tarefas não técnicas.
- Conclusão técnica deriva de merge e checks aprovados.
- GitHub indisponível: roadmap técnico em consulta, rascunhos não oficiais permitidos, sem conclusão manual.
- MCP é obrigatório para operar produção científica; painel científico permanece somente consulta.
- Três sócios começam com ampla visibilidade; ações de alto risco continuam exclusivas de Leo.
- IAs são executores intercambiáveis: a IA elegível com token disponível recebe a próxima tarefa por prioridade. O fornecedor não define a categoria da tarefa.

## Regras não negociáveis

- Não acessar ou versionar `.env`, tokens, credenciais ou dados de clientes.
- Não alterar a ordem das seis etapas científicas.
- Não criar Auto-Pilot nem chaves de modelos no backend.
- Não apagar o legado nesta rodada.
- Não gerar centenas de tarefas antes de uma matriz de escopo aprovada.
- Não concluir tarefa técnica sem merge e checks.

## Primeiro corte

1. Shell administrativo e navegação separada.
2. Modelos de estado visual para roadmap técnico, não técnico e operação científica.
3. Read model de sincronização com estados stale/offline/conflict.
4. Testes de contrato e acessibilidade do shell.

## Implementado nesta sessão

- Criado `AppChrome`, que mantém o chrome público fora de `/admin` e usa um shell administrativo próprio dentro do painel.
- Criado shell horizontal com as oito áreas aprovadas.
- Criadas Visão geral e Roadmap com separação entre trabalho técnico e não técnico, sem tarefas fictícias.
- Criadas rotas de estado vazio para Leads e clientes, Financeiro, Equipe e acessos, Auditoria e Configurações.
- Operação científica marcada como consulta somente: removida a edição local de etapas e a criação/exclusão de colunas personalizadas do Kanban.
- Nenhuma sincronização real, autenticação nova ou alteração de fonte de verdade foi simulada.
- Criado contrato puro em `src/lib/roadmap/status.ts` para identidade de itens, estados técnicos, estados de sincronização e reconciliação idempotente.
- A derivação técnica cobre merge com checks, reabertura, PR fechado sem merge, rollback, múltiplos PRs e dependências bloqueadas.
- Tarefas não técnicas receberam workflow próprio, separado da derivação do GitHub.

## Evidências

- `npm run typecheck`: aprovado.
- `npm test`: 14/14 aprovados.
- `npm run build`: aprovado; rotas administrativas geradas sem erro de compilação.
- `git diff --check`: aprovado.
- GitHub: `git ls-remote` ainda falha por DNS; nenhuma Issue/PR remota foi criada.
- Preview local: `/admin`, `/admin/roadmap`, `/admin/kanban` e os módulos administrativos carregaram em aba limpa; a falha de chunk observada em uma aba antiga foi resolvida reiniciando o servidor de desenvolvimento.

## Próximo passo

- Criar Issue remota quando o GitHub estiver acessível.
- Formalizar o contrato de autenticação, papéis granulares e gates de alto risco para revisão de Leo.
- Persistir os read models no Supabase somente após aprovação do esquema, das políticas RLS e do contrato de reconciliação.
- Conectar o estado científico somente leitura ao MCP, preservando os seis gates e as aprovações humanas.
- Depois, propor migrations/RLS e integrações reais para revisão de Leo.
