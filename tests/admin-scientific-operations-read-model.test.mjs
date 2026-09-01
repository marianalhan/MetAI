import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  SCIENTIFIC_OPERATIONS_TICKET_SELECT,
  loadScientificOperationsReadModel,
  mapScientificOperationsRows,
} = await import('../src/lib/admin/scientific-operations-read-model.ts');

const now = () => new Date('2026-09-01T21:00:00.000Z');
const authorized = (roles = ['scientific_operator', 'scientific_reviewer']) => ({
  state: 'authorized',
  requestId: 'request-1',
  identity: { userId: 'mariana', displayName: 'Mariana' },
  membership: { state: 'active', roles, grantedAt: '2026-09-01T20:00:00.000Z' },
});
const ticketRow = (overrides = {}) => ({
  id: 'ticket-1',
  order_number: 'METAI-001',
  client_id: 'client-1',
  client_name: 'Dra. Cliente',
  client_email: 'cliente@example.invalid',
  client_crm: 'CRM 123',
  client_phone: '+5500000000000',
  specialty: 'Cardiologia',
  topic_title: 'Intervenção e desfecho',
  pico_population: 'Adultos',
  pico_intervention: 'Intervenção',
  pico_comparison: 'Controle',
  pico_outcome: 'Desfecho',
  pico_notes: 'Notas completas',
  target_journal: 'Journal',
  desired_language: 'pt-BR',
  price: '4890.00',
  payment_status: 'paid',
  payment_method: 'pix',
  installments: 1,
  assigned_staff_id: 'staff-1',
  assigned_staff_name: 'Mariana',
  priority: 'high',
  tags: ['SLA 7 Dias'],
  sla_deadline: '2026-09-08T20:00:00.000Z',
  created_at: '2026-09-01T20:00:00.000Z',
  paid_at: '2026-09-01T20:05:00.000Z',
  work_status: 'in_progress',
  current_stage_key: 'screening',
  approved_stage_key: 'harvest_dedup',
  assigned_at: '2026-09-01T20:10:00.000Z',
  delivered_at: null,
  deliverables: [{
    id: 'deliverable-1', name: 'Protocolo', type: 'protocol', file_url: 'private://protocol',
    file_size: '10 KB', uploaded_by: 'Mariana', created_at: '2026-09-01T20:20:00.000Z',
  }],
  ticket_comments: [{
    id: 'comment-1', author_name: 'Mariana', author_role: 'staff', content: 'Comentário interno',
    is_internal_only: true, created_at: '2026-09-01T20:30:00.000Z',
  }],
  ticket_timeline: [{
    id: 'timeline-1', title: 'Triagem', description: 'Etapa iniciada', stage_id: 'extracao_dados',
    author: 'Sistema', created_at: '2026-09-01T20:40:00.000Z',
  }],
  ...overrides,
});

function dependencies(overrides = {}) {
  return {
    async readAccess() { return authorized(); },
    async readDatabasePermission() { return true; },
    async readTicketRows() { return [ticketRow()]; },
    now,
    ...overrides,
  };
}

test('scientific operations query explicitly names the complete accepted contract', () => {
  assert.doesNotMatch(SCIENTIFIC_OPERATIONS_TICKET_SELECT, /\*/);
  for (const field of [
    'client_email', 'client_phone', 'price', 'pico_population', 'deliverables(',
    'ticket_comments(', 'ticket_timeline(',
  ]) assert.match(SCIENTIFIC_OPERATIONS_TICKET_SELECT, new RegExp(field.replace('(', '\\(')));
});

test('complete rows map to the existing Ticket shape without dropping selected detail', () => {
  const [ticket] = mapScientificOperationsRows([ticketRow()]);
  assert.equal(ticket.price, 4890);
  assert.equal(ticket.clientEmail, 'cliente@example.invalid');
  assert.equal(ticket.clientPhone, '+5500000000000');
  assert.equal(ticket.pico.additionalNotes, 'Notas completas');
  assert.equal(ticket.currentStageId, 'extracao_dados');
  assert.equal(ticket.deliverables[0].fileUrl, 'private://protocol');
  assert.equal(ticket.comments[0].isInternalOnly, true);
  assert.equal(ticket.timeline[0].stageId, 'extracao_dados');
});

test('denied, revoked and unrelated roles never query ticket data', async () => {
  for (const access of [
    { state: 'signed_out' },
    { state: 'blocked', reason: 'membership_not_active' },
    authorized(['finance_operator']),
    authorized(['unknown_role']),
  ]) {
    let reads = 0;
    const result = await loadScientificOperationsReadModel(dependencies({
      async readAccess() { return access; },
      async readTicketRows() { reads += 1; return [ticketRow()]; },
    }));
    assert.equal(result.state, 'denied');
    assert.equal(reads, 0);
  }
});

test('database permission disagreement and failure never query ticket data', async () => {
  for (const readDatabasePermission of [
    async () => false,
    async () => { throw new Error('private policy details'); },
  ]) {
    let reads = 0;
    const result = await loadScientificOperationsReadModel(dependencies({
      readDatabasePermission,
      async readTicketRows() { reads += 1; return [ticketRow()]; },
    }));
    assert.equal(reads, 0);
    assert.equal(['denied', 'offline'].includes(result.state), true);
    assert.equal(JSON.stringify(result).includes('private'), false);
  }
});

test('authorized empty and ready sources produce deterministic states', async () => {
  const empty = await loadScientificOperationsReadModel(dependencies({ async readTicketRows() { return []; } }));
  const ready = await loadScientificOperationsReadModel(dependencies());

  assert.deepEqual(empty, {
    schemaVersion: '1.0.0', generatedAt: '2026-09-01T21:00:00.000Z', source: 'supabase', state: 'empty', tickets: [],
  });
  assert.equal(ready.state, 'ready');
  assert.equal(ready.tickets.length, 1);
});

test('access, query and validation failures remain generic and fail closed', async () => {
  const accessFailure = await loadScientificOperationsReadModel(dependencies({
    async readAccess() { throw new Error('private auth details'); },
  }));
  const queryFailure = await loadScientificOperationsReadModel(dependencies({
    async readTicketRows() { throw new Error('private database details'); },
  }));
  const invalidRow = await loadScientificOperationsReadModel(dependencies({
    async readTicketRows() { return [ticketRow({ price: 'not-a-number' })]; },
  }));

  assert.equal(accessFailure.state, 'offline');
  assert.equal(accessFailure.reason, 'admin_access_source_unavailable');
  assert.equal(queryFailure.reason, 'scientific_operations_source_unavailable');
  assert.equal(invalidRow.reason, 'scientific_operations_source_unavailable');
  assert.equal(JSON.stringify([accessFailure, queryFailure, invalidRow]).includes('private'), false);
});
