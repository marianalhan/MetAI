import masterWorkflow from './n8n_master_pipeline.json';
import sub1Workflow from './n8n_subworkflow_1_search.json';
import sub2Workflow from './n8n_subworkflow_2_screening.json';
import sub3Workflow from './n8n_subworkflow_3_extraction.json';
import sub4Workflow from './n8n_subworkflow_4_statistical.json';
import sub5Workflow from './n8n_subworkflow_5_manuscript.json';

export interface N8nWorkflowPackage {
  filename: string;
  name: string;
  stageName: string;
  description: string;
  jsonContent: object;
}

export const N8N_WORKFLOW_TEMPLATES: N8nWorkflowPackage[] = [
  {
    filename: 'metai_master_orchestrator.json',
    name: 'Master Pipeline Orchestrator',
    stageName: 'Orquestrador Geral',
    description: 'Workflow principal que recebe o webhook do MetAI e coordena os 5 subworkflows dos agentes.',
    jsonContent: masterWorkflow
  },
  {
    filename: 'metai_subworkflow_1_search.json',
    name: 'Subworkflow 1: PICO & Search Strategy',
    stageName: 'Busca & Protocolo',
    description: 'Gera a query booleana MeSH e executa busca no PubMed E-Utilities.',
    jsonContent: sub1Workflow
  },
  {
    filename: 'metai_subworkflow_2_screening.json',
    name: 'Subworkflow 2: Screening & PRISMA Flow',
    stageName: 'Triagem de Estudos',
    description: 'Triagem cega com LLM, justificativas de exclusão e contadores PRISMA 2020.',
    jsonContent: sub2Workflow
  },
  {
    filename: 'metai_subworkflow_3_extraction.json',
    name: 'Subworkflow 3: Extraction & Cochrane RoB 2',
    stageName: 'Extração de Dados',
    description: 'Extração estruturada de dados numéricos e avaliação de viés Cochrane RoB 2.',
    jsonContent: sub3Workflow
  },
  {
    filename: 'metai_subworkflow_4_statistical.json',
    name: 'Subworkflow 4: Statistical Synthesis & R',
    stageName: 'Análise Estatística',
    description: 'Executa a síntese quantitativa no motor R e gera Forest Plots.',
    jsonContent: sub4Workflow
  },
  {
    filename: 'metai_subworkflow_5_manuscript.json',
    name: 'Subworkflow 5: Manuscript & GRADE',
    stageName: 'Redação & Revisão',
    description: 'Redige o manuscrito científico IMRaD completo e tabela GRADE.',
    jsonContent: sub5Workflow
  }
];
