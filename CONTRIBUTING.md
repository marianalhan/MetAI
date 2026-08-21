# Contribuindo com o MetAI

## Fonte de verdade

- GitHub Issues e PRs guardam tarefas técnicas, decisões de implementação e handoffs limpos.
- A tarefa técnica só está concluída depois do merge na `main` e dos checks aprovados.
- Marketing, branding e outras tarefas não técnicas não precisam gerar arquivos ou commits artificiais.
- ADRs registram apenas decisões arquiteturais duráveis.

## Fluxo obrigatório

1. Abra ou vincule uma Issue com problema, escopo e critérios de aceite.
2. Crie um branch `feat/...`, `fix/...`, `docs/...` ou `chore/...`.
3. Faça commits pequenos, objetivos e relacionados ao mesmo escopo.
4. Abra um PR e preencha resumo, evidências, riscos e como verificar.
5. Execute os checks aplicáveis: testes, typecheck e build.
6. O autor pode fazer self-merge após os checks.
7. Use squash merge para features futuras; a reconciliação histórica foi a única exceção.

Não faça push direto na `main`.

## Alterações exclusivas de Leo

Somente Leo pode implementar e mesclar mudanças em:

- autenticação, papéis e permissões;
- pagamentos, webhooks financeiros e reembolsos;
- migrations, RLS, retenção ou exclusão de dados;
- segredos, variáveis e configuração de produção;
- operações destrutivas ou publicação de entregáveis científicos.

Esses PRs devem explicitar o risco e apresentar evidência proporcional ao impacto.

## Handoff entre IAs

Claude, Gemini e Codex registram no Issue ou PR apenas:

- estado atual e objetivo;
- decisões tomadas e hipóteses;
- arquivos e comportamentos alterados;
- testes e evidências;
- riscos, bloqueios e próximo passo.

Não publique transcrições brutas, raciocínio interno, prompts com dados de clientes ou duplicatas em `docs/`. O próximo agente deve recarregar o Issue, o PR e o estado real do repositório antes de agir.

## Dados proibidos no Git

- `.env`, `.env.local`, chaves, tokens ou credenciais;
- dados identificáveis de clientes;
- artigos, extrações, rascunhos e artefatos de pedidos;
- `.metai-work/`, caches e outputs de build.

## Revisão

Priorize comportamento, segurança, regressões, contratos de dados e lacunas de teste. Sugestões de estilo não devem bloquear um PR correto. Se o escopo crescer, divida a mudança antes do merge.
