import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const {
  ADMIN_AUDIT_SELECT,
  ADMIN_IDENTITIES_SELECT,
  ADMIN_MEMBERSHIPS_SELECT,
  ADMIN_ROLE_ASSIGNMENTS_SELECT,
  loadAdminAuditReadModel,
  loadAdminTeamReadModel,
  mapAdminAuditRows,
  mapAdminTeamRows,
} = await import('../src/lib/admin/governance-read-model.ts');

const readerSource = await readFile(new URL('../src/lib/admin/governance-reader.ts', import.meta.url), 'utf8');
const now = () => new Date('2026-09-02T12:00:00.000Z');
const authorized = (roles) => ({
  state: 'authorized',
  requestId: 'request-1',
  identity: { userId: 'leo', displayName: 'Leo' },
  membership: { state: 'active', roles, grantedAt: '2026-09-01T20:00:00.000Z' },
});

const auditRows = [{
  event_id: 'event-1',
  kind: 'permission_denied',
  actor_id: 'actor-1',
  target_id: 'finance:approve',
  request_id: 'request-1',
  occurred_at: '2026-09-02T11:00:00.000Z',
  metadata: { reason: 'leo_approval_required', providerToken: 'private-value' },
}];

const teamRows = {
  identities: [
    { user_id: 'mariana', email: 'mari@example.invalid', display_name: 'Mariana', is_leo: false, registration_state: 'verified', verified_at: '2026-09-01T10:00:00.000Z', created_at: '2026-09-01T09:00:00.000Z' },
    { user_id: 'leo', email: 'leo@example.invalid', display_name: 'Leo', is_leo: true, registration_state: 'verified', verified_at: '2026-09-01T10:00:00.000Z', created_at: '2026-09-01T09:00:00.000Z' },
  ],
  memberships: [
    { membership_id: 'membership-mariana', user_id: 'mariana', granted_by: 'leo', state: 'active', granted_at: '2026-09-01T11:00:00.000Z', revoked_at: null },
    { membership_id: 'membership-leo', user_id: 'leo', granted_by: 'leo', state: 'active', granted_at: '2026-09-01T11:00:00.000Z', revoked_at: null },
  ],
  roles: [
    { membership_id: 'membership-mariana', role: 'scientific_reviewer', assigned_by: 'leo', assigned_at: '2026-09-01T11:00:00.000Z' },
    { membership_id: 'membership-mariana', role: 'scientific_operator', assigned_by: 'leo', assigned_at: '2026-09-01T11:00:00.000Z' },
    { membership_id: 'membership-leo', role: 'founder', assigned_by: 'leo', assigned_at: '2026-09-01T11:00:00.000Z' },
  ],
};

function auditDependencies(overrides = {}) {
  return {
    async readAccess() { return authorized(['founder']); },
    async readDatabasePermission() { return true; },
    async readAuditRows() { return auditRows; },
    now,
    ...overrides,
  };
}

function teamDependencies(overrides = {}) {
  return {
    async readAccess() { return authorized(['founder']); },
    async readDatabasePermission() { return true; },
    async readTeamRows() { return teamRows; },
    now,
    ...overrides,
  };
}

test('governance queries are explicit, bounded and use the cookie-scoped server client', () => {
  for (const select of [ADMIN_AUDIT_SELECT, ADMIN_IDENTITIES_SELECT, ADMIN_MEMBERSHIPS_SELECT, ADMIN_ROLE_ASSIGNMENTS_SELECT]) {
    assert.doesNotMatch(select, /\*/);
  }
  assert.match(readerSource, /\.limit\(100\)/);
  assert.match(readerSource, /createAdminServerSupabase/);
  assert.doesNotMatch(readerSource, /service_role|SERVICE_ROLE/i);
});

test('audit mapping redacts sensitive metadata before rendering', () => {
  const [event] = mapAdminAuditRows(auditRows);
  assert.equal(event.metadata.reason, 'leo_approval_required');
  assert.equal(event.metadata.providerToken, '[redacted]');
  assert.equal(JSON.stringify(event).includes('private-value'), false);
});

test('team mapping joins memberships and sorts people and roles deterministically', () => {
  const members = mapAdminTeamRows(teamRows);
  assert.deepEqual(members.map((member) => member.displayName), ['Leo', 'Mariana']);
  assert.deepEqual(members[1].membership.roles, ['scientific_operator', 'scientific_reviewer']);
  assert.equal(members[0].isLeo, true);
});

test('unrelated application roles never query governance sources', async () => {
  for (const roles of [['scientific_operator'], ['finance_operator'], ['unknown_role']]) {
    let auditReads = 0;
    let teamReads = 0;
    const audit = await loadAdminAuditReadModel(auditDependencies({
      async readAccess() { return authorized(roles); },
      async readAuditRows() { auditReads += 1; return auditRows; },
    }));
    const team = await loadAdminTeamReadModel(teamDependencies({
      async readAccess() { return authorized(roles); },
      async readTeamRows() { teamReads += 1; return teamRows; },
    }));
    assert.equal(audit.state, 'denied');
    assert.equal(team.state, 'denied');
    assert.equal(auditReads + teamReads, 0);
  }
});

test('database disagreement and source errors fail closed without partial records', async () => {
  let reads = 0;
  const denied = await loadAdminAuditReadModel(auditDependencies({
    async readDatabasePermission() { return false; },
    async readAuditRows() { reads += 1; return auditRows; },
  }));
  const offline = await loadAdminTeamReadModel(teamDependencies({
    async readTeamRows() { throw new Error('private database details'); },
  }));
  const invalid = await loadAdminTeamReadModel(teamDependencies({
    async readTeamRows() { return { ...teamRows, roles: [{ ...teamRows.roles[0], role: 'super_admin' }] }; },
  }));

  assert.equal(denied.state, 'denied');
  assert.equal(reads, 0);
  assert.equal(offline.state, 'offline');
  assert.equal(invalid.state, 'offline');
  assert.equal(JSON.stringify([offline, invalid]).includes('private'), false);
});

test('authorized governance reads distinguish empty and ready states', async () => {
  const empty = await loadAdminAuditReadModel(auditDependencies({ async readAuditRows() { return []; } }));
  const readyAudit = await loadAdminAuditReadModel(auditDependencies());
  const readyTeam = await loadAdminTeamReadModel(teamDependencies());

  assert.equal(empty.state, 'empty');
  assert.equal(readyAudit.state, 'ready');
  assert.equal(readyAudit.events.length, 1);
  assert.equal(readyTeam.state, 'ready');
  assert.equal(readyTeam.members.length, 2);
});
