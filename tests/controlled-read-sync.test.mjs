import assert from 'node:assert/strict';
import { test } from 'node:test';

const { fixtureReadAdapter } = await import('../src/lib/sync/read-adapter.ts');
const { reconcileFields } = await import('../src/lib/sync/reconciliation.ts');

test('controlled read-only adapter produces a deterministic approved reconciliation envelope', async () => {
  const adapter = fixtureReadAdapter('github', {
    stableId: 'issue:12',
    title: 'Admin access contract',
    technicalStatus: 'completed',
    sourceVersion: 'github:issue:12:43',
    observedAt: '2026-08-22T14:00:00.000Z',
  });
  const snapshot = await adapter.fetchSnapshot('issue:12');
  const contract = {
    schemaVersion: '1.0.0',
    contractVersion: '2026-08-22',
    entityType: 'roadmap_item',
    stableId: snapshot.stableId,
    idempotencyKey: `controlled:${snapshot.sourceVersion}`,
    state: 'approved',
    sourceRegistry: [{ source: 'github', authorityFor: ['title', 'technicalStatus'], readOnly: true, lastObservedAt: snapshot.observedAt }],
    observations: adapter.toObservations(snapshot),
    resolutions: [],
    writesCustomerData: false,
    requiresHumanApproval: false,
    lastReconciledAt: null,
  };

  const result = reconcileFields(contract);
  assert.equal(adapter.readOnly, true);
  assert.equal(result.state, 'synced');
  assert.equal(result.requiresHumanApproval, false);
  assert.deepEqual(result.conflictFields, []);
  assert.deepEqual(result.resolutions.map((item) => item.field), ['technicalStatus', 'title']);
  assert.deepEqual(reconcileFields(contract), result);
});
