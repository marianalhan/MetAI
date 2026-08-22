import assert from 'node:assert/strict';
import { test } from 'node:test';

const { reconcileFields, validateReconciliationContract } = await import('../src/lib/sync/reconciliation.ts');

const contract = (overrides = {}) => ({
  schemaVersion: '1.0.0',
  contractVersion: '2026-08-22',
  entityType: 'roadmap_item',
  stableId: 'github:issue:12',
  idempotencyKey: 'github:issue:12:updated:42',
  state: 'approved',
  sourceRegistry: [
    { source: 'github', authorityFor: ['technicalStatus', 'title'], readOnly: true, lastObservedAt: '2026-08-22T12:00:00.000Z' },
    { source: 'metai', authorityFor: ['ownerId'], readOnly: true, lastObservedAt: '2026-08-22T12:00:00.000Z' },
  ],
  observations: [
    { field: 'technicalStatus', value: 'completed', source: 'github', observedAt: '2026-08-22T12:00:00.000Z', sourceVersion: 'issue-12:42' },
    { field: 'technicalStatus', value: 'draft', source: 'metai', observedAt: '2026-08-22T12:01:00.000Z', sourceVersion: 'local:8' },
    { field: 'ownerId', value: 'mariana', source: 'metai', observedAt: '2026-08-22T12:01:00.000Z', sourceVersion: 'local:8' },
  ],
  resolutions: [],
  writesCustomerData: false,
  requiresHumanApproval: false,
  lastReconciledAt: null,
  ...overrides,
});

test('authoritative source wins deterministically without silently merging values', () => {
  const result = reconcileFields(contract());
  assert.equal(result.state, 'synced');
  assert.deepEqual(result.conflictFields, []);
  assert.deepEqual(result.resolutions.find((item) => item.field === 'technicalStatus'), {
    field: 'technicalStatus',
    authority: 'github',
    value: 'completed',
    resolution: 'accepted',
    reason: 'authoritative_source_selected',
  });
});

test('multiple values from the authoritative source create a human conflict', () => {
  const result = reconcileFields(contract({
    observations: [
      { field: 'title', value: 'A', source: 'github', observedAt: '2026-08-22T12:00:00.000Z', sourceVersion: 'issue-12:42' },
      { field: 'title', value: 'B', source: 'github', observedAt: '2026-08-22T12:01:00.000Z', sourceVersion: 'issue-12:43' },
    ],
  }));
  assert.equal(result.state, 'conflict');
  assert.deepEqual(result.conflictFields, ['title']);
  assert.equal(result.requiresHumanApproval, true);
});

test('customer writes require explicit human approval in the contract', () => {
  assert.deepEqual(validateReconciliationContract(contract({ writesCustomerData: true })), ['customer_write_requires_human_approval']);
  assert.deepEqual(validateReconciliationContract(contract({ writesCustomerData: true, requiresHumanApproval: true })), []);
});
