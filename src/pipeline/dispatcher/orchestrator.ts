import { Ticket, Deliverable } from '@/types';
import {
  PicoProtocolSchema,
  SearchResultsSchema,
  ScreeningResultsSchema,
  ExtractionRoBSchema,
  StatisticalSynthesisSchema,
  ManuscriptDraftSchema
} from '../schemas';
import {
  executePicoAgent,
  executeHarvesterAgent,
  executeScreeningAgent,
  executeExtractionAgent,
  executeStatisticalAgent,
  executeManuscriptAgent
} from '../agents';
import { generateForestPlotSvg, generateDatasetCsv } from '../r-engine';

export type PipelineStageKey = 
  | 'pico_search'
  | 'harvest_dedup'
  | 'screening'
  | 'extraction_rob'
  | 'statistical'
  | 'manuscript';

export interface StageExecutionLog {
  id: string;
  timestamp: string;
  stageKey: PipelineStageKey;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
  dataSnippet?: string;
}

export interface TicketAgentPipelineData {
  currentActiveStage: PipelineStageKey;
  executionMode: 'native' | 'n8n_webhook';
  n8nWebhookUrl?: string;
  stageStatus: Record<PipelineStageKey, 'idle' | 'running' | 'completed' | 'failed' | 'requires_review'>;
  logs: StageExecutionLog[];
  picoProtocol?: PicoProtocolSchema;
  searchResults?: SearchResultsSchema;
  screeningResults?: ScreeningResultsSchema;
  extractionRoB?: ExtractionRoBSchema;
  statisticalSynthesis?: StatisticalSynthesisSchema;
  manuscriptDraft?: ManuscriptDraftSchema;
  forestPlotSvg?: string;
  lastUpdated: string;
}

/**
 * Initializes empty agent pipeline state for a ticket if not present
 */
export function initializeTicketPipeline(ticket: Ticket): TicketAgentPipelineData {
  return {
    currentActiveStage: 'pico_search',
    executionMode: 'native',
    stageStatus: {
      pico_search: 'idle',
      harvest_dedup: 'idle',
      screening: 'idle',
      extraction_rob: 'idle',
      statistical: 'idle',
      manuscript: 'idle'
    },
    logs: [
      {
        id: `log-${Date.now()}-init`,
        timestamp: new Date().toISOString(),
        stageKey: 'pico_search',
        level: 'info',
        message: `Pipeline de agentes inicializada para o ticket #${ticket.orderNumber} (${ticket.topicTitle}). Aguardando início.`
      }
    ],
    lastUpdated: new Date().toISOString()
  };
}

/**
 * Executes a single specific stage in the pipeline
 */
export async function runPipelineStage(
  ticket: Ticket,
  pipelineData: TicketAgentPipelineData,
  stageToRun: PipelineStageKey,
  onLog?: (log: StageExecutionLog) => void
): Promise<{ updatedPipeline: TicketAgentPipelineData; newDeliverables: Deliverable[] }> {
  const updated = { ...pipelineData };
  updated.stageStatus[stageToRun] = 'running';
  updated.currentActiveStage = stageToRun;
  const newDeliverables: Deliverable[] = [];

  const addLog = (level: StageExecutionLog['level'], message: string, dataSnippet?: string) => {
    const log: StageExecutionLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      stageKey: stageToRun,
      level,
      message,
      dataSnippet
    };
    updated.logs.push(log);
    if (onLog) onLog(log);
  };

  try {
    switch (stageToRun) {
      case 'pico_search': {
        addLog('info', 'Agente 1 (AgentPicoSearch) iniciado: formulando descritores MeSH e queries booleanas...');
        const picoRes = await executePicoAgent(ticket);
        updated.picoProtocol = picoRes;
        updated.stageStatus.pico_search = 'completed';
        addLog('success', `Estratégia de busca concluída com ${picoRes.searchStrategy.meshTerms.length} termos MeSH. Ficha PROSPERO estruturada.`, picoRes.searchStrategy.pubmedQuery);
        
        newDeliverables.push({
          id: `deliv-proto-${Date.now()}`,
          name: `Protocolo PRISMA 2020 & Busca PubMed - ${ticket.orderNumber}.pdf`,
          type: 'protocol',
          fileUrl: '#',
          fileSize: '420 KB',
          uploadedAt: new Date().toISOString(),
          uploadedBy: 'AgentPicoSearch (IA)'
        });
        break;
      }

      case 'harvest_dedup': {
        if (!updated.picoProtocol) {
          updated.picoProtocol = await executePicoAgent(ticket);
        }
        addLog('info', 'Agente 2 (AgentHarvester) iniciado: consultando PubMed E-Utilities, Embase e Cochrane...');
        const searchRes = await executeHarvesterAgent(updated.picoProtocol);
        updated.searchResults = searchRes;
        updated.stageStatus.harvest_dedup = 'completed';
        addLog('success', `Coleta finalizada: ${searchRes.totalRecordsFound} registros brutos encontrados; ${searchRes.duplicatesRemoved} duplicatas removidas via DOI/PMID cruzado (${searchRes.uniqueRecords} estudos únicos).`);
        break;
      }

      case 'screening': {
        if (!updated.picoProtocol) updated.picoProtocol = await executePicoAgent(ticket);
        if (!updated.searchResults) updated.searchResults = await executeHarvesterAgent(updated.picoProtocol);

        addLog('info', 'Agente 3 (AgentScreening) iniciado: triagem cega de títulos e resumos com critérios I/E...');
        const screenRes = await executeScreeningAgent(updated.picoProtocol, updated.searchResults);
        updated.screeningResults = screenRes;
        updated.stageStatus.screening = 'completed';
        addLog('success', `Triagem concluída: ${screenRes.prismaCounters.studiesIncludedQuantitativeMetaAnalysis} ensaios clínicos randomizados aprovados para síntese quantitativa. Fluxograma PRISMA 2020 preenchido.`);

        newDeliverables.push({
          id: `deliv-prisma-${Date.now()}`,
          name: `Fluxograma PRISMA 2020 de Seleção de Estudos - ${ticket.orderNumber}.png`,
          type: 'prisma_flowchart',
          fileUrl: '#',
          fileSize: '850 KB',
          uploadedAt: new Date().toISOString(),
          uploadedBy: 'AgentScreening (IA)'
        });
        break;
      }

      case 'extraction_rob': {
        if (!updated.picoProtocol) updated.picoProtocol = await executePicoAgent(ticket);
        if (!updated.searchResults) updated.searchResults = await executeHarvesterAgent(updated.picoProtocol);
        if (!updated.screeningResults) updated.screeningResults = await executeScreeningAgent(updated.picoProtocol, updated.searchResults);

        addLog('info', 'Agente 4 (AgentExtractionRoB) iniciado: extraindo dados 2x2 dos braços e avaliando Cochrane RoB 2...');
        const extRes = await executeExtractionAgent(updated.picoProtocol, updated.screeningResults);
        updated.extractionRoB = extRes;
        updated.stageStatus.extraction_rob = 'completed';
        addLog('success', `Extração concluída para ${extRes.studies.length} estudos. Avaliação Cochrane RoB 2 finalizada em todos os 5 domínios.`);

        newDeliverables.push({
          id: `deliv-ext-${Date.now()}`,
          name: `Matriz de Extração de Dados & Cochrane RoB 2 - ${ticket.orderNumber}.xlsx`,
          type: 'extraction_sheet',
          fileUrl: '#',
          fileSize: '1.2 MB',
          uploadedAt: new Date().toISOString(),
          uploadedBy: 'AgentExtractionRoB (IA)'
        });
        break;
      }

      case 'statistical': {
        if (!updated.extractionRoB) {
          if (!updated.picoProtocol) updated.picoProtocol = await executePicoAgent(ticket);
          if (!updated.searchResults) updated.searchResults = await executeHarvesterAgent(updated.picoProtocol);
          if (!updated.screeningResults) updated.screeningResults = await executeScreeningAgent(updated.picoProtocol, updated.searchResults);
          updated.extractionRoB = await executeExtractionAgent(updated.picoProtocol, updated.screeningResults);
        }

        addLog('info', 'Agente 5 (AgentStatisticalSynthesis) iniciado: executando síntese no motor R com modelo de efeitos aleatórios...');
        const statRes = await executeStatisticalAgent(updated.extractionRoB);
        updated.statisticalSynthesis = statRes;
        updated.forestPlotSvg = generateForestPlotSvg(statRes);
        updated.stageStatus.statistical = 'completed';
        addLog('success', `Síntese meta-analítica concluída: ${statRes.effectMeasure} = ${statRes.pooledEffect} [${statRes.pooledCiLower}, ${statRes.pooledCiUpper}], p = ${statRes.pValue}, I² = ${statRes.heterogeneity.iSquaredPct}%. Script R gerado.`);

        newDeliverables.push({
          id: `deliv-forest-${Date.now()}`,
          name: `Forest Plot de Alta Resolução (300 DPI) & Script R - ${ticket.orderNumber}.png`,
          type: 'forest_plot',
          fileUrl: '#',
          fileSize: '2.4 MB',
          uploadedAt: new Date().toISOString(),
          uploadedBy: 'AgentStatisticalSynthesis & Motor R'
        });
        break;
      }

      case 'manuscript': {
        if (!updated.picoProtocol) updated.picoProtocol = await executePicoAgent(ticket);
        if (!updated.searchResults) updated.searchResults = await executeHarvesterAgent(updated.picoProtocol);
        if (!updated.screeningResults) updated.screeningResults = await executeScreeningAgent(updated.picoProtocol, updated.searchResults);
        if (!updated.extractionRoB) updated.extractionRoB = await executeExtractionAgent(updated.picoProtocol, updated.screeningResults);
        if (!updated.statisticalSynthesis) {
          updated.statisticalSynthesis = await executeStatisticalAgent(updated.extractionRoB);
          updated.forestPlotSvg = generateForestPlotSvg(updated.statisticalSynthesis);
        }

        addLog('info', 'Agente 6 (AgentManuscriptDraft) iniciado: redigindo manuscrito acadêmico IMRaD e tabela GRADE...');
        const docRes = await executeManuscriptAgent(
          ticket,
          updated.picoProtocol,
          updated.screeningResults,
          updated.extractionRoB,
          updated.statisticalSynthesis
        );
        updated.manuscriptDraft = docRes;
        updated.stageStatus.manuscript = 'completed';
        addLog('success', `Artigo completo redigido (${docRes.metadata.wordCount.body} palavras). Tabela GRADE de certeza anexada.`);

        newDeliverables.push(
          {
            id: `deliv-man-docx-${Date.now()}`,
            name: `Manuscrito Científico Completo - ${ticket.orderNumber}.docx`,
            type: 'manuscript_docx',
            fileUrl: '#',
            fileSize: '3.8 MB',
            uploadedAt: new Date().toISOString(),
            uploadedBy: 'AgentManuscriptDraft (IA)'
          },
          {
            id: `deliv-man-pdf-${Date.now()}`,
            name: `Artigo Diagramado Pronto para Submissão - ${ticket.orderNumber}.pdf`,
            type: 'manuscript_pdf',
            fileUrl: '#',
            fileSize: '4.5 MB',
            uploadedAt: new Date().toISOString(),
            uploadedBy: 'Equipe Editorial MetAI'
          }
        );
        break;
      }
    }
  } catch (err: any) {
    updated.stageStatus[stageToRun] = 'failed';
    addLog('error', `Erro na execução do estágio ${stageToRun}: ${err.message || String(err)}`);
  }

  updated.lastUpdated = new Date().toISOString();
  return { updatedPipeline: updated, newDeliverables };
}

/**
 * Runs the entire pipeline sequentially from start to finish (Auto-Pilot)
 */
export async function runFullAutoPilotPipeline(
  ticket: Ticket,
  pipelineData: TicketAgentPipelineData,
  onLog?: (log: StageExecutionLog) => void
): Promise<{ updatedPipeline: TicketAgentPipelineData; newDeliverables: Deliverable[] }> {
  let currentPipeline = { ...pipelineData };
  const allNewDeliverables: Deliverable[] = [];

  const stages: PipelineStageKey[] = [
    'pico_search',
    'harvest_dedup',
    'screening',
    'extraction_rob',
    'statistical',
    'manuscript'
  ];

  for (const st of stages) {
    const { updatedPipeline, newDeliverables } = await runPipelineStage(ticket, currentPipeline, st, onLog);
    currentPipeline = updatedPipeline;
    allNewDeliverables.push(...newDeliverables);

    if (currentPipeline.stageStatus[st] === 'failed') {
      break;
    }
  }

  return { updatedPipeline: currentPipeline, newDeliverables: allNewDeliverables };
}
