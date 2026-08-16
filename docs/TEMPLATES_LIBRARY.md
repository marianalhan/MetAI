# MetaFlow Templates Library

> A curated collection of exemplary meta-analyses. Used as
> methodological and lexical reference by the MetaFlow Prompt Packs.

---

## Why this library exists

Pesquisador iniciante não aprende rigor metodológico lendo guidelines. Aprende lendo papers que aplicaram bem o rigor.

A Templates Library é uma curadoria deliberada de como meta-análises são feitas em journals top da especialidade. Cada paper está aqui por uma razão específica, documentada neste arquivo.

A biblioteca não existe para o usuário ler os papers inteiros. Existe para o Claude do usuário referenciar trechos específicos quando ajuda com Methods, Results, Discussion. Os exemplares são aprendizado por demonstração.

## How papers are used in MetaFlow

Quando o usuário clica em um Prompt Pack que aceita exemplares (ex: M2 Title Generator, M10 Methods Drafter, M10 Discussion Drafter), o MetaFlow injeta no prompt:

1. Methods section completa do paper exemplar mais relevante
2. Trechos específicos da Discussion ou Results conforme a task
3. Captions de figuras e tabelas como contexto estrutural

O usuário vê apenas: "Pack pronto com 2 exemplares de European Urology como referência". A injeção é silenciosa.

## Inclusion criteria

Para um paper entrar na biblioteca, deve:

- Ser open access ou ter versão livre no PMC
- Ser PRISMA 2020 (ou extensão apropriada) compliant
- Estar em journal Q1 ou Q2 da especialidade
- Ter sido publicado a partir de 2021
- Ter license permissiva (CC-BY ou similar)
- Ter curator note detalhado escrito antes da entrada

## Exclusion / removal criteria

Um paper sai da biblioteca se:

- For retratado pela revista
- License mudar para restritiva
- Paper mais novo cobrir o mesmo arquétipo melhor
- Curator detectar problema metodológico significativo

A biblioteca é viva, não acumulativa.

## Coverage matrix

A biblioteca cobre dois eixos simultaneamente:

| Subspecialty        | Methodology archetype    | Paper | Status  |
|---------------------|--------------------------|-------|---------|
| Uro-onc prostate    | Diagnostic test accuracy | P1    | Pending extraction |
| Uro-onc kidney      | Network meta-analysis    | P2    | Pending extraction |
| Andrology           | Evidence synthesis       | P3    | Pending extraction |
| Endourology tech    | Mixed RCT/observational  | B1    | Active  |
| Endourology pharma  | RCT-only meta-analysis   | B2    | Active  |

Adicionar novos papers sempre considera onde estão os buracos desta matriz.

---

## P1 PSMA PET prostate cancer staging

**Citation:** Bukavina L, Luckenbaugh AN, Hofman MS, et al.  
**Journal:** European Urology 2025. `DOI 10.1016/j.eururo.2025.02.003`  
**License:** CC-BY-NC-ND. PMC available.

### Why this paper is exemplary

1. **Best-in-class DTA template.** Aplica PRISMA-DTA corretamente com pooled sensitivity/specificity em modelos bivariados HSROC.

2. **Subgroup analyses metodologicamente rigorosas.** Por radiotracador (68Ga vs 18F-PSMA), por tipo de resposta (per-patient vs per-lesion), por contexto clínico.

3. **QUADAS-2 aplicado exemplar.** Todos os 4 domínios analisados. Tabela de RoB visualmente didática.

4. **Discussion modelo de honestidade científica.** Discute heterogeneidade, viés de espectro, dependência do PCR como gold standard imperfeito.

### Methodological signature

- Type: Diagnostic Test Accuracy (DTA)
- Reporting: PRISMA-DTA 2018
- Pooling: bivariate random-effects, HSROC curves
- RoB tool: QUADAS-2
- GRADE: applied per outcome (sensitivity, specificity)
- Heterogeneity: I² + Cochran's Q + meta-regression

### Where to use as reference in MetaFlow

- **M1 PRISMA preview.** Fluxograma com múltiplas bases de dados.
- **M2 PICOT.** Formulação DTA "diagnostic accuracy of X for staging Y in population Z".
- **M8 RoB.** Aplicação exemplar de QUADAS-2.
- **M9 Statistics.** Bivariate model, HSROC curve, funnel plot.
- **M10 Methods.** Como descrever protocolo DTA em prosa contínua.

### Caveats

Use apenas para meta-análises diagnósticas. Para intervenção terapêutica, prefira P2 ou B1. A complexidade do bivariate model pode intimidar iniciantes em estatística.

---

## P2 Ablative therapies RCC network meta-analysis

**Citation:** EAU Renal Cell Carcinoma Guidelines Panel.  
**Journal:** European Urology 2024. `DOI 10.1016/S1470-2045(24)00731-9`  
**License:** EAU panel-supported. PMC available.

### Why this paper is exemplary

1. **Gold-standard NMA exemplar.** Compara 5 modalidades (crioterapia, microwave, RFA, SBRT, nefrectomia parcial) onde não há head-to-head RCTs entre todas.

2. **Indirect comparisons rigorosas.** Modelos frequentistas e Bayesianos com checagem de consistência. SUCRA rankings com interpretação clínica.

3. **Network plot visualmente exemplar.** Output típico do netmeta R package, didático.

4. **Assumptions de transitividade discutidas.** Modelo de honestidade sobre similaridade entre estudos.

### Methodological signature

- Type: Network Meta-Analysis (NMA)
- Reporting: PRISMA-NMA extension
- Pooling: frequentist (netmeta) + Bayesian (gemtc) sensitivity
- RoB tool: ROBINS-I para observacional, RoB 2.0 para RCTs
- GRADE: CINeMA framework
- Heterogeneity: tau² + node-splitting + design-by-treatment interaction

### Where to use as reference in MetaFlow

- **M2 PICOT.** Pergunta multi-braços — como não limitar a 1 comparador.
- **M3 Search Strategy.** Boolean string complexa para múltiplas intervenções.
- **M9 Statistics.** NMA, SUCRA rankings, frequentist vs Bayesian.
- **M10 Discussion.** Argumentação clínica quando rankings não são definitivos.

### Caveats

NMA é técnica avançada. Use apenas quando o projeto tem 3+ comparadores. A complexidade do CINeMA framework pode exigir treinamento adicional.

---

## P3 EAU Male Infertility Guidelines 2025

**Citation:** Minhas S, Boeri L, Capogrosso P, et al.  
**Journal:** European Urology 2025. `DOI 10.1016/j.eururo.2025.02.025`  
**License:** EAU Guidelines Panel.

### Why this paper is exemplary

1. **Guideline-level evidence synthesis.** Integra dezenas de meta-análises em recomendações acionáveis.

2. **SoR baseada em GRADE exemplar.** Cada recomendação tem rationale, evidence summary e Strength of Recommendation justificado.

3. **Cobertura ampla.** Varicocele, oligospermia, azoospermia, hormonal therapy, lifestyle, cirurgia. Modelo de organização por subtópicos.

4. **Linguagem pragmática.** Documento que clínicos vão usar. Modelo de prosa científica acessível.

### Methodological signature

- Type: Guideline-level umbrella review
- Reporting: references 50+ PRISMA-compliant SRs
- GRADE: applied per recommendation (Strong vs Weak)
- RoB underlying: AMSTAR-2
- Hierarchy: RCT > observacional > expert opinion

### Where to use as reference in MetaFlow

- **M1 GRADE.** Strong vs Weak recommendations em escala.
- **M3 Search Strategy.** Como dividir busca enorme em múltiplos PICOT.
- **M10 Discussion.** Integrar evidência desigual em narrativa coerente.
- **M10 Limitations.** Honestidade epistêmica em larga escala.

### Caveats

NÃO serve como template para SR primária de PICOT focado. Para isso, use B1 ou B2. Para journals Q1 não-guideline, prefira P1 ou P2 como modelo lexical.

---

## B1 Suction in Ureterorenoscopy

**Citation:** Tzelves L, Geraghty R, Juliebo-Jones P, et al.  
**Journal:** BJUI Compass 2024. `DOI 10.1002/bco2.408`  
**PMC:** PMC11479806. **License:** CC-BY.  
**PROSPERO:** CRD42023482360.

### Why this paper is exemplary

1. **Mixed-design meta-analysis realista.** 4 RCTs + 12 observacionais. Mostra como não desistir de meta-análise quando RCTs são limitados.

2. **PROSPERO registrado.** CRD42023482360 com protocolo público. Modelo do registration step.

3. **RoB 2.0 e ROBINS-I aplicados em paralelo.** Sensitivity analyses separadas por design de estudo.

4. **Tema clinicamente relevante.** S-UAS vs T-UAS, mini-PCNL com suction. Forest plots reusáveis.

5. **Citado nas EAU Urolithiasis Guidelines.** Validação externa de qualidade metodológica.

### Methodological signature

- Type: Mixed RCT/observational SR + meta-analysis
- Reporting: PRISMA 2020
- Pooling: random-effects (DerSimonian-Laird), OR/MD
- RoB tool: RoB 2.0 + ROBINS-I, sensitivity por design
- GRADE: applied per outcome
- Heterogeneity: I² + Cochran's Q + subgroup analysis

### Where to use as reference in MetaFlow

- **M2 PICOT.** Pergunta clínica focada e direta — replicável.
- **M2 PROSPERO.** Protocolo público exemplar com nível de detalhe correto.
- **M5 Screening.** Dual independent screening + Cohen Kappa reportado.
- **M9 Forest plots.** Múltiplos outcomes com visualização limpa.
- **M10 Methods.** Prosa que justifica cada escolha metodológica em mixed-designs.

### Caveats

Para RCTs apenas, prefira B2 como template estrutural. A heterogeneidade clínica alta gera I² elevados; Discussion lida bem com isso mas pode confundir iniciantes que esperam I² baixo como critério de sucesso.

---

## B2 Preoperative alpha-blockers ureteroscopy

**Citation:** Bhojani N, Chew BH, Bhattacharyya S, et al.  
**Journal:** BJUI Compass 2024. `DOI 10.1002/bco2.358`  
**PMC:** PMC11249831. **License:** CC-BY.

### Why this paper is exemplary

1. **Padrão didático de meta-análise iniciante.** 15 RCTs, 1653 pacientes, formato textbook. Modelo limpo.

2. **Economia de palavras exemplar.** Cada seção no tamanho ideal. Methods não prolixo, Discussion não especulativo.

3. **Múltiplos outcomes consistentes.** Need for dilatation, stone access failure, residual stones, complications, OR time. Cada um com forest plot próprio.

4. **GRADE rigoroso per-outcome.** Demonstra que rigor não exige paper longo.

5. **Limitations honestas.** Reconhece sem se desculpar excessivamente.

### Methodological signature

- Type: RCT-only meta-analysis
- Reporting: PRISMA 2020
- Pooling: random-effects (DerSimonian-Laird), RR/MD
- RoB tool: RoB 2.0
- GRADE: applied per outcome
- Heterogeneity: I² + Cochran's Q + sensitivity analysis
- Publication bias: funnel plot + Egger's test

### Where to use as reference in MetaFlow

- **M1 PRISMA preview.** Fluxograma didático de 4 caixas — números claros.
- **M1 GRADE.** SoF Table exemplar com 5 outcomes e certainty justificada.
- **M2 PICOT.** Pergunta mais limpa do conjunto — modelo de simplicidade.
- **M9 Statistics.** Random-effects modelo padrão para iniciantes.
- **M10 Results.** 5 forest plots reportados em prosa sem repetição.
- **M10 Limitations.** Honestidade calibrada — reconhece sem se desculpar.

### Caveats

Para mistura de designs, B1 é melhor. Para múltiplos comparadores, P2. Escopo deliberadamente restrito (1 intervenção, 1 setting cirúrgico) — não aborda NMA, IPD ou DTA.

---

## How to add a new paper to the library

1. Verificar critérios de inclusão acima
2. Identificar onde o paper se encaixa na coverage matrix
3. Adicionar entrada em `scripts/extract-templates/papers.config.ts`
4. Rodar `python extract.py` (baixa PDF, gera markdown, extrai figuras via Docling)
5. Escrever `curator_note_full` neste arquivo seguindo a estrutura das 4 seções
6. Adicionar `curator_note_full` no `metadata.json` gerado pelo extractor
7. Rodar `npm run seed:templates` para popular `reference_papers` e `reference_paper_assets`
8. Commit do `papers.config.ts` + `TEMPLATES_LIBRARY.md` atualizado

## How to remove a paper

1. Verificar critério de remoção acima
2. Marcar paper como `archived: true` no banco (nunca deletar)
3. Remover entrada de `papers.config.ts`
4. Mover curator note para seção **Archived** deste arquivo com razão documentada
5. Commit

---

## Maintenance schedule

A cada 6 meses, curator deve:

1. Verificar se algum paper foi retratado (PubPeer, journals)
2. Verificar se license mudou
3. Identificar gaps na coverage matrix
4. Pesquisar candidatos novos para gaps
5. Atualizar este arquivo se houver mudanças

---

## Curators

- **Initial curation (April 2026):** Leonardo Olímpio
- Future curators: documentar ao adicionar/remover papers
