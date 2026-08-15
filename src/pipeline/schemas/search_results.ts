export interface StudyReference {
  id: string;
  sourceDatabase: 'PubMed' | 'Embase' | 'Cochrane' | 'Manual';
  pmid?: string;
  doi?: string;
  title: string;
  authors: string[];
  firstAuthor: string;
  journal: string;
  publicationYear: number;
  volume?: string;
  issue?: string;
  pages?: string;
  abstract: string;
  meshHeadings?: string[];
  url?: string;
  isDuplicate: boolean;
  duplicateOfId?: string;
  deduplicationMethod?: 'exact_doi' | 'exact_pmid' | 'title_fuzzy_match' | 'none';
}

export interface SearchResultsSchema {
  queryExecuted: string;
  executionTimestamp: string;
  databasesQueried: string[];
  totalRecordsFound: number;
  duplicatesRemoved: number;
  uniqueRecords: number;
  records: StudyReference[];
  version: string;
}

export const SearchResultsJsonSchema = {
  $schema: 'http://json-schema.org/draft-07/schema#',
  title: 'SearchResultsSchema',
  type: 'object',
  required: ['queryExecuted', 'executionTimestamp', 'databasesQueried', 'totalRecordsFound', 'duplicatesRemoved', 'uniqueRecords', 'records'],
  properties: {
    queryExecuted: { type: 'string' },
    executionTimestamp: { type: 'string' },
    databasesQueried: { type: 'array', items: { type: 'string' } },
    totalRecordsFound: { type: 'number' },
    duplicatesRemoved: { type: 'number' },
    uniqueRecords: { type: 'number' },
    records: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'sourceDatabase', 'title', 'authors', 'firstAuthor', 'journal', 'publicationYear', 'abstract', 'isDuplicate'],
        properties: {
          id: { type: 'string' },
          sourceDatabase: { type: 'string', enum: ['PubMed', 'Embase', 'Cochrane', 'Manual'] },
          pmid: { type: 'string' },
          doi: { type: 'string' },
          title: { type: 'string' },
          authors: { type: 'array', items: { type: 'string' } },
          firstAuthor: { type: 'string' },
          journal: { type: 'string' },
          publicationYear: { type: 'number' },
          abstract: { type: 'string' },
          isDuplicate: { type: 'boolean' },
          duplicateOfId: { type: 'string' },
          deduplicationMethod: { type: 'string' }
        }
      }
    }
  }
};
