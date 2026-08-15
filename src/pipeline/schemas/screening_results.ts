export type ExclusionReason =
  | 'wrong_population'
  | 'wrong_intervention'
  | 'wrong_comparator'
  | 'wrong_outcome'
  | 'wrong_study_design'
  | 'animal_or_in_vitro'
  | 'review_or_editorial'
  | 'insufficient_data'
  | 'duplicate_cohort'
  | 'foreign_language'
  | 'full_text_unavailable';

export interface ScreenedStudyDecision {
  studyId: string;
  firstAuthor: string;
  publicationYear: number;
  title: string;
  screeningStage: 'title_abstract' | 'full_text';
  decision: 'include' | 'exclude' | 'uncertain';
  confidenceScore: number; // 0.0 to 1.0
  exclusionReason?: ExclusionReason;
  exclusionReasonDetailed?: string;
  agentRationale: string;
  humanReviewStatus: 'approved' | 'modified' | 'pending';
  humanNotes?: string;
}

export interface PrismaCounters {
  recordsIdentifiedDatabases: number;
  recordsIdentifiedOther: number;
  duplicatesRemoved: number;
  recordsScreenedTitleAbstract: number;
  recordsExcludedTitleAbstract: number;
  reportsSoughtForRetrieval: number;
  reportsNotRetrieved: number;
  reportsAssessedForEligibilityFullText: number;
  reportsExcludedFullText: {
    reason: ExclusionReason;
    label: string;
    count: number;
  }[];
  studiesIncludedQualitative: number;
  studiesIncludedQuantitativeMetaAnalysis: number;
}

export interface ScreeningResultsSchema {
  timestamp: string;
  prismaCounters: PrismaCounters;
  decisions: ScreenedStudyDecision[];
  version: string;
}

export const ScreeningResultsJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'ScreeningResultsSchema',
  type: 'object',
  required: ['timestamp', 'prismaCounters', 'decisions'],
  properties: {
    timestamp: { type: 'string' },
    prismaCounters: {
      type: 'object',
      required: [
        'recordsIdentifiedDatabases',
        'duplicatesRemoved',
        'recordsScreenedTitleAbstract',
        'recordsExcludedTitleAbstract',
        'reportsAssessedForEligibilityFullText',
        'studiesIncludedQuantitativeMetaAnalysis'
      ],
      properties: {
        recordsIdentifiedDatabases: { type: 'number' },
        recordsIdentifiedOther: { type: 'number' },
        duplicatesRemoved: { type: 'number' },
        recordsScreenedTitleAbstract: { type: 'number' },
        recordsExcludedTitleAbstract: { type: 'number' },
        reportsSoughtForRetrieval: { type: 'number' },
        reportsNotRetrieved: { type: 'number' },
        reportsAssessedForEligibilityFullText: { type: 'number' },
        reportsExcludedFullText: {
          type: 'array',
          items: {
            type: 'object',
            required: ['reason', 'label', 'count'],
            properties: {
              reason: { type: 'string' },
              label: { type: 'string' },
              count: { type: 'number' }
            }
          }
        },
        studiesIncludedQualitative: { type: 'number' },
        studiesIncludedQuantitativeMetaAnalysis: { type: 'number' }
      }
    },
    decisions: {
      type: 'array',
      items: {
        type: 'object',
        required: ['studyId', 'title', 'screeningStage', 'decision', 'agentRationale'],
        properties: {
          studyId: { type: 'string' },
          firstAuthor: { type: 'string' },
          publicationYear: { type: 'number' },
          title: { type: 'string' },
          screeningStage: { type: 'string', enum: ['title_abstract', 'full_text'] },
          decision: { type: 'string', enum: ['include', 'exclude', 'uncertain'] },
          confidenceScore: { type: 'number' },
          exclusionReason: { type: 'string' },
          exclusionReasonDetailed: { type: 'string' },
          agentRationale: { type: 'string' },
          humanReviewStatus: { type: 'string', enum: ['approved', 'modified', 'pending'] },
          humanNotes: { type: 'string' }
        }
      }
    }
  }
};
