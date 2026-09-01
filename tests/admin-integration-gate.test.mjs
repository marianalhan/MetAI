import assert from 'node:assert/strict';
import { test } from 'node:test';

const { runAdminIntegrationGate, createReadSyncOperation } = await import('../src/lib/admin/integration-gate.ts');
const { fixtureReadAdapter } = await import('../src/lib/sync/read-adapter.ts');

const generatedAt = '2026-09-01T16:00:00.000Z';
const identity = {
  schemaVersion: '1.0.0',
  userId: 'mariana',
  email: 'mariana@example.invalid',
  displayName: 'Mariana',
  registrationState: 'verified',
  verifiedAt: '2026-08-22T12:00:00.000Z',
};
const membership = {
  userId: 'mariana',
  grantedBy: 'leo',
  roles: ['scientific_operator'],
  state: 'active',
  grantedAt: '2026-08-22T12:01:00.000Z',
  revokedAt: null,
};
const provider = (overrides = {}) => ({
  async getSession() { return { sessionId: 'session-1', userId: 'mariana', expiresAt: '2026-09-01T17:00:00.000Z' }; },
  async getIdentity() { return identity; },
  async getMembership() { return membership; },
  ...overrides,
});
const contract = (overrides = {}) => ({
  schemaVersion: '1.0.0',
  contractVersion: '2026-08-22',
  entityType: 'roadmap_item',
  stableId: 'issue:12',
  idempotencyKey: 'controlled:github:issue:12:43',
  state: 'approved',
  sourceRegistry: [{ source: 'github', authorityFor: ['title', 'technicalStatus'], readOnly: true, lastObservedAt: generatedAt }],
  observations: [],
  resolutions: [],
  writesCustomerData: false,
  requiresHumanApproval: false,
  lastReconciledAt: null,
  ...overrides,
});
const adapter = () => fixtureReadAdapter('github', {
  stableId: 'issue:12',
  title: 'Admin access contract',
  technicalStatus: 'completed',
  sourceVersion: 'github:issue:12:43',
  observedAt: generatedAt,
});
const gateInput = (overrides = {}) => ({
  provider: provider(),
  generatedAt,
  requestId: 'request-1',
  modules: [{ domain: 'roadmap', state: 'ready', lastUpdatedAt: generatedAt, source: 'metai', itemCount: 1, requiresHumanAction: false }],
  syncOperations: [createReadSyncOperation('roadmap:issue:12', contract(), adapter())],
  ...overrides,
});

test('gate denies missing sessions and emits a redacted audit event', async () => {
  const result = await runAdminIntegrationGate(gateInput({
    provider: provider({ async getSession() { return null; } }),
    auditMetadata: { accessToken: 'must-not-leak', channel: 'admin' },
  }));

  assert.equal(result.allowed, false);
  assert.equal(result.status, 401);
  assert.equal(result.reason, 'session_required');
  assert.equal(result.auditEvents[0].kind, 'permission_denied');
  assert.equal(result.auditEvents[0].metadata.accessToken, '[redacted]');
  assert.equal(result.auditEvents[0].metadata.channel, 'admin');
});

test('gate composes active membership, read-only sync, audit and a valid read model', async () => {
  const result = await runAdminIntegrationGate(gateInput());

  assert.equal(result.allowed, true);
  if (!result.allowed) return;
  assert.deepEqual(result.readModel.access.roles, ['scientific_operator']);
  assert.equal(result.readModel.access.routeAccess, 'granted');
  assert.equal(result.readModel.syncs[0].state, 'synced');
  assert.equal(result.readModel.syncs[0].lastReconciledAt, generatedAt);
  assert.equal(result.readModel.audit[0].kind, 'sync_completed');
  assert.equal(result.auditEvents[0].requestId, 'request-1');
});

test('gate denies revoked memberships before reading any synchronization source', async () => {
  let readCount = 0;
  const readOperation = createReadSyncOperation('roadmap:issue:12', contract(), {
    ...adapter(),
    async fetchSnapshot(stableId) {
      readCount += 1;
      return adapter().fetchSnapshot(stableId);
    },
  });
  const result = await runAdminIntegrationGate(gateInput({
    provider: provider({ async getMembership() { return { ...membership, state: 'revoked' }; } }),
    syncOperations: [readOperation],
  }));

  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'membership_not_active');
  assert.equal(readCount, 0);
});

test('gate exposes reconciliation conflicts for human action', async () => {
  const conflictingContract = contract({
    sourceRegistry: [{ source: 'github', authorityFor: [], readOnly: true, lastObservedAt: generatedAt }],
    observations: [{
      field: 'title',
      value: 'Previous title',
      source: 'metai',
      observedAt: '2026-09-01T15:00:00.000Z',
      sourceVersion: 'metai:1',
    }],
  });
  const result = await runAdminIntegrationGate(gateInput({
    syncOperations: [createReadSyncOperation('roadmap:issue:12', conflictingContract, adapter())],
  }));

  assert.equal(result.allowed, true);
  if (!result.allowed) return;
  assert.equal(result.readModel.syncs[0].state, 'conflict');
  assert.equal(result.readModel.syncs[0].requiresHumanAction, true);
  assert.deepEqual(result.readModel.syncs[0].conflictFields, ['title']);
  assert.equal(result.auditEvents[0].kind, 'sync_conflict');
});

test('gate maps source failures to an offline read model state', async () => {
  const unavailableAdapter = {
    ...adapter(),
    async fetchSnapshot() { throw new Error('source_unavailable'); },
  };
  const result = await runAdminIntegrationGate(gateInput({
    syncOperations: [createReadSyncOperation('offline-sync', contract(), unavailableAdapter)],
  }));

  assert.equal(result.allowed, true);
  if (!result.allowed) return;
  assert.equal(result.readModel.syncs[0].state, 'offline');
  assert.equal(result.readModel.syncs[0].lastReconciledAt, null);
  assert.equal(result.readModel.syncs[0].requiresHumanAction, false);
});

test('gate refuses unapproved or write-capable synchronization contracts', async () => {
  await assert.rejects(
    runAdminIntegrationGate(gateInput({
      syncOperations: [createReadSyncOperation('draft-sync', contract({ state: 'draft' }), adapter())],
    })),
    /sync_contract_not_approved:draft-sync/,
  );
  await assert.rejects(
    runAdminIntegrationGate(gateInput({
      syncOperations: [createReadSyncOperation('write-sync', contract({ writesCustomerData: true }), adapter())],
    })),
    /customer_write_not_allowed:write-sync/,
  );
});
