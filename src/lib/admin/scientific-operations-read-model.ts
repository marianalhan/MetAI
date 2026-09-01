import { z } from 'zod';
import type { Ticket } from '@/types';
import { isAdminRole } from './access-control.ts';
import type { AdminBrowserAccessState } from './browser-access.ts';
import { canViewAdminRoute } from './route-access.ts';

export const SCIENTIFIC_OPERATIONS_READ_MODEL_VERSION = '1.0.0';

export const SCIENTIFIC_OPERATIONS_TICKET_SELECT = `
  id,
  order_number,
  client_id,
  client_name,
  client_email,
  client_crm,
  client_phone,
  specialty,
  topic_title,
  pico_population,
  pico_intervention,
  pico_comparison,
  pico_outcome,
  pico_notes,
  target_journal,
  desired_language,
  price,
  payment_status,
  payment_method,
  installments,
  assigned_staff_id,
  assigned_staff_name,
  priority,
  tags,
  sla_deadline,
  created_at,
  paid_at,
  work_status,
  current_stage_key,
  approved_stage_key,
  assigned_at,
  delivered_at,
  deliverables(id,name,type,file_url,file_size,uploaded_by,created_at),
  ticket_comments(id,author_name,author_role,content,is_internal_only,created_at),
  ticket_timeline(id,title,description,stage_id,author,created_at)
`;

type ScientificOperationsBase = {
  schemaVersion: typeof SCIENTIFIC_OPERATIONS_READ_MODEL_VERSION;
  generatedAt: string;
  source: 'supabase';
};

export type ScientificOperationsReadModel =
  | (ScientificOperationsBase & { state: 'ready'; tickets: Ticket[] })
  | (ScientificOperationsBase & { state: 'empty'; tickets: [] })
  | (ScientificOperationsBase & {
      state: 'denied';
      reason: 'admin_access_required' | 'scientific_operations_permission_required';
    })
  | (ScientificOperationsBase & {
      state: 'offline';
      reason: 'admin_access_source_unavailable' | 'scientific_operations_source_unavailable';
    });

export interface ScientificOperationsReadDependencies {
  readAccess(): Promise<AdminBrowserAccessState>;
  readDatabasePermission(): Promise<boolean>;
  readTicketRows(): Promise<unknown>;
  now(): Date;
}

const scientificStageSchema = z.enum([
  'pico_search',
  'harvest_dedup',
  'screening',
  'extraction_rob',
  'statistical',
  'manuscript',
]);

const deliverableSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['protocol', 'extraction_sheet', 'forest_plot', 'manuscript_docx', 'manuscript_pdf', 'prisma_flowchart']),
  file_url: z.string(),
  file_size: z.string(),
  uploaded_by: z.string(),
  created_at: z.string(),
});

const commentSchema = z.object({
  id: z.string(),
  author_name: z.string(),
  author_role: z.enum(['client', 'staff', 'admin']),
  content: z.string(),
  is_internal_only: z.boolean().nullable(),
  created_at: z.string(),
});

const timelineSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  stage_id: z.string().nullable(),
  author: z.string(),
  created_at: z.string(),
});

const priceSchema = z.union([z.number(), z.string()]).transform((value, context) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    context.addIssue({ code: 'custom', message: 'invalid price' });
    return z.NEVER;
  }
  return parsed;
});

const ticketRowSchema = z.object({
  id: z.string(),
  order_number: z.string(),
  client_id: z.string().nullable(),
  client_name: z.string(),
  client_email: z.string(),
  client_crm: z.string().nullable(),
  client_phone: z.string().nullable(),
  specialty: z.string(),
  topic_title: z.string(),
  pico_population: z.string(),
  pico_intervention: z.string(),
  pico_comparison: z.string(),
  pico_outcome: z.string(),
  pico_notes: z.string().nullable(),
  target_journal: z.string().nullable(),
  desired_language: z.enum(['pt-BR', 'en-US', 'es-ES']).nullable(),
  price: priceSchema,
  payment_status: z.enum(['pending', 'paid', 'overdue', 'failed', 'refunded', 'disputed', 'chargeback']),
  payment_method: z.enum(['pix', 'credit_card']).nullable(),
  installments: z.number().int().nullable(),
  assigned_staff_id: z.string().nullable(),
  assigned_staff_name: z.string().nullable(),
  priority: z.enum(['normal', 'high', 'urgent']),
  tags: z.array(z.string()).nullable(),
  sla_deadline: z.string().nullable(),
  created_at: z.string(),
  paid_at: z.string().nullable(),
  work_status: z.enum([
    'awaiting_payment',
    'ready_for_assignment',
    'in_progress',
    'awaiting_review',
    'ready_for_delivery',
    'delivered',
    'blocked',
    'cancelled',
  ]),
  current_stage_key: scientificStageSchema.nullable(),
  approved_stage_key: scientificStageSchema.nullable(),
  assigned_at: z.string().nullable(),
  delivered_at: z.string().nullable(),
  deliverables: z.array(deliverableSchema).nullable(),
  ticket_comments: z.array(commentSchema).nullable(),
  ticket_timeline: z.array(timelineSchema).nullable(),
});

const ticketRowsSchema = z.array(ticketRowSchema);

const stageMap: Record<z.infer<typeof scientificStageSchema>, string> = {
  pico_search: 'triagem_pico',
  harvest_dedup: 'protocolo_busca',
  screening: 'extracao_dados',
  extraction_rob: 'extracao_dados',
  statistical: 'estatistica_forest',
  manuscript: 'redacao_revisao',
};

export function mapScientificOperationsRows(value: unknown): Ticket[] {
  return ticketRowsSchema.parse(value).map((row) => {
    const delivered = row.work_status === 'delivered';
    const visualStage = row.current_stage_key;
    return {
      id: row.id,
      orderNumber: row.order_number,
      clientId: row.client_id ?? '',
      clientName: row.client_name,
      clientEmail: row.client_email,
      clientCrm: row.client_crm ?? undefined,
      clientPhone: row.client_phone ?? undefined,
      specialty: row.specialty,
      topicTitle: row.topic_title,
      pico: {
        population: row.pico_population,
        intervention: row.pico_intervention,
        comparison: row.pico_comparison,
        outcome: row.pico_outcome,
        additionalNotes: row.pico_notes ?? undefined,
      },
      targetJournal: row.target_journal ?? undefined,
      desiredLanguage: row.desired_language ?? 'pt-BR',
      price: row.price,
      paymentStatus: row.payment_status,
      paymentMethod: row.payment_method ?? 'pix',
      installments: row.installments ?? 1,
      currentStageId: delivered ? 'entregue' : visualStage ? stageMap[visualStage] : 'triagem_pico',
      assignedStaff: row.assigned_staff_id ? {
        id: row.assigned_staff_id,
        name: row.assigned_staff_name ?? 'Funcionário atribuído',
        role: 'staff',
      } : undefined,
      createdAt: row.created_at,
      paidAt: row.paid_at ?? undefined,
      slaDeadline: row.sla_deadline ?? row.created_at,
      priority: row.priority,
      tags: row.tags ?? [],
      workStatus: row.work_status,
      currentStageKey: row.current_stage_key ?? undefined,
      approvedStageKey: row.approved_stage_key ?? undefined,
      assignedAt: row.assigned_at ?? undefined,
      deliveredAt: row.delivered_at ?? undefined,
      deliverables: (row.deliverables ?? []).map((item) => ({
        id: item.id,
        name: item.name,
        type: item.type,
        fileUrl: item.file_url,
        fileSize: item.file_size,
        uploadedAt: item.created_at,
        uploadedBy: item.uploaded_by,
      })),
      comments: (row.ticket_comments ?? []).map((item) => ({
        id: item.id,
        authorName: item.author_name,
        authorRole: item.author_role,
        content: item.content,
        createdAt: item.created_at,
        isInternalOnly: item.is_internal_only ?? false,
      })),
      timeline: (row.ticket_timeline ?? []).map((item) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        stageId: item.stage_id ?? '',
        timestamp: item.created_at,
        author: item.author,
      })),
    } satisfies Ticket;
  });
}

function base(now: Date): ScientificOperationsBase {
  return {
    schemaVersion: SCIENTIFIC_OPERATIONS_READ_MODEL_VERSION,
    generatedAt: now.toISOString(),
    source: 'supabase',
  };
}

export async function loadScientificOperationsReadModel(
  dependencies: ScientificOperationsReadDependencies,
): Promise<ScientificOperationsReadModel> {
  const readModelBase = base(dependencies.now());
  let access: AdminBrowserAccessState;
  try {
    access = await dependencies.readAccess();
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }

  if (access.state === 'unavailable') {
    return { ...readModelBase, state: 'offline', reason: 'admin_access_source_unavailable' };
  }
  if (access.state !== 'authorized') {
    return { ...readModelBase, state: 'denied', reason: 'admin_access_required' };
  }
  if (!access.membership.roles.every(isAdminRole)) {
    return { ...readModelBase, state: 'denied', reason: 'scientific_operations_permission_required' };
  }
  if (!canViewAdminRoute('/admin/kanban', access.membership.roles).allowed) {
    return { ...readModelBase, state: 'denied', reason: 'scientific_operations_permission_required' };
  }

  try {
    if (!await dependencies.readDatabasePermission()) {
      return { ...readModelBase, state: 'denied', reason: 'scientific_operations_permission_required' };
    }
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'scientific_operations_source_unavailable' };
  }

  try {
    const tickets = mapScientificOperationsRows(await dependencies.readTicketRows());
    if (tickets.length === 0) return { ...readModelBase, state: 'empty', tickets: [] };
    return { ...readModelBase, state: 'ready', tickets };
  } catch {
    return { ...readModelBase, state: 'offline', reason: 'scientific_operations_source_unavailable' };
  }
}
