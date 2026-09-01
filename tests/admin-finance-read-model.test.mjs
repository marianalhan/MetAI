import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const {
  ADMIN_FINANCE_TICKET_SELECT,
  loadAdminFinanceReadModel,
  mapAdminFinanceRows,
  summarizeAdminFinance,
} = await import('../src/lib/admin/finance-read-model.ts');

const readerSource = await readFile(new URL('../src/lib/admin/finance-reader.ts', import.meta.url), 'utf8');
const now = () => new Date('2026-09-02T12:00:00.000Z');
const authorized = (roles) => ({
  state: 'authorized',
  requestId: 'request-1',
  identity: { userId: 'leo', displayName: 'Leo' },
  membership: { state: 'active', roles, grantedAt: '2026-09-01T20:00:00.000Z' },
});

const rows = [
  { id: '1', order_number: 'META-001', client_name: 'Cliente A', specialty: 'Cardiologia', price: '4890.00', payment_status: 'paid', payment_method: 'pix', installments: 1, created_at: '2026-09-01T10:00:00.000Z', paid_at: '2026-09-01T11:00:00.000Z', updated_at: '2026-09-01T11:00:00.000Z' },
  { id: '2', order_number: 'META-002', client_name: 'Cliente B', specialty: 'Oncologia', price: 3000, payment_status: 'overdue', payment_method: 'credit_card', installments: 3, created_at: '2026-09-01T10:00:00.000Z', paid_at: null, updated_at: '2026-09-01T11:00:00.000Z' },
  { id: '3', order_number: 'META-003', client_name: 'Cliente C', specialty: 'Neurologia', price: '1200', payment_status: 'refunded', payment_method: 'pix', installments: 1, created_at: '2026-09-01T10:00:00.000Z', paid_at: '2026-09-01T11:00:00.000Z', updated_at: '2026-09-01T11:00:00.000Z' },
];

function dependencies(overrides = {}) {
  return {
    async readAccess() { return authorized(['finance_operator']); },
    async readDatabasePermission() { return true; },
    async readTicketRows() { return rows; },
    now,
    ...overrides,
  };
}

test('finance query is explicit and excludes provider identifiers and scientific details', () => {
  assert.doesNotMatch(ADMIN_FINANCE_TICKET_SELECT, /\*/);
  for (const excluded of ['asaas_', 'client_email', 'client_phone', 'pico_', 'deliverables', 'ticket_comments']) {
    assert.doesNotMatch(ADMIN_FINANCE_TICKET_SELECT, new RegExp(excluded));
  }
  assert.match(readerSource, /can_view_finance/);
  assert.match(readerSource, /createAdminServerSupabase/);
  assert.doesNotMatch(readerSource, /service_role|SERVICE_ROLE/i);
});

test('finance rows normalize money and summaries distinguish paid, pending and reversed values', () => {
  const records = mapAdminFinanceRows(rows);
  const summary = summarizeAdminFinance(records);
  assert.equal(records[0].amount, 4890);
  assert.deepEqual(summary, {
    paidAmount: 4890,
    pendingAmount: 3000,
    reversedAmount: 1200,
    paidCount: 1,
    pendingCount: 1,
    attentionCount: 1,
  });
});

test('roles without finance view never query the database permission or ticket source', async () => {
  for (const roles of [['scientific_operator'], ['commercial_operator'], ['unknown_role']]) {
    let permissionReads = 0;
    let ticketReads = 0;
    const result = await loadAdminFinanceReadModel(dependencies({
      async readAccess() { return authorized(roles); },
      async readDatabasePermission() { permissionReads += 1; return true; },
      async readTicketRows() { ticketReads += 1; return rows; },
    }));
    assert.equal(result.state, 'denied');
    assert.equal(permissionReads + ticketReads, 0);
  }
});

test('database disagreement blocks ticket reads and source errors fail closed', async () => {
  let ticketReads = 0;
  const denied = await loadAdminFinanceReadModel(dependencies({
    async readDatabasePermission() { return false; },
    async readTicketRows() { ticketReads += 1; return rows; },
  }));
  const offline = await loadAdminFinanceReadModel(dependencies({
    async readTicketRows() { throw new Error('private database detail'); },
  }));
  assert.equal(denied.state, 'denied');
  assert.equal(ticketReads, 0);
  assert.equal(offline.state, 'offline');
  assert.equal(JSON.stringify(offline).includes('private'), false);
});

test('invalid financial values fail closed and empty reads preserve a zero summary', async () => {
  const invalid = await loadAdminFinanceReadModel(dependencies({
    async readTicketRows() { return [{ ...rows[0], price: '-1' }]; },
  }));
  const empty = await loadAdminFinanceReadModel(dependencies({ async readTicketRows() { return []; } }));
  assert.equal(invalid.state, 'offline');
  assert.equal(empty.state, 'empty');
  assert.deepEqual(empty.summary, {
    paidAmount: 0,
    pendingAmount: 0,
    reversedAmount: 0,
    paidCount: 0,
    pendingCount: 0,
    attentionCount: 0,
  });
});
