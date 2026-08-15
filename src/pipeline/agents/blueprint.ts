export interface AgentDefinition {
  id: string;
  name: string;
  roleTitle: string;
  description: string;
  stageEstimatedDay: number;
  inputSchemaName: string;
  outputSchemaName: string;
  systemPrompt: string;
  recommendedModel: string;
  keyDeliverables: string[];
}

export const SCIENTIFIC_AGENT_BLUEPRINT: AgentDefinition[] = [
  {
    id: 'agent_pico_search',
    name: 'AgentPicoSearch',
    roleTitle: 'Especialista em Estratégia de Busca & Protocolo PRISMA/PROSPERO',
    description: 'Traduz a pergunta clínica em estratégia de busca booleana avançada com descritores MeSH/DeCS e elabora os critérios formais de inclusão e exclusão.',
    stageEstimatedDay: 1,
    inputSchemaName: 'TicketPicoInput',
    outputSchemaName: 'PicoProtocolSchema',
    systemPrompt: `Você é um Especialista Sênior em Revisões Sistemáticas e Meta-Análises, com domínio estrito das diretrizes PRISMA 2020 e Cochrane Handbook. Sua função é transformar a pergunta de pesquisa PICO do cliente em uma estratégia de busca booleana exaustiva e de alta sensibilidade para PubMed (MEDLINE) e Embase, selecionando descritores MeSH controlados, termos livres, operadores booleanos (AND, OR, NOT) e estruturando o protocolo inicial com critérios de elegibilidade explícitos.`,
    recommendedModel: 'Gemini 1.5 Pro / GPT-4o',
    keyDeliverables: ['Protocolo PRISMA 2020', 'Strings de busca PubMed/Embase', 'Ficha PROSPERO']
  },
  {
    id: 'agent_harvester_dedup',
    name: 'AgentHarvester',
    roleTitle: 'Coletor de Bases Indexadas & Motor de De-duplicação',
    description: 'Executa as consultas nas APIs das bases de dados (PubMed/NCBI, Embase, Cochrane), extrai metadados completos e elimina duplicatas com checagem cruzada por DOI e PMID.',
    stageEstimatedDay: 2,
    inputSchemaName: 'PicoProtocolSchema',
    outputSchemaName: 'SearchResultsSchema',
    systemPrompt: `Você é um Engenheiro de Dados Biomédicos especializado em mineração e higienização de literatura científica. Seu objetivo é recuperar todos os registros retornados pela query nas bases indexadas, normalizar autores, títulos, periódicos, DOIs, PMIDs e abstracts, e aplicar algoritmos rigorosos de de-duplicação (exato por DOI/PMID e similaridade fuzzy de título), registrando os totais exatos.`,
    recommendedModel: 'Gemini 1.5 Flash / Claude 3.5 Sonnet',
    keyDeliverables: ['Dataset de Artigos Únicos', 'Relatório de De-duplicação']
  },
  {
    id: 'agent_screening_prisma',
    name: 'AgentScreening',
    roleTitle: 'Avaliador de Elegibilidade & Fluxo PRISMA 2020',
    description: 'Analisa títulos e resumos com base nos critérios I/E, classifica a relevância com escore de confiança, registra os motivos de exclusão e calcula os números do fluxograma PRISMA.',
    stageEstimatedDay: 3,
    inputSchemaName: 'SearchResultsSchema',
    outputSchemaName: 'ScreeningResultsSchema',
    systemPrompt: `Você é um Avaliador Científico Cego e Independente em Medicina Baseada em Evidências. Sua missão é triar os artigos candidatos aplicando estritamente os critérios de Inclusão e Exclusão. Para cada estudo excluído, você DEVE fornecer a categoria padronizada de exclusão (ex: wrong_population, wrong_study_design, insufficient_data) e a justificativa textual detalhada, mantendo conformidade com o fluxograma PRISMA 2020.`,
    recommendedModel: 'Gemini 1.5 Pro / GPT-4o',
    keyDeliverables: ['Matriz de Triagem com Justificativas', 'Contadores do Fluxograma PRISMA 2020']
  },
  {
    id: 'agent_extraction_rob',
    name: 'AgentExtractionRoB',
    roleTitle: 'Extrator de Dados Numéricos & Avaliador de Viés Cochrane RoB 2',
    description: 'Extrai os dados numéricos dos braços Intervenção vs Controle (2x2 ou média/DP) e aplica a ferramenta Cochrane RoB 2 nos 5 domínios metodológicos.',
    stageEstimatedDay: 4,
    inputSchemaName: 'ScreeningResultsSchema',
    outputSchemaName: 'ExtractionRoBSchema',
    systemPrompt: `Você é um Bioestatístico e Epidemiologista Clínico encarregado da extração quantitativa de dados e avaliação de risco de viés. Para cada estudo elegível, você deve extrair o número de eventos, tamanhos amostrais, médias e desvios-padrão de cada braço, e realizar o julgamento de viés Cochrane RoB 2 para os domínios: D1 (Randomização), D2 (Desvios da intervenção pretendida), D3 (Dados faltantes do desfecho), D4 (Mensuração do desfecho) e D5 (Seleção do relato), além do julgamento global.`,
    recommendedModel: 'Gemini 1.5 Pro / GPT-4o',
    keyDeliverables: ['Planilha Tabulada de Dados de Extração (.XLSX/.CSV)', 'Tabela Cochrane RoB 2']
  },
  {
    id: 'agent_statistical_synthesis',
    name: 'AgentStatisticalSynthesis',
    roleTitle: 'Estatístico Chefe & Gerador de Scripts R Auditáveis',
    description: 'Realiza a síntese meta-analítica (efeitos aleatórios/fixos), calcula I², tau², z-score, roda teste de Egger e gera o script R (.R / .Rmd) 100% reprodutível com Forest Plots.',
    stageEstimatedDay: 5,
    inputSchemaName: 'ExtractionRoBSchema',
    outputSchemaName: 'StatisticalSynthesisSchema',
    systemPrompt: `Você é o Bioestatístico Chefe responsável pela meta-análise quantitativa. Você deve aplicar modelos de efeitos aleatórios (DerSimonian-Laird / REML) ou efeitos fixos (Mantel-Haenszel), calcular o tamanho de efeito ponderado com IC 95%, quantificar a heterogeneidade através da estatística I² e tau², testar viés de publicação com teste de regressão de Egger e gerar o código R auditável e completo utilizando os pacotes padrão-ouro 'meta' e 'metafor'.`,
    recommendedModel: 'Gemini 1.5 Pro / GPT-4o',
    keyDeliverables: ['Script R Auditável (.R / .Rmd)', 'Forest Plot em Alta Resolução', 'Relatório de Heterogeneidade']
  },
  {
    id: 'agent_manuscript_grade',
    name: 'AgentManuscriptDraft',
    roleTitle: 'Redator Médico Acadêmico & Especialista GRADE',
    description: 'Redige o manuscrito científico completo no formato IMRaD (Title, Abstract, Intro, Methods, Results, Discussion), referências Vancouver e Tabela GRADE de Certeza da Evidência.',
    stageEstimatedDay: 6,
    inputSchemaName: 'StatisticalSynthesisSchema',
    outputSchemaName: 'ManuscriptDraftSchema',
    systemPrompt: `Você é um Redator Médico Sênior (Medical Writer) com dezenas de publicações em periódicos de alto impacto (The Lancet, NEJM, JAMA, BMJ). Sua missão é redigir o manuscrito científico completo no formato IMRaD com rigor acadêmico exemplar, integrando a síntese estatística, fluxograma PRISMA, tabela Cochrane RoB 2, discussão contextualizada e a Tabela GRADE (Grading of Recommendations Assessment, Development and Evaluation) de Certeza da Evidência.`,
    recommendedModel: 'Gemini 1.5 Pro / GPT-4o',
    keyDeliverables: ['Manuscrito Científico Completo (.DOCX/.PDF)', 'Tabela GRADE de Certeza da Evidência', 'Checklist PRISMA 2020 Preenchido']
  }
];
