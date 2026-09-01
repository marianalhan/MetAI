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

## Gate atual — autenticação, papéis e sincronização

### Objetivo

Formalizar os contratos que governam identidade administrativa, autorização granular, ações de alto risco e prontidão de sincronizações antes de qualquer persistência ou integração real.

### Passos executados

1. Confirmada a branch `codex/admin-roadmap-foundation` e preservado o estado existente da fundação administrativa.
2. Revisados o protocolo operacional e as restrições de alto risco: autenticação, papéis, permissões, migrations e RLS permanecem sob revisão exclusiva de Leo.
3. Criado o contrato puro `src/lib/admin/access-control.ts` com domínios, ações, papéis, permissões, níveis de risco, principal administrativo e contratos de sincronização.
4. Definida a matriz inicial de papéis: `founder`, `scientific_operator`, `scientific_reviewer`, `commercial_operator`, `finance_operator`, `marketing_operator`, `support_operator` e `auditor`.
5. Definidos gates de alto risco para equipe/acessos, configurações, aprovação financeira, aprovação científica, exportação científica e sincronização do roadmap.
6. Implementado o princípio de que permissões de alto risco exigem aprovação de Leo, inclusive quando o papel solicitante é `founder`.
7. Definido o contrato de sincronização com fonte, direção, estado, idempotência e indicação explícita de escrita em dados de cliente.
8. Mantida a sincronização desconectada: um contrato só fica pronto quando aprovado, idempotente e, quando aplicável, coberto por RLS aprovada.
9. Substituída a tela vazia de `/admin/equipe` por uma matriz visual de papéis, gates de alto risco e contratos ainda desconectados.
10. Adicionados testes de contrato em `tests/admin-access-control.test.mjs` para autorização granular, gate de Leo, auditoria somente leitura e prontidão de sincronização.
11. Criado `src/lib/sync/reconciliation.ts` como contrato interoperável de reconciliação, com versão de schema, registry de fontes, observações por campo, autoridade, idempotência, conflitos e aprovação humana.
12. Adicionados testes em `tests/reconciliation-contract.test.mjs` para seleção determinística da fonte autoritativa, conflitos e bloqueio de escrita em dados de cliente sem aprovação humana.
13. Criado `src/lib/admin/identity.ts` para separar cadastro verificado, membership administrativo ativo e autorização granular posterior.
14. Adicionados testes em `tests/admin-identity.test.mjs` para impedir acesso por cadastro isolado, validar revogação e garantir que somente Leo conceda membership a outra pessoa.
15. Criado `src/lib/admin/read-model.ts` com o envelope administrativo completo: acesso, módulos, sincronizações e auditoria, sem persistência.
16. Adicionados testes em `tests/admin-read-model.test.mjs` para ordenação determinística, membership ativo e visibilidade obrigatória de conflitos.
17. Consolidado o backlog paralelo em `docs/ai/admin-parallel-backlog.md`, com trilhas A–G, ownership, dependências, branches/worktrees e critérios de integração.
18. Integradas as trilhas de autenticação, persistência proposta, UX, adaptadores read-only e auditoria na branch base sem conflitos.
19. Revisadas as migrations existentes e preparados três scripts em `supabase/manual/`, fora do diretório executável, para schema read-only, bootstrap e verificação administrativa.
20. Executada validação controlada em `tests/controlled-read-sync.test.mjs`, conectando fixture read-only ao contrato de reconciliação sem rede, escrita ou dados de cliente.
21. Criado `src/lib/admin/supabase-auth-config.ts` para validar métodos de login e redirects do Supabase Auth em modo fail-closed, sem iniciar conexão.
22. Implementado o gate controlado de Supabase Auth e leitura administrativa: provider sob JWT do usuário, endpoint desligado por padrão e runbook operacional, sem `service_role`, migration ou escrita remota.
23. Endurecido o SQL draft: removido self-update capaz de promover identidade, auditoria restrita a Leo/auditor, funções vinculadas ao próprio `auth.uid()` e RLS forçado nas tabelas administrativas.
24. Aplicados manualmente e verificados os contratos administrativos no Supabase MetaAI: `authenticated` recebeu somente `SELECT` nas quatro tabelas `admin_*`, sem DML.
25. Implementada a barreira de login em `/admin`, com senha e link por email do Supabase, validação obrigatória por `GET /api/admin/access`, logout e estados fail-closed.
26. O shell administrativo passou a renderizar apenas após identity verificada, membership ativa e papéis reconhecidos; respostas atrasadas não podem reautorizar uma sessão encerrada.
27. Adicionado o gate server-side com `@supabase/ssr`: sessao em cookies, renovacao por middleware Node.js e layout dinamico que omite os filhos de `/admin` ate a autorizacao completa.
28. Adicionado callback `/auth/confirm`, refresh de Server Components apos login/logout e sanitizacao de redirects para caminhos internos administrativos.
29. Atualizada a fundacao para Next.js 16.3.4 e React 19.2.8 em branch dedicada; `middleware.ts` foi migrado para `proxy.ts` e o audit de dependencias passou a zero vulnerabilidades.
30. Implementada observabilidade opt-in de `401/403/503` para endpoint e layout administrativos, com contrato sem identificadores e sink incapaz de alterar a autorizacao.

### Limite atual de proteção

A barreira no navegador continua como defesa em profundidade, e o layout server-side agora omite o payload das paginas quando a sessao, identity, membership ou papeis falham. Dados administrativos reais continuam obrigatoriamente em endpoints autenticados; o proximo gate passa a ser validacao no ambiente publicado e observabilidade de negacoes/revogacoes.

### O que este gate deliberadamente não faz

- Esta lista descreve o escopo originalmente bloqueado antes dos passos 22 a 30. Login, provider read-only, sessao server-side e observabilidade de negacoes ja foram implementados; persistencia de auditoria continua desligada.
- Não cria usuários, convites, memberships ou tabelas.
- Não cria migrations, policies RLS, triggers ou alterações no Supabase.
- Não chama GitHub, Supabase, MCP ou qualquer integração externa.
- Não grava dados de cliente nem transforma a matriz em autoridade persistida.

### Contrato de decisão

Uma decisão de permissão deve carregar o resultado (`allowed`), o risco, o motivo e se a aprovação de Leo é necessária. O papel define a capacidade prevista; o gate de alto risco sempre prevalece sobre a capacidade do papel.

Uma sincronização deve carregar `id`, `source`, `direction`, `state`, `idempotencyKey` e `writesCustomerData`. O estado `connected` não é considerado pronto por si só; contratos conectados sem aprovação são rejeitados para evitar integração implícita.

### Critérios de saída do gate

- [x] Matriz de papéis e permissões versionada como contrato puro.
- [x] Ações de alto risco identificadas e bloqueadas para aprovação de Leo.
- [x] Contrato de sincronização com idempotência, aprovação e requisito de RLS.
- [x] Tela administrativa de revisão sem efeitos externos.
- [x] Testes cobrindo as invariantes principais.
- [x] Contrato de reconciliação independente de fornecedor e consumível por outras IAs.
- [x] Contrato de identidade e membership com padrão deny e concessão exclusiva de Leo.
- [x] Read model administrativo completo, determinístico e independente de fornecedor.
- [x] Nenhuma migration, RLS ou integração real introduzida.
- [x] Backlog paralelo documentado sem sobreposição planejada de ownership.
- [x] Trilhas independentes combinadas e verificadas na branch base.
- [x] Migration draft de identidade, membership, papéis e auditoria preparada sem aplicação.
- [x] Adaptador read-only validado em ambiente controlado contra o contrato de reconciliação.

### Decisões de Leo — revisão do gate

- A matriz inicial de papéis e permissões atende ao modelo operacional.
- Todas as ações classificadas como alto risco permanecem sob responsabilidade exclusiva de Leo.
- Mariana e Eduardo poderão se cadastrar; Leo concede explicitamente a autorização para acesso administrativo.
- Os estados de sincronização definidos cobrem o ciclo esperado.

O cadastro concede identidade, mas não concede acesso administrativo automaticamente. O desenho aprovado deve separar quatro decisões: identidade confirmada, membership administrativo concedido por Leo, permissões granulares atribuídas e autorização por ação. A rota `/admin` pode ser protegida pelo membership como primeiro filtro, mas cada operação deve continuar sujeita à matriz de permissões e aos gates de alto risco.

O modelo também deve prever revogação imediata, registro de quem concedeu ou removeu acesso, data da decisão e estado padrão `deny`. Assim, Mariana e Eduardo podem operar somente os domínios e ações que Leo lhes atribuir, enquanto ações de alto risco continuam exigindo a aprovação dele.

### Contrato de reconciliação — explicação

Reconciliação é a regra para resolver divergências quando duas fontes descrevem o mesmo item de forma diferente. Por exemplo, o roadmap local pode marcar uma tarefa como `draft`, enquanto o GitHub informa que o PR foi fechado sem merge; ou o Supabase pode estar `stale` quando uma nova leitura chega.

O contrato deve definir, para cada sincronização: qual fonte é autoridade para cada campo, como o item é identificado, qual versão/data foi observada, quais estados podem ser derivados, quando uma divergência vira `conflict`, se a operação pode ser repetida sem duplicar dados e qual ação humana resolve o conflito. A reconciliação não decide silenciosamente em favor da última escrita e não transforma um rascunho em conclusão técnica sem merge e checks aprovados.

Esse contrato será desenhado no próximo passo, ainda sem migration, RLS ou conexão externa. Depois da aprovação, ele servirá de entrada para o esquema de persistência e para as policies RLS.

## Evidências

- `npm run typecheck`: aprovado na base Next.js 16.3.4.
- `npm test`: 72/72 aprovados no gate de observabilidade.
- `npm run build`: aprovado na fundacao anterior; apos o upgrade Next.js 16, o build fica para CI/Preview porque a execucao local carregaria `.env.local`, proibido pelo protocolo.
- `git diff --check`: aprovado.
- GitHub: branches anteriores foram publicadas; as branches Next.js 16 e observabilidade aguardam autorizacao explicita de push.
- Preview local: `/admin`, `/admin/roadmap`, `/admin/kanban` e os módulos administrativos carregaram em aba limpa; a falha de chunk observada em uma aba antiga foi resolvida reiniciando o servidor de desenvolvimento.

## Estratégia de paralelismo e próximo gate

Os contratos e as trilhas locais foram combinados na branch base e agora aguardam o gate de ativação controlada. É apropriado manter o desenho em paralelo, mantendo efeitos externos bloqueados até as aprovações correspondentes:

- Trilha de contratos: refinar tipos, eventos, reconciliação e testes sem efeitos externos.
- Trilha de infraestrutura: desenhar provedor, middleware, tabelas, migrations e RLS contra os contratos aprovados, sem provisionar ou aplicar ainda.
- Trilha de integração: preparar adaptadores read-only e fixtures de contrato, sem tokens, chamadas reais ou escrita.

Não é apropriado ativar todas as trilhas simultaneamente: provider, middleware, banco e migrations podem ser desenhados agora, mas provisionamento, aplicação de migrations, policies RLS e conexões reais precisam de revisão separada e evidência de compatibilidade.

A revisão deve confirmar, sem ainda executar integrações:

1. Se a matriz de papéis atende a separação entre operação científica, revisão, comercial, financeiro, suporte e auditoria.
2. Se cada ação de alto risco está corretamente bloqueada e se há alguma ação adicional que deve entrar no gate.
3. Se o modelo de principal administrativo terá vínculo por usuário, membership, organização ou combinação desses identificadores.
4. Se os estados `draft`, `approved`, `connected`, `stale` e `conflict` cobrem o ciclo de sincronização desejado.
5. Qual contrato de reconciliação deve ser aprovado antes de desenhar esquema, migration ou RLS.

O gate só pode avançar após decisão explícita de Leo. Uma decisão aprovada libera o desenho técnico de autenticação e persistência para uma rodada posterior; não autoriza automaticamente migrations ou integrações.

## Backlog ordenado após a revisão

- Criar Issue remota quando o GitHub estiver acessível.
1. Registrar a decisão de Leo e ajustar os contratos, se houver `changes_requested`.
2. Desenhar o read model administrativo completo sem persistir dados.
3. Escolher e aprovar o provedor de autenticação e seus parâmetros de sessão/redirect.
4. Submeter schema, RLS e migrations para revisão exclusiva de Leo.
5. Conectar o MCP/serviços read-only em ambiente controlado e validar os envelopes de reconciliação.
6. Só após aprovação separada, aplicar persistência e integrações reais.
7. Conectar o estado científico somente leitura ao MCP, preservando os seis gates e as aprovações humanas.
