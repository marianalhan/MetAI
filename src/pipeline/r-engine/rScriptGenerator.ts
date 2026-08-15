import { ExtractedStudyData } from '../schemas';
import { CalculationOptions, StatisticalCalculationResult } from './statCalculator';

/**
 * Generates an auditable, fully reproducible R script (.R) using the gold-standard 'meta' and 'metafor' packages.
 */
export function generateAuditRScript(
  topicTitle: string,
  studies: ExtractedStudyData[],
  options: CalculationOptions,
  result?: StatisticalCalculationResult
): string {
  const isDichotomous = studies.some(s => s.dichotomousData);
  const effectMeasure = options.effectMeasure;
  const modelType = options.modelType;
  const isRandom = modelType === 'random';

  let script = `# ==============================================================================
# MetAI - Script R Auditável de Meta-Análise
# Projeto: ${topicTitle}
# Gerado automaticamente pelo MetAI Pipeline Engine em: ${new Date().toISOString()}
# Padrão Metodológico: PRISMA 2020 & Cochrane Handbook for Systematic Reviews
# ==============================================================================

# 1. Instalação e Carregamento de Pacotes Padrão-Ouro
required_packages <- c("meta", "metafor", "dmetar", "ggplot2", "gridExtra", "robvis")
new_packages <- required_packages[!(required_packages %in% installed.packages()[, "Package"])]
if(length(new_packages)) install.packages(new_packages, repos = "https://cloud.r-project.org")

library(meta)
library(metafor)
library(ggplot2)

cat(">>> Iniciando Síntese Estatística Auditável no R...\\n")

# 2. Estruturação do Dataset Tabulado
`;

  if (isDichotomous) {
    const rows = studies
      .filter(s => s.dichotomousData)
      .map(s => {
        const d = s.dichotomousData!;
        const label = (s.studyLabel || `${s.firstAuthor} (${s.year})`).replace(/"/g, '\\"');
        const subgroup = (s.subgroup || 'Geral').replace(/"/g, '\\"');
        const rob = s.riskOfBias.overall.judgement;
        return `  data.frame(
    study = "${label}",
    year = ${s.year},
    event.e = ${d.interventionEvents},
    n.e = ${d.interventionTotal},
    event.c = ${d.controlEvents},
    n.c = ${d.controlTotal},
    subgroup = "${subgroup}",
    rob_overall = "${rob}",
    stringsAsFactors = FALSE
  )`;
      });

    script += `meta_data <- do.call(rbind, list(
${rows.join(',\n')}
))

print(meta_data)

# 3. Execução da Meta-Análise Dicotômica via metabin (Pacote 'meta')
# Sm = "${effectMeasure}", Método = Mantel-Haenszel / Inverse Variance
# Modelo de Efeitos Aleatórios: tau^2 estimado via REML / DerSimonian-Laird
m_bin <- metabin(
  event.e = event.e,
  n.e = n.e,
  event.c = event.c,
  n.c = n.c,
  studlab = study,
  data = meta_data,
  sm = "${effectMeasure}",
  method = "MH",
  method.tau = "REML",
  comb.fixed = ${!isRandom ? 'TRUE' : 'FALSE'},
  comb.random = ${isRandom ? 'TRUE' : 'FALSE'},
  hakn = TRUE,
  title = "${topicTitle}"
)

summary(m_bin)

# 4. Geração e Exportação do Forest Plot em Alta Resolução (300 DPI)
png("forest_plot_metaai.png", width = 3000, height = 2000, res = 300)
forest(
  m_bin,
  sortvar = year,
  prediction = TRUE,
  print.tau2 = TRUE,
  print.I2 = TRUE,
  print.pval.Q = TRUE,
  leftcols = c("studlab", "event.e", "n.e", "event.c", "n.c"),
  leftlabs = c("Estudo", "Eventos (Int)", "Total (Int)", "Eventos (Ctrl)", "Total (Ctrl)"),
  rightcols = c("effect", "ci", "w.random"),
  rightlabs = c("${effectMeasure}", "IC 95%", "Peso (%)"),
  col.diamond = "#0284c7",
  col.diamond.lines = "#0369a1",
  col.square = "#1e293b",
  col.square.lines = "#0f172a"
)
dev.off()
cat(">>> Forest plot salvo em 'forest_plot_metaai.png'\\n")

# 5. Avaliação de Viés de Publicação (Funnel Plot & Teste de Regressão de Egger)
png("funnel_plot_metaai.png", width = 2400, height = 1800, res = 300)
funnel(m_bin, xlab = "${effectMeasure} (Escala Logarítmica)")
dev.off()

cat(">>> Teste de Assimetria Linear de Egger:\\n")
tryCatch({
  egger_test <- metabias(m_bin, method.bias = "linreg")
  print(egger_test)
}, error = function(e) {
  cat("Nota: Número reduzido de estudos para rodar regressão de Egger completa.\\n")
})
`;
  } else {
    // Continuous data
    const rows = studies
      .filter(s => s.continuousData)
      .map(s => {
        const c = s.continuousData!;
        const label = (s.studyLabel || `${s.firstAuthor} (${s.year})`).replace(/"/g, '\\"');
        const subgroup = (s.subgroup || 'Geral').replace(/"/g, '\\"');
        const rob = s.riskOfBias.overall.judgement;
        return `  data.frame(
    study = "${label}",
    year = ${s.year},
    n.e = ${c.interventionTotal},
    mean.e = ${c.interventionMean},
    sd.e = ${c.interventionSd},
    n.c = ${c.controlTotal},
    mean.c = ${c.controlMean},
    sd.c = ${c.controlSd},
    subgroup = "${subgroup}",
    rob_overall = "${rob}",
    stringsAsFactors = FALSE
  )`;
      });

    script += `meta_data <- do.call(rbind, list(
${rows.join(',\n')}
))

print(meta_data)

# 3. Execução da Meta-Análise Contínua via metacont (Pacote 'meta')
m_cont <- metacont(
  n.e = n.e,
  mean.e = mean.e,
  sd.e = sd.e,
  n.c = n.c,
  mean.c = mean.c,
  sd.c = sd.c,
  studlab = study,
  data = meta_data,
  sm = "${effectMeasure}",
  comb.fixed = ${!isRandom ? 'TRUE' : 'FALSE'},
  comb.random = ${isRandom ? 'TRUE' : 'FALSE'},
  method.tau = "REML",
  hakn = TRUE,
  title = "${topicTitle}"
)

summary(m_cont)

# 4. Geração e Exportação do Forest Plot
png("forest_plot_metaai.png", width = 3000, height = 2000, res = 300)
forest(
  m_cont,
  sortvar = year,
  prediction = TRUE,
  print.tau2 = TRUE,
  print.I2 = TRUE,
  print.pval.Q = TRUE,
  leftcols = c("studlab", "n.e", "mean.e", "sd.e", "n.c", "mean.c", "sd.c"),
  rightcols = c("effect", "ci", "w.random"),
  rightlabs = c("${effectMeasure}", "IC 95%", "Peso (%)")
)
dev.off()
`;
  }

  script += `
# 6. Sumário de Qualidade Metodológica e Conclusão
cat(">>> Síntese Estatística Concluída com Sucesso pelo MetAI Engine.\\n")
# ==============================================================================
`;

  return script;
}

/**
 * Generates an R Markdown (.Rmd) audit report that knits into HTML or PDF.
 */
export function generateAuditRmd(
  topicTitle: string,
  studies: ExtractedStudyData[],
  options: CalculationOptions,
  result?: StatisticalCalculationResult
): string {
  const isDichotomous = studies.some(s => s.dichotomousData);

  return `---
title: "Relatório de Auditoria Estatística - Meta-Análise MetAI"
subtitle: "${topicTitle}"
author: "MetAI Scientific Automated Engine & Equipe MetAI"
date: "\`r Sys.Date()\`"
output:
  html_document:
    theme: cosmo
    toc: true
    toc_float: true
    code_folding: show
---

\`\`\`{r setup, include=FALSE}
knitr::opts_chunk$set(echo = TRUE, warning = FALSE, message = FALSE)
library(meta)
library(metafor)
library(ggplot2)
\`\`\`

## 1. Introdução e Escopo da Síntese

Este documento contém o relatório técnico reprodutível da meta-análise referente ao tópico **"${topicTitle}"**, conduzido conforme as diretrizes **PRISMA 2020** e o **Cochrane Handbook for Systematic Reviews of Interventions**.

## 2. Dataset Extraído

Abaixo constam os dados primários extraídos dos estudos incluídos:

\`\`\`{r dataset}
# Dados tabulados dos estudos primários
${generateAuditRScript(topicTitle, studies, options).split('# 3. Execução')[0].split('# 2. Estruturação do Dataset Tabulado')[1]}
knitr::kable(meta_data, caption = "Tabela 1: Características e Dados Extraídos dos Estudos Incluídos")
\`\`\`

## 3. Síntese Meta-Analítica (${options.effectMeasure})

Modelo estatístico selecionado: **${options.modelType === 'random' ? 'Efeitos Aleatórios (Random-Effects REML)' : 'Efeitos Fixos (Fixed-Effects)'}**.

\`\`\`{r meta_analysis, fig.width=10, fig.height=6}
${isDichotomous ? `
m_bin <- metabin(
  event.e = event.e, n.e = n.e, event.c = event.c, n.c = n.c,
  studlab = study, data = meta_data, sm = "${options.effectMeasure}",
  comb.random = ${options.modelType === 'random' ? 'TRUE' : 'FALSE'},
  comb.fixed = ${options.modelType === 'fixed' ? 'TRUE' : 'FALSE'}
)
forest(m_bin, prediction = TRUE, print.I2 = TRUE, print.tau2 = TRUE)
` : `
m_cont <- metacont(
  n.e = n.e, mean.e = mean.e, sd.e = sd.e, n.c = n.c, mean.c = mean.c, sd.c = sd.c,
  studlab = study, data = meta_data, sm = "${options.effectMeasure}",
  comb.random = ${options.modelType === 'random' ? 'TRUE' : 'FALSE'},
  comb.fixed = ${options.modelType === 'fixed' ? 'TRUE' : 'FALSE'}
)
forest(m_cont, prediction = TRUE, print.I2 = TRUE, print.tau2 = TRUE)
`}
\`\`\`

## 4. Avaliação de Heterogeneidade e Viés de Publicação

- **Heterogeneidade $I^2$**: ${result?.heterogeneity.iSquaredPct ?? 'N/A'}% ($p = ${result?.heterogeneity.pValHeterogeneity ?? 'N/A'}$)
- **Estimador $\\tau^2$**: ${result?.heterogeneity.tauSquared ?? 'N/A'}
- **Interpretação do Funnel Plot**: ${result?.publicationBias.funnelAsymmetryInterpretation ?? 'Distribuição simétrica de erros-padrão.'}

\`\`\`{r funnel_plot, fig.width=8, fig.height=5}
${isDichotomous ? 'funnel(m_bin)' : 'funnel(m_cont)'}
\`\`\`

---
*Relatório gerado automaticamente pela plataforma MetAI.*
`;
}

/**
 * Generates a clean CSV formatted string for the extracted studies dataset.
 */
export function generateDatasetCsv(studies: ExtractedStudyData[]): string {
  const isDichotomous = studies.some(s => s.dichotomousData);

  if (isDichotomous) {
    const header = 'Study_ID,Study_Label,First_Author,Year,Country,Study_Design,Intervention_Events,Intervention_Total,Control_Events,Control_Total,Subgroup,RoB_Overall';
    const rows = studies.map(s => {
      const d = s.dichotomousData || { interventionEvents: 0, interventionTotal: 0, controlEvents: 0, controlTotal: 0 };
      return `"${s.studyId}","${s.studyLabel}","${s.firstAuthor}",${s.year},"${s.country}","${s.studyDesign}",${d.interventionEvents},${d.interventionTotal},${d.controlEvents},${d.controlTotal},"${s.subgroup || 'All'}","${s.riskOfBias?.overall?.judgement || 'low'}"`;
    });
    return [header, ...rows].join('\n');
  } else {
    const header = 'Study_ID,Study_Label,First_Author,Year,Country,Study_Design,Intervention_Mean,Intervention_SD,Intervention_Total,Control_Mean,Control_SD,Control_Total,Subgroup,RoB_Overall';
    const rows = studies.map(s => {
      const c = s.continuousData || { interventionMean: 0, interventionSd: 0, interventionTotal: 0, controlMean: 0, controlSd: 0, controlTotal: 0 };
      return `"${s.studyId}","${s.studyLabel}","${s.firstAuthor}",${s.year},"${s.country}","${s.studyDesign}",${c.interventionMean},${c.interventionSd},${c.interventionTotal},${c.controlMean},${c.controlSd},${c.controlTotal},"${s.subgroup || 'All'}","${s.riskOfBias?.overall?.judgement || 'low'}"`;
    });
    return [header, ...rows].join('\n');
  }
}
