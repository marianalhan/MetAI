import assert from 'node:assert/strict';
import { test } from 'node:test';

const { buildAdminReadModel, validateAdminReadModel } = await import('../src/lib/admin/read-model.ts');

const identity = {
  schemaVersion: '1.0.0', userId: 'mariana', email: 'mariana@example.invalid', displayName: 'Mariana',
  registrationState: 'verified', verifiedAt: '2026-08-22T12:00:00.000Z',
};
const membership = {
  userId: 'mariana', grantedBy: 'leo', roles: ['scientific_operator'], state: 'active',
  grantedAt: '2026-08-22T12:01:00.000Z', revokedAt: null,
};

const model = (overrides = {}) => buildAdminReadModel({
  generatedAt: '2026-08-22T12:02:00.000Z',
  access: { identity, membership, roles: ['scientific_operator'], routeAccess: 'granted' },
  modules: [
    { domain: 'roadmap', state: 'ready', lastUpdatedAt: '2026-08-22T12:00:00.000Z', source: 'github', itemCount: 2, requiresHumanAction: false },
    { domain: 'overview', state: 'ready', lastUpdatedAt: '2026-08-22T12:00:00.000Z', source: 'metai', itemCount: 1, requiresHumanAction: false },
  ],
  syncs: [],
  audit: [],
  ...overrides,
});

test('read model is deterministic and sorted for any consumer', () => {
  const result = model();
  assert.deepEqual(result.modules.map((item) => item.domain), ['overview', 'roadmap']);
  assert.equal(result.schemaVersion, '1.0.0');
  assert.deepEqual(validateAdminReadModel(result), []);
});

test('route access cannot be granted without active membership', () => {
  assert.deepEqual(validateAdminReadModel(model({ access: { identity, membership: { ...membership, state: 'revoked' }, roles: [], routeAccess: 'granted' } })), ['granted_route_requires_active_membership']);
});

test('conflicts are visible and require human action', () => {
  assert.deepEqual(validateAdminReadModel(model({
    syncs: [{ contractId: 'sync-1', entityType: 'roadmap_item', state: 'conflict', source: 'github', lastReconciledAt: null, conflictFields: ['technicalStatus'], requiresHumanAction: false }],
  })), ['conflict_requires_human_action']);
});
