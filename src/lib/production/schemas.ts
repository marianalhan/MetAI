import { z } from 'zod';
import { STAGE_KEYS } from './constants';

export const stageKeySchema = z.enum(STAGE_KEYS);

export const sourceIdentifierSchema = z.object({
  id_type: z.enum(['doi', 'pmid', 'pmcid', 'registry', 'url']),
  id: z.string().trim().min(3).max(500),
  title: z.string().trim().min(1).max(1000),
}).superRefine((source, context) => {
  const valid = source.id_type === 'doi' ? /^10\.\d{4,9}\/\S+$/i.test(source.id)
    : source.id_type === 'pmid' ? /^\d{1,9}$/.test(source.id)
    : source.id_type === 'pmcid' ? /^PMC\d+$/i.test(source.id)
    : source.id_type === 'url' ? URL.canParse(source.id)
    : /^[A-Za-z][A-Za-z0-9._:/-]{2,}$/.test(source.id);
  if (!valid) context.addIssue({ code: 'custom', path: ['id'], message: `Identificador ${source.id_type} inválido.` });
});

export const stageDraftSchema = z.object({
  ticket_id: z.string().uuid(),
  stage_run_id: z.string().uuid(),
  stage_key: stageKeySchema,
  summary: z.string().trim().min(20).max(8000),
  output: z.object({
    schema_version: z.string().trim().min(1),
    source_registry: z.array(sourceIdentifierSchema),
  }).passthrough(),
});

export function validateScientificDraft(input: unknown) {
  const parsed = stageDraftSchema.safeParse(input);
  if (!parsed.success) return parsed;

  if (parsed.data.stage_key !== 'pico_search' && parsed.data.output.source_registry.length === 0) {
    return {
      success: false as const,
      error: new z.ZodError([{
        code: 'custom',
        path: ['output', 'source_registry'],
        message: 'A etapa precisa registrar ao menos uma fonte com DOI, PMID, registro ou URL verificável.',
      }]),
    };
  }
  return parsed;
}
