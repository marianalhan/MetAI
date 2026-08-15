export interface GradeDomainAssessment {
  riskOfBias: 'not_serious' | 'serious' | 'very_serious';
  inconsistency: 'not_serious' | 'serious' | 'very_serious';
  indirectness: 'not_serious' | 'serious' | 'very_serious';
  imprecision: 'not_serious' | 'serious' | 'very_serious';
  publicationBias: 'undetected' | 'strongly_suspected';
  overallCertainty: 'High' | 'Moderate' | 'Low' | 'Very Low';
  explanation: string;
}

export interface GradeSummaryRow {
  outcome: string;
  numberOfParticipantsStudies: string; // e.g. "1,420 (8 RCTs)"
  relativeEffect: string; // e.g. "OR 0.68 (95% CI 0.54 to 0.86)"
  anticipatedAbsoluteRiskControl: string; // e.g. "150 per 1,000"
  anticipatedAbsoluteRiskIntervention: string; // e.g. "102 per 1,000 (81 to 129)"
  riskDifference: string; // e.g. "48 fewer per 1,000 (from 21 fewer to 69 fewer)"
  certainty: GradeDomainAssessment;
}

export interface ManuscriptDraftSchema {
  timestamp: string;
  metadata: {
    title: string;
    shortTitle: string;
    targetJournal: string;
    wordCount: {
      abstract: number;
      body: number;
      tablesCount: number;
      figuresCount: number;
    };
    prisma2020ChecklistComplete: boolean;
  };
  abstract: {
    background: string;
    methods: string;
    results: string;
    conclusion: string;
    registration: string;
    keywords: string[];
  };
  introduction: {
    backgroundRationale: string;
    objectivesPICO: string;
  };
  methods: {
    protocolAndRegistration: string;
    eligibilityCriteria: string;
    searchStrategyAndDatabases: string;
    studySelectionProcess: string;
    dataExtractionProcess: string;
    riskOfBiasAssessment: string;
    statisticalSynthesisMethods: string;
    certaintyAssessmentGRADE: string;
  };
  results: {
    studySelectionNarrative: string;
    studyCharacteristicsNarrative: string;
    riskOfBiasNarrative: string;
    metaAnalysisResultsNarrative: string;
    subgroupAndSensitivityNarrative: string;
    publicationBiasNarrative: string;
  };
  discussion: {
    principalFindings: string;
    comparisonWithLiterature: string;
    strengthsAndLimitations: string;
    clinicalImplications: string;
    researchImplications: string;
    conclusions: string;
  };
  declarations: {
    ethicsApproval: string;
    fundingStatement: string;
    conflictOfInterest: string;
    dataAvailabilityStatement: string;
  };
  gradeTable: GradeSummaryRow[];
  references: string[];
  version: string;
}

export const ManuscriptDraftJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'ManuscriptDraftSchema',
  type: 'object',
  required: ['timestamp', 'metadata', 'abstract', 'introduction', 'methods', 'results', 'discussion', 'gradeTable', 'references'],
  properties: {
    timestamp: { type: 'string' },
    metadata: {
      type: 'object',
      required: ['title', 'targetJournal'],
      properties: {
        title: { type: 'string' },
        shortTitle: { type: 'string' },
        targetJournal: { type: 'string' },
        prisma2020ChecklistComplete: { type: 'boolean' }
      }
    },
    abstract: {
      type: 'object',
      required: ['background', 'methods', 'results', 'conclusion', 'keywords'],
      properties: {
        background: { type: 'string' },
        methods: { type: 'string' },
        results: { type: 'string' },
        conclusion: { type: 'string' },
        registration: { type: 'string' },
        keywords: { type: 'array', items: { type: 'string' } }
      }
    },
    introduction: {
      type: 'object',
      required: ['backgroundRationale', 'objectivesPICO'],
      properties: {
        backgroundRationale: { type: 'string' },
        objectivesPICO: { type: 'string' }
      }
    },
    methods: {
      type: 'object',
      required: ['eligibilityCriteria', 'searchStrategyAndDatabases', 'riskOfBiasAssessment', 'statisticalSynthesisMethods'],
      properties: {
        protocolAndRegistration: { type: 'string' },
        eligibilityCriteria: { type: 'string' },
        searchStrategyAndDatabases: { type: 'string' },
        studySelectionProcess: { type: 'string' },
        dataExtractionProcess: { type: 'string' },
        riskOfBiasAssessment: { type: 'string' },
        statisticalSynthesisMethods: { type: 'string' },
        certaintyAssessmentGRADE: { type: 'string' }
      }
    },
    results: {
      type: 'object',
      required: ['studySelectionNarrative', 'riskOfBiasNarrative', 'metaAnalysisResultsNarrative'],
      properties: {
        studySelectionNarrative: { type: 'string' },
        studyCharacteristicsNarrative: { type: 'string' },
        riskOfBiasNarrative: { type: 'string' },
        metaAnalysisResultsNarrative: { type: 'string' },
        subgroupAndSensitivityNarrative: { type: 'string' },
        publicationBiasNarrative: { type: 'string' }
      }
    },
    discussion: {
      type: 'object',
      required: ['principalFindings', 'strengthsAndLimitations', 'conclusions'],
      properties: {
        principalFindings: { type: 'string' },
        comparisonWithLiterature: { type: 'string' },
        strengthsAndLimitations: { type: 'string' },
        clinicalImplications: { type: 'string' },
        researchImplications: { type: 'string' },
        conclusions: { type: 'string' }
      }
    },
    gradeTable: {
      type: 'array',
      items: {
        type: 'object',
        required: ['outcome', 'numberOfParticipantsStudies', 'relativeEffect', 'certainty'],
        properties: {
          outcome: { type: 'string' },
          numberOfParticipantsStudies: { type: 'string' },
          relativeEffect: { type: 'string' },
          anticipatedAbsoluteRiskControl: { type: 'string' },
          anticipatedAbsoluteRiskIntervention: { type: 'string' },
          riskDifference: { type: 'string' },
          certainty: {
            type: 'object',
            required: ['overallCertainty', 'explanation'],
            properties: {
              overallCertainty: { type: 'string', enum: ['High', 'Moderate', 'Low', 'Very Low'] },
              explanation: { type: 'string' }
            }
          }
        }
      }
    },
    references: { type: 'array', items: { type: 'string' } }
  }
};
