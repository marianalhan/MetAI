export const STAGE_KEYS = [
  'pico_search',
  'harvest_dedup',
  'screening',
  'extraction_rob',
  'statistical',
  'manuscript',
] as const;

export type StageKey = (typeof STAGE_KEYS)[number];

export const STAGE_LABELS: Record<StageKey, string> = {
  pico_search: 'PICO e protocolo de busca',
  harvest_dedup: 'Coleta e deduplicação',
  screening: 'Triagem',
  extraction_rob: 'Extração e risco de viés',
  statistical: 'Síntese estatística',
  manuscript: 'Manuscrito',
};

export const CODEX_ASSIGNMENT_COMMAND =
  'Assuma o próximo pedido pago disponível e execute a esteira MetAI com revisão entre as etapas.';
