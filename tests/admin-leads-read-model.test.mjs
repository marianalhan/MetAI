import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const { ADMIN_LEADS_SELECT, loadAdminLeadsReadModel, mapAdminLeadRows } = await import('../src/lib/admin/leads-read-model.ts');
const reader = await readFile(new URL('../src/lib/admin/leads-reader.ts', import.meta.url), 'utf8');
const now = () => new Date('2026-09-02T12:00:00.000Z');
const access = (roles) => ({ state: 'authorized', requestId: 'r', identity: { userId: 'u', displayName: 'User' }, membership: { state: 'active', roles, grantedAt: '2026-09-01T00:00:00.000Z' } });
const rows = [{ lead_id: 'l1', full_name: 'Pessoa', contact_email: 'p@example.invalid', contact_phone: null, specialty: 'Cardiologia', topic_summary: null, source: 'website', stage: 'new', whatsapp_consent_state: 'unknown', whatsapp_consented_at: null, last_contact_at: null, created_at: '2026-09-01T00:00:00.000Z', updated_at: '2026-09-01T00:00:00.000Z' }];
const deps = (overrides = {}) => ({ async readAccess() { return access(['commercial_operator']); }, async readDatabasePermission() { return true; }, async readLeadRows() { return rows; }, now, ...overrides });

test('lead query is explicit, cookie-scoped and contains no provider automation', () => {
  assert.doesNotMatch(ADMIN_LEADS_SELECT, /\*/);
  assert.match(reader, /createAdminServerSupabase/);
  assert.match(reader, /can_view_leads/);
  assert.doesNotMatch(reader, /service_role|SERVICE_ROLE|whatsapp.*send|twilio/i);
});

test('lead rows map consent and stage without inventing contact values', () => {
  const [lead] = mapAdminLeadRows(rows);
  assert.equal(lead.phone, null);
  assert.equal(lead.whatsappConsent, 'unknown');
  assert.equal(lead.stage, 'new');
});

test('unrelated roles and database disagreement stop before reading leads', async () => {
  let reads = 0;
  const roleDenied = await loadAdminLeadsReadModel(deps({ async readAccess() { return access(['finance_operator']); }, async readLeadRows() { reads += 1; return rows; } }));
  const dbDenied = await loadAdminLeadsReadModel(deps({ async readDatabasePermission() { return false; }, async readLeadRows() { reads += 1; return rows; } }));
  assert.equal(roleDenied.state, 'denied');
  assert.equal(dbDenied.state, 'denied');
  assert.equal(reads, 0);
});

test('authorized reads distinguish ready, empty and invalid source states', async () => {
  const ready = await loadAdminLeadsReadModel(deps());
  const empty = await loadAdminLeadsReadModel(deps({ async readLeadRows() { return []; } }));
  const invalid = await loadAdminLeadsReadModel(deps({ async readLeadRows() { return [{ ...rows[0], stage: 'invented' }]; } }));
  assert.equal(ready.state, 'ready');
  assert.equal(ready.counts.new, 1);
  assert.equal(empty.state, 'empty');
  assert.equal(invalid.state, 'offline');
});
