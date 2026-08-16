# Determinism First, BYOC Second, API Last

Toda feature do MetaFlow passa por uma escada de 3 níveis antes de virar código.

## Nível 1 — Determinismo (first choice)

A feature pode ser expressa como função matemática, lookup em banco, regra explícita publicada (GRADE algorithm, Cochrane handbook), ou template? Se sim, implementar em TypeScript puro.

**Exemplos:** SoF Table, PRISMA Flow Diagram, Forest plot rendering, GRADE certainty algorithm, RoB traffic light visualization, Cohen Kappa calculator, R code generator (templates), Methods auto-drafting, Boolean string generator.

## Nível 2 — BYOC Prompt Pack (default for true AI tasks)

A feature precisa de criatividade, geração de texto natural, conhecimento amplo da literatura, ou interpretação subjetiva? Se sim, e não for sensível a tempo, virar Prompt Pack. Usuário roda em sua própria conta Claude.

**Exemplos:** Title Generator, Existing Reviews Search, MeSH term suggester, Title/Abstract AI scoring, PDF extraction (texto livre), Discussion drafting, Research Question Polisher.

## Nível 3 — API integration (last resort)

A feature precisa de IA em tempo real, com baixíssima latência, e o usuário não pode interromper o fluxo para ir ao Claude.ai? Apenas então, considerar API. Mesmo assim, oferecer fallback BYOC.

## Resultado da auditoria do PRD v1.0

| Nível | Quantidade | Exemplos |
|-------|-----------|---------|
| 1 — Determinístico | 9 features | PRISMA Flow, Forest plot, GRADE, RoB, R codegen |
| 2 — BYOC | 5 features | Title Generator, PROSPERO Draft, MeSH AI, Discussion AI |
| 3 — API | 0 features | — |

## Por que isso importa

1. **Custo zero real** — estudantes e residentes de LMICs usam Claude.ai gratuito. O produto permanece inclusivo.
2. **Educação em prompt-engineering** — o usuário aprende a pedir ao Claude, não consome uma caixa preta.
3. **Risco regulatório reduzido** — MetaFlow não intermedia IA em pesquisa biomédica. Auditoria fica com o usuário.
4. **Resiliência** — se a Anthropic estiver instável, MetaFlow continua útil. A lógica determinística está no navegador.
5. **Sem lock-in** — funciona com Claude, ChatGPT, Gemini ou qualquer LLM futuro.
