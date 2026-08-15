export interface PicoProtocolSchema {
  specialty: string;
  topicTitle: string;
  language: 'pt-BR' | 'en-US' | 'es-ES';
  pico: {
    population: string;
    intervention: string;
    comparison: string;
    outcomes: {
      primary: string;
      secondary: string[];
    };
  };
  eligibilityCriteria: {
    inclusion: string[];
    exclusion: string[];
    studyDesigns: string[];
    dateRange?: {
      fromYear?: number;
      toYear?: number;
    };
  };
  searchStrategy: {
    meshTerms: string[];
    decsTerms: string[];
    pubmedQuery: string;
    embaseQuery: string;
    cochraneQuery: string;
    filtersApplied: string[];
  };
  targetJournal?: {
    name: string;
    qualis?: string;
    impactFactor?: number;
    guidelines: string;
  };
  prosperoRegistration: {
    title: string;
    reviewQuestion: string;
    searchesPlanned: string;
    riskOfBiasTool: 'Cochrane RoB 2' | 'ROBINS-I' | 'Newcastle-Ottawa';
    synthesisMethod: 'Random-Effects Meta-Analysis (DerSimonian-Laird/REML)';
  };
  generatedAt: string;
  version: string;
}

export const PicoProtocolJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'PicoProtocolSchema',
  type: 'object',
  required: ['specialty', 'topicTitle', 'pico', 'eligibilityCriteria', 'searchStrategy', 'prosperoRegistration'],
  properties: {
    specialty: { type: 'string' },
    topicTitle: { type: 'string' },
    language: { type: 'string', enum: ['pt-BR', 'en-US', 'es-ES'] },
    pico: {
      type: 'object',
      required: ['population', 'intervention', 'comparison', 'outcomes'],
      properties: {
        population: { type: 'string' },
        intervention: { type: 'string' },
        comparison: { type: 'string' },
        outcomes: {
          type: 'object',
          required: ['primary', 'secondary'],
          properties: {
            primary: { type: 'string' },
            secondary: { type: 'array', items: { type: 'string' } }
          }
        }
      }
    },
    eligibilityCriteria: {
      type: 'object',
      required: ['inclusion', 'exclusion', 'studyDesigns'],
      properties: {
        inclusion: { type: 'array', items: { type: 'string' } },
        exclusion: { type: 'array', items: { type: 'string' } },
        studyDesigns: { type: 'array', items: { type: 'string' } },
        dateRange: {
          type: 'object',
          properties: {
            fromYear: { type: 'number' },
            toYear: { type: 'number' }
          }
        }
      }
    },
    searchStrategy: {
      type: 'object',
      required: ['meshTerms', 'pubmedQuery', 'embaseQuery'],
      properties: {
        meshTerms: { type: 'array', items: { type: 'string' } },
        decsTerms: { type: 'array', items: { type: 'string' } },
        pubmedQuery: { type: 'string' },
        embaseQuery: { type: 'string' },
        cochraneQuery: { type: 'string' },
        filtersApplied: { type: 'array', items: { type: 'string' } }
      }
    },
    prosperoRegistration: {
      type: 'object',
      required: ['title', 'reviewQuestion', 'riskOfBiasTool', 'synthesisMethod'],
      properties: {
        title: { type: 'string' },
        reviewQuestion: { type: 'string' },
        searchesPlanned: { type: 'string' },
        riskOfBiasTool: { type: 'string' },
        synthesisMethod: { type: 'string' }
      }
    }
  }
};
