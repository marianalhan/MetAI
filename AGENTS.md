# MetAI — adaptador Codex

Estas regras valem para toda conversa do Codex aberta neste repositório. O protocolo comum a Claude, Gemini/Antigravity e Codex está em `docs/ai/operating-protocol.md`; desenvolvimento também segue `CONTRIBUTING.md`.

Para entregas versionadas, use também a skill compartilhada `.codex/skills/metai-delivery-ops/SKILL.md`. Ela centraliza o fluxo de backlog, branch, worktree exclusiva, Draft PR, handoff, checks e deploy para sessões sequenciais entre Codex, Claude e Gemini; o usuário não precisa repetir um template operacional em cada conversa.

## Desenvolvimento

- Trabalhe em branch e Issue/PR próprios; nunca faça push direto na `main`.
- Publique no GitHub somente handoff limpo: estado, decisões, mudanças, evidências, riscos e próximo passo.
- A tarefa técnica só termina depois do merge e dos checks.
- Alterações de alto risco definidas em `CONTRIBUTING.md` são exclusivas de Leo.

## Segurança do workspace

- Nunca acesse arquivos fora deste repositório.
- Nunca leia `.env`, `.env.local`, chaves, tokens ou credenciais.
- Nunca grave dados de cliente no Git. Todo material do pedido pertence a `.metai-work/`.
- Nunca exclua o legado durante o rollout; consulte `docs/architecture/dead-code-register.md`.

## Disponibilidade do MCP

- Um MCP apontando para `localhost` deve permanecer com `required = false` em `.codex/config.toml`.
- A indisponibilidade do MCP não pode impedir abrir o projeto, ler tarefas anteriores ou iniciar uma conversa no Codex.
- Se o MCP estiver offline, explique a indisponibilidade e oriente iniciar o site; não altere a configuração para obrigatória.
- `required = true` só poderá ser avaliado para um endpoint HTTPS estável, monitorado e com fallback operacional, depois de um teste de inicialização com o endpoint indisponível.
- Antes de alterar `.codex/config.toml`, execute `npm test`; há um contrato que impede MCP local obrigatório.

## Comando de ativação científica no Codex

Ao receber a frase **“Assuma o próximo pedido pago disponível e execute a esteira MetAI com revisão entre as etapas.”**:

1. chame `metai_get_my_active_order`; retome a atribuição existente, se houver;
2. caso contrário, chame `metai_list_ready_orders` e depois `metai_claim_next_order`;
3. se nenhum pedido estiver disponível, informe isso e pare;
4. carregue `metai_get_order_context` e crie `.metai-work/orders/<order-number>/`;
5. execute exatamente um agente científico por vez, na ordem definida abaixo;
6. nunca permita que um agente científico reserve, libere, reatribua ou entregue o pedido.

## Ordem e revisão obrigatória

| Ordem | Etapa MCP | Agente |
|---|---|---|
| 1 | `pico_search` | `pico_search_specialist` |
| 2 | `harvest_dedup` | `harvest_dedup_specialist` |
| 3 | `screening` | `screening_specialist` |
| 4 | `extraction_rob` | `extraction_rob_specialist` |
| 5 | `statistical` | `statistical_specialist` |
| 6 | `manuscript` | `manuscript_specialist` |

Para cada etapa:

1. chame `metai_start_stage`;
2. forneça ao agente somente o contexto necessário e os outputs aprovados anteriores;
3. salve arquivos em `.metai-work/orders/<order-number>/<stage-key>/`;
4. produza JSON com `schema_version`, `source_registry` e o contrato de `src/pipeline/schemas/` correspondente;
5. valide localmente e chame `metai_save_stage_draft`;
6. apresente ao funcionário: resumo, fontes, limitações, arquivos e alertas;
7. aguarde uma decisão humana explícita;
8. somente após confirmação, chame `metai_review_stage` com `confirmation=true`;
9. em `changes_requested`, corrija a mesma etapa antes de prosseguir.

Não inicie uma etapa enquanto a anterior não estiver `approved`. Não paralelize etapas científicas.

## Integridade científica

- É proibido inventar estudos, DOI, PMID, PMCID, registros, citações, números, efeitos, amostras ou avaliações RoB.
- Toda fonte utilizada precisa constar em `source_registry` com identificador verificável.
- Ausência de evidência deve ser declarada como ausência, não preenchida por plausibilidade.
- Mantenha dados extraídos separados de interpretação e preserve a proveniência até a linha/campo de origem quando possível.
- Resultados estatísticos precisam ser reproduzíveis por script e não podem ser inferidos pelo modelo.

## Artefatos e entrega

- Obtenha URL assinada com `metai_create_artifact_upload`; não grave URLs públicas.
- Calcule SHA-256 e tamanho real, envie e chame `metai_finalize_artifact`.
- Antes de entregar, recarregue o contexto e verifique seis aprovações e PDF final.
- `metai_release_order` e `metai_confirm_delivery` só podem ser chamados após confirmação explícita do funcionário.
- Falha de e-mail não desfaz a entrega; o item permanece na outbox administrativa.

## Retomada

O banco/MCP é a fonte de verdade. Ao iniciar nova conversa, sempre recarregue a atribuição e o contexto; arquivos locais são apoio, nunca o único estado do pedido.
