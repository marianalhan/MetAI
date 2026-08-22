import assert from 'node:assert/strict';
import { test } from 'node:test';
const { fixtureReadAdapter } = await import('../src/lib/sync/read-adapter.ts');
test('read adapters expose only fixture-backed reads and normalized observations', async () => {
  const adapter = fixtureReadAdapter('github', { stableId: 'issue:12', title: 'Roadmap', technicalStatus: 'planned', sourceVersion: '42', observedAt: '2026-08-22T12:00:00.000Z' });
  assert.equal(adapter.readOnly, true);
  assert.deepEqual(await adapter.toObservations(await adapter.fetchSnapshot('issue:12')), [
    { field: 'title', value: 'Roadmap', source: 'github', observedAt: '2026-08-22T12:00:00.000Z', sourceVersion: '42' },
    { field: 'technicalStatus', value: 'planned', source: 'github', observedAt: '2026-08-22T12:00:00.000Z', sourceVersion: '42' },
  ]);
  await assert.rejects(() => adapter.fetchSnapshot('issue:99'), /fixture_not_found/);
});
