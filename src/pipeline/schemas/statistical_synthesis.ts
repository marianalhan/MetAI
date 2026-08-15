export interface StudyEffectPoint {
  studyId: string;
  studyLabel: string;
  year: number;
  effectSize: number; // e.g. Odds Ratio or Mean Difference
  ciLower: number;
  ciUpper: number;
  logEffect: number;
  seLogEffect: number;
  weightFixedPct: number;
  weightRandomPct: number;
  eventsIntervention?: number;
  totalIntervention?: number;
  eventsControl?: number;
  totalControl?: number;
  meanIntervention?: number;
  sdIntervention?: number;
  meanControl?: number;
  sdControl?: number;
  subgroup?: string;
}

export interface HeterogeneityMetrics {
  cochranQ: number;
  df: number;
  pValHeterogeneity: number;
  iSquaredPct: number; // e.g. 24.5%
  iSquaredCi: [number, number];
  tauSquared: number;
  tau: number;
  tauSquaredMethod: 'DerSimonian-Laird' | 'REML' | 'Paule-Mandel' | 'Empirical Bayes';
}

export interface PublicationBiasMetrics {
  eggersIntercept: number;
  eggersTStat: number;
  eggersPValue: number;
  beggsKendallsTau: number;
  beggsPValue: number;
  trimAndFillStudiesAdded?: number;
  funnelAsymmetryInterpretation: string;
}

export interface SubgroupSynthesis {
  subgroupName: string;
  studyCount: number;
  pooledEffect: number;
  ciLower: number;
  ciUpper: number;
  iSquaredPct: number;
  pValSubgroupDiff?: number;
}

export interface StatisticalSynthesisSchema {
  timestamp: string;
  outcomeName: string;
  effectMeasure: 'OR' | 'RR' | 'MD' | 'SMD' | 'HR';
  modelType: 'random' | 'fixed';
  method: 'Mantel-Haenszel' | 'Inverse-Variance' | 'Peto' | 'DerSimonian-Laird' | 'REML';
  pooledEffect: number;
  pooledCiLower: number;
  pooledCiUpper: number;
  zValue: number;
  pValue: number;
  studyPoints: StudyEffectPoint[];
  heterogeneity: HeterogeneityMetrics;
  publicationBias: PublicationBiasMetrics;
  subgroups?: SubgroupSynthesis[];
  generatedRScript: string;
  generatedRmdScript: string;
  version: string;
}

export const StatisticalSynthesisJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'StatisticalSynthesisSchema',
  type: 'object',
  required: [
    'timestamp',
    'outcomeName',
    'effectMeasure',
    'modelType',
    'method',
    'pooledEffect',
    'pooledCiLower',
    'pooledCiUpper',
    'pValue',
    'studyPoints',
    'heterogeneity',
    'publicationBias',
    'generatedRScript'
  ],
  properties: {
    timestamp: { type: 'string' },
    outcomeName: { type: 'string' },
    effectMeasure: { type: 'string', enum: ['OR', 'RR', 'MD', 'SMD', 'HR'] },
    modelType: { type: 'string', enum: ['random', 'fixed'] },
    method: { type: 'string' },
    pooledEffect: { type: 'number' },
    pooledCiLower: { type: 'number' },
    pooledCiUpper: { type: 'number' },
    zValue: { type: 'number' },
    pValue: { type: 'number' },
    studyPoints: {
      type: 'array',
      items: {
        type: 'object',
        required: ['studyId', 'studyLabel', 'year', 'effectSize', 'ciLower', 'ciUpper', 'weightRandomPct'],
        properties: {
          studyId: { type: 'string' },
          studyLabel: { type: 'string' },
          year: { type: 'number' },
          effectSize: { type: 'number' },
          ciLower: { type: 'number' },
          ciUpper: { type: 'number' },
          weightFixedPct: { type: 'number' },
          weightRandomPct: { type: 'number' }
        }
      }
    },
    heterogeneity: {
      type: 'object',
      required: ['cochranQ', 'df', 'pValHeterogeneity', 'iSquaredPct', 'tauSquared'],
      properties: {
        cochranQ: { type: 'number' },
        df: { type: 'number' },
        pValHeterogeneity: { type: 'number' },
        iSquaredPct: { type: 'number' },
        tauSquared: { type: 'number' },
        tau: { type: 'number' },
        tauSquaredMethod: { type: 'string' }
      }
    },
    publicationBias: {
      type: 'object',
      required: ['eggersIntercept', 'eggersPValue', 'funnelAsymmetryInterpretation'],
      properties: {
        eggersIntercept: { type: 'number' },
        eggersTStat: { type: 'number' },
        eggersPValue: { type: 'number' },
        funnelAsymmetryInterpretation: { type: 'string' }
      }
    },
    generatedRScript: { type: 'string' },
    generatedRmdScript: { type: 'string' }
  }
};
