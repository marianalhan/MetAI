export type RobJudgement = 'low' | 'some_concerns' | 'high' | 'critical' | 'no_information';

export interface CochraneRoB2Assessment {
  domain1_randomization: {
    judgement: RobJudgement;
    supportText: string;
  };
  domain2_deviations: {
    judgement: RobJudgement;
    supportText: string;
  };
  domain3_missing_data: {
    judgement: RobJudgement;
    supportText: string;
  };
  domain4_measurement: {
    judgement: RobJudgement;
    supportText: string;
  };
  domain5_reporting: {
    judgement: RobJudgement;
    supportText: string;
  };
  overall: {
    judgement: RobJudgement;
    supportText: string;
  };
}

export interface ExtractedStudyData {
  studyId: string;
  studyLabel: string; // e.g. "Smith et al., 2023"
  firstAuthor: string;
  year: number;
  country: string;
  studyDesign: 'RCT' | 'Cohort' | 'Case-Control' | 'Non-randomized Trial';
  sampleSizeTotal: number;
  followUpMonths?: number;
  
  // Dichotomous outcome data (e.g. Mortality, Adverse Events)
  dichotomousData?: {
    interventionEvents: number;
    interventionTotal: number;
    controlEvents: number;
    controlTotal: number;
    calculatedOddsRatio?: number;
    calculatedRiskRatio?: number;
  };

  // Continuous outcome data (e.g. Blood Pressure, Hospital Stay)
  continuousData?: {
    interventionMean: number;
    interventionSd: number;
    interventionTotal: number;
    controlMean: number;
    controlSd: number;
    controlTotal: number;
    calculatedMeanDiff?: number;
  };

  subgroup?: string; // e.g. "Age > 65", "High Dose", "Europe"
  baselineCharacteristics?: {
    meanAge?: number;
    pctFemale?: number;
    comorbidities?: string;
  };
  
  fundingSource?: string;
  conflictOfInterestDeclared: boolean;
  riskOfBias: CochraneRoB2Assessment;
}

export interface ExtractionRoBSchema {
  timestamp: string;
  dataType: 'dichotomous' | 'continuous';
  primaryOutcomeName: string;
  primaryOutcomeMetric: 'Odds Ratio' | 'Risk Ratio' | 'Mean Difference' | 'Standardized Mean Difference' | 'Hazard Ratio';
  studies: ExtractedStudyData[];
  version: string;
}

export const ExtractionRoBJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'ExtractionRoBSchema',
  type: 'object',
  required: ['timestamp', 'dataType', 'primaryOutcomeName', 'primaryOutcomeMetric', 'studies'],
  properties: {
    timestamp: { type: 'string' },
    dataType: { type: 'string', enum: ['dichotomous', 'continuous'] },
    primaryOutcomeName: { type: 'string' },
    primaryOutcomeMetric: { type: 'string' },
    studies: {
      type: 'array',
      items: {
        type: 'object',
        required: ['studyId', 'studyLabel', 'firstAuthor', 'year', 'studyDesign', 'sampleSizeTotal', 'riskOfBias'],
        properties: {
          studyId: { type: 'string' },
          studyLabel: { type: 'string' },
          firstAuthor: { type: 'string' },
          year: { type: 'number' },
          country: { type: 'string' },
          studyDesign: { type: 'string' },
          sampleSizeTotal: { type: 'number' },
          followUpMonths: { type: 'number' },
          dichotomousData: {
            type: 'object',
            properties: {
              interventionEvents: { type: 'number' },
              interventionTotal: { type: 'number' },
              controlEvents: { type: 'number' },
              controlTotal: { type: 'number' }
            }
          },
          continuousData: {
            type: 'object',
            properties: {
              interventionMean: { type: 'number' },
              interventionSd: { type: 'number' },
              interventionTotal: { type: 'number' },
              controlMean: { type: 'number' },
              controlSd: { type: 'number' },
              controlTotal: { type: 'number' }
            }
          },
          subgroup: { type: 'string' },
          riskOfBias: {
            type: 'object',
            required: ['domain1_randomization', 'domain2_deviations', 'domain3_missing_data', 'domain4_measurement', 'domain5_reporting', 'overall'],
            properties: {
              domain1_randomization: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } },
              domain2_deviations: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } },
              domain3_missing_data: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } },
              domain4_measurement: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } },
              domain5_reporting: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } },
              overall: { type: 'object', properties: { judgement: { type: 'string' }, supportText: { type: 'string' } } }
            }
          }
        }
      }
    }
  }
};
