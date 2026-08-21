import { createHash } from 'node:crypto';
import type { ProductionPrincipal } from './auth';
import type { StageKey } from './constants';
import { createSupabaseAdmin } from '@/lib/supabase/server';
import { validateScientificDraft } from './schemas';

function unwrap<T>(data: T | null, error: { message: string } | null): T {
  if (error) throw new Error(error.message);
  if (data === null) throw new Error('Expected data was not returned');
  return data;
}

export async function listReadyOrders(principal: ProductionPrincipal) {
  const result = await principal.db.from('tickets')
    .select('id,order_number,specialty,topic_title,priority,paid_at,sla_deadline,work_status')
    .eq('payment_status', 'paid').eq('work_status', 'ready_for_assignment')
    .is('assigned_staff_id', null).order('paid_at', { ascending: true }).limit(20);
  return unwrap(result.data, result.error);
}

export async function getMyActiveOrder(principal: ProductionPrincipal) {
  const result = await principal.db.from('tickets')
    .select('id,order_number,specialty,topic_title,priority,work_status,current_stage_key,assigned_at')
    .eq('assigned_staff_id', principal.user.id)
    .in('work_status', ['in_progress', 'awaiting_review', 'ready_for_delivery', 'blocked'])
    .order('assigned_at', { ascending: false }).limit(1).maybeSingle();
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export async function claimNextOrder(principal: ProductionPrincipal) {
  const result = await principal.db.rpc('claim_next_ready_ticket');
  if (result.error) throw new Error(result.error.message);
  return Array.isArray(result.data) ? result.data[0] ?? null : result.data;
}

export async function getOrderContext(principal: ProductionPrincipal, ticketId: string) {
  const [ticket, run, stages, attachments, deliverables, events] = await Promise.all([
    principal.db.from('tickets').select('*').eq('id', ticketId).single(),
    principal.db.from('production_runs').select('*').eq('ticket_id', ticketId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    principal.db.from('stage_runs').select('*').eq('ticket_id', ticketId).order('created_at'),
    principal.db.from('ticket_attachments').select('*').eq('ticket_id', ticketId).order('created_at'),
    principal.db.from('deliverables').select('*').eq('ticket_id', ticketId).order('created_at'),
    principal.db.from('production_events').select('*').eq('ticket_id', ticketId).order('created_at'),
  ]);
  if (ticket.error) throw new Error(ticket.error.message);
  if (ticket.data.assigned_staff_id !== principal.user.id && principal.profile.role !== 'admin') {
    throw new Error('Order is not assigned to this employee');
  }
  for (const result of [run, stages, attachments, deliverables, events]) {
    if (result.error) throw new Error(result.error.message);
  }
  return { ticket: ticket.data, production_run: run.data, stage_runs: stages.data, attachments: attachments.data, deliverables: deliverables.data, events: events.data };
}

export async function startStage(principal: ProductionPrincipal, ticketId: string, stageKey: StageKey) {
  const result = await principal.db.rpc('start_production_stage', { ticket_uuid: ticketId, requested_stage: stageKey });
  return unwrap(result.data, result.error);
}

export async function saveStageDraft(principal: ProductionPrincipal, input: unknown) {
  const parsed = validateScientificDraft(input);
  if (!parsed.success) throw new Error(`Invalid scientific output: ${parsed.error.message}`);
  const admin = createSupabaseAdmin();
  const { data: stage, error: stageError } = await admin.from('stage_runs')
    .select('id,ticket_id,production_run_id,stage_key,status,production_runs!inner(assigned_staff_id,status)')
    .eq('id', parsed.data.stage_run_id).single();
  if (stageError || !stage) throw new Error(stageError?.message ?? 'Stage run not found');
  const productionRun = Array.isArray(stage.production_runs) ? stage.production_runs[0] : stage.production_runs;
  if (productionRun?.assigned_staff_id !== principal.user.id || productionRun?.status !== 'in_progress') throw new Error('Stage does not belong to the active employee run');
  if (stage.ticket_id !== parsed.data.ticket_id || stage.stage_key !== parsed.data.stage_key) throw new Error('Draft identifiers do not match the stage run');
  if (!['in_progress', 'changes_requested'].includes(stage.status)) throw new Error('Stage is not accepting a draft');

  const result = await admin.from('stage_runs').update({
    output_json: parsed.data.output,
    summary: parsed.data.summary,
    status: 'draft',
    drafted_at: new Date().toISOString(),
    validation_errors: null,
    updated_at: new Date().toISOString(),
  }).eq('id', stage.id).select().single();
  if (result.error) throw new Error(result.error.message);
  await admin.from('tickets').update({ work_status: 'awaiting_review', updated_at: new Date().toISOString() }).eq('id', stage.ticket_id);
  await admin.from('production_events').insert({ ticket_id: stage.ticket_id, production_run_id: stage.production_run_id, stage_run_id: stage.id, event_type: 'stage.draft_saved', actor_id: principal.user.id, actor_kind: 'mcp' });
  return result.data;
}

export async function reviewStage(principal: ProductionPrincipal, stageRunId: string, decision: 'approved' | 'changes_requested', note?: string) {
  const result = await principal.db.rpc('review_production_stage', { stage_run_uuid: stageRunId, decision, note: note ?? null });
  const reviewed: any = unwrap(result.data, result.error);
  const stage = Array.isArray(reviewed) ? reviewed[0] : reviewed;
  if (decision === 'approved' && stage?.ticket_id && stage?.stage_key) {
    const approval = await createSupabaseAdmin().from('deliverables').update({
      publication_status: 'approved', approved_at: new Date().toISOString(),
    }).eq('ticket_id', stage.ticket_id).eq('stage_key', stage.stage_key).eq('publication_status', 'private').not('sha256', 'is', null);
    if (approval.error) throw new Error(approval.error.message);
  }
  return reviewed;
}

function safeArtifactName(name: string) {
  return name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'artifact';
}

export async function createArtifactUpload(principal: ProductionPrincipal, ticketId: string, stageKey: StageKey, name: string, mimeType: string, artifactType: 'protocol' | 'extraction_sheet' | 'forest_plot' | 'manuscript_docx' | 'manuscript_pdf' | 'prisma_flowchart') {
  const context = await getOrderContext(principal, ticketId);
  if (!context.production_run || context.production_run.status !== 'in_progress') throw new Error('Active production run required');
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'metai-private';
  const path = `orders/${context.ticket.order_number}/${stageKey}/${crypto.randomUUID()}-${safeArtifactName(name)}`;
  const admin = createSupabaseAdmin();
  const signed = await admin.storage.from(bucket).createSignedUploadUrl(path);
  if (signed.error || !signed.data) throw new Error(signed.error?.message ?? 'Could not create signed upload URL');
  const deliverable = await admin.from('deliverables').insert({
    ticket_id: ticketId, name, type: artifactType,
    file_url: `storage://${bucket}/${path}`, file_size: 'pending', storage_path: path,
    mime_type: mimeType, stage_key: stageKey, publication_status: 'upload_pending', uploaded_by: principal.profile.name,
    created_by: principal.user.id,
  }).select().single();
  if (deliverable.error) throw new Error(deliverable.error.message);
  return { deliverable_id: deliverable.data.id, storage_path: path, upload_url: signed.data.signedUrl, upload_token: signed.data.token };
}

export async function finalizeArtifact(principal: ProductionPrincipal, deliverableId: string, expectedSha256: string, expectedSize: number) {
  if (expectedSize > 100_000_000) throw new Error('Artifacts larger than 100 MB require an administrative upload path');
  const admin = createSupabaseAdmin();
  const record = await admin.from('deliverables').select('*,tickets!inner(assigned_staff_id)').eq('id', deliverableId).single();
  if (record.error || !record.data) throw new Error(record.error?.message ?? 'Artifact not found');
  const assignedStaffId = Array.isArray(record.data.tickets) ? record.data.tickets[0]?.assigned_staff_id : record.data.tickets?.assigned_staff_id;
  if (assignedStaffId !== principal.user.id || !record.data.storage_path) throw new Error('Artifact does not belong to the active employee');
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'metai-private';
  const downloaded = await admin.storage.from(bucket).download(record.data.storage_path);
  if (downloaded.error || !downloaded.data) throw new Error(downloaded.error?.message ?? 'Uploaded object not found');
  const bytes = Buffer.from(await downloaded.data.arrayBuffer());
  const actualSha256 = createHash('sha256').update(bytes).digest('hex');
  if (actualSha256.toLowerCase() !== expectedSha256.toLowerCase() || bytes.length !== expectedSize) throw new Error('Artifact checksum or size mismatch');
  const approvedStage = await admin.from('stage_runs').select('id').eq('ticket_id', record.data.ticket_id).eq('stage_key', record.data.stage_key).eq('status', 'approved').limit(1).maybeSingle();
  if (approvedStage.error) throw new Error(approvedStage.error.message);
  const result = await admin.from('deliverables').update({ sha256: actualSha256, size_bytes: bytes.length, file_size: `${bytes.length} bytes`, publication_status: approvedStage.data ? 'approved' : 'private', approved_at: approvedStage.data ? new Date().toISOString() : null, upload_finalized_at: new Date().toISOString() }).eq('id', deliverableId).select().single();
  return unwrap(result.data, result.error);
}

export async function releaseOrder(principal: ProductionPrincipal, ticketId: string, reason: string) {
  const result = await principal.db.rpc('release_assigned_ticket', { ticket_uuid: ticketId, reason });
  return unwrap(result.data, result.error);
}

export async function confirmDelivery(principal: ProductionPrincipal, ticketId: string, confirmation: boolean) {
  const result = await principal.db.rpc('confirm_ticket_delivery', { ticket_uuid: ticketId, confirmation });
  return unwrap(result.data, result.error);
}
