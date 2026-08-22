import assert from 'node:assert/strict';
import { test } from 'node:test';

const { deriveSyncState, deriveTechnicalStatus, reconcileTechnicalSnapshot } = await import('../src/lib/roadmap/status.ts');

const issue = (overrides = {}) => ({
  number: 12,
  state: 'open',
  startedAt: null,
  updatedAt: '2026-08-22T10:00:00.000Z',
  ...overrides,
});

const pullRequest = (overrides = {}) => ({
  number: 30,
  state: 'open',
  mergedAt: null,
  requiredChecks: 'pending',
  isRollback: false,
  updatedAt: '2026-08-22T10:00:00.000Z',
  ...overrides,
});

const snapshot = (overrides = {}) => ({
  issue: issue(),
  pullRequests: [],
  dependencyBlocked: false,
  rollbackDetected: false,
  syncState: 'synced',
  lastSyncedAt: '2026-08-22T10:00:00.000Z',
  ...overrides,
});

test('technical completion requires a merged PR with passed checks', () => {
  assert.equal(deriveTechnicalStatus(snapshot({ pullRequests: [pullRequest({ mergedAt: '2026-08-22T11:00:00.000Z', requiredChecks: 'passed', state: 'closed' })] })), 'completed');
  assert.equal(deriveTechnicalStatus(snapshot({ pullRequests: [pullRequest({ mergedAt: '2026-08-22T11:00:00.000Z', requiredChecks: 'pending', state: 'closed' })] })), 'ready_for_review');
});

test('reopened, failed checks and blocked dependencies cannot appear completed', () => {
  assert.equal(deriveTechnicalStatus(snapshot({ issue: issue({ state: 'closed' }) })), 'reopened');
  assert.equal(deriveTechnicalStatus(snapshot({ pullRequests: [pullRequest({ requiredChecks: 'failed' })] })), 'blocked');
  assert.equal(deriveTechnicalStatus(snapshot({ dependencyBlocked: true })), 'blocked');
  assert.equal(deriveTechnicalStatus(snapshot({ rollbackDetected: true })), 'reopened');
});

test('multiple PRs and a closed unmerged PR remain represented without false completion', () => {
  assert.equal(deriveTechnicalStatus(snapshot({ pullRequests: [pullRequest({ state: 'closed' }), pullRequest({ number: 31, state: 'open' })] })), 'in_progress');
  assert.equal(deriveTechnicalStatus(snapshot({ pullRequests: [pullRequest({ state: 'closed' }), pullRequest({ number: 31, mergedAt: '2026-08-22T11:00:00.000Z', state: 'closed', requiredChecks: 'passed' })] })), 'completed');
});

test('sync state distinguishes offline, stale and conflicts', () => {
  assert.equal(deriveSyncState({ now: '2026-08-22T10:00:00.000Z', lastSyncedAt: '2026-08-22T09:59:00.000Z', unavailable: false, conflict: false }), 'synced');
  assert.equal(deriveSyncState({ now: '2026-08-22T10:00:00.000Z', lastSyncedAt: '2026-08-22T09:00:00.000Z', unavailable: true, conflict: false }), 'offline');
  assert.equal(deriveSyncState({ now: '2026-08-22T10:00:00.000Z', lastSyncedAt: '2026-08-22T09:00:00.000Z', unavailable: false, conflict: true }), 'conflict');
  assert.equal(deriveSyncState({ now: '2026-08-22T10:00:00.000Z', lastSyncedAt: '2026-08-22T09:00:00.000Z', unavailable: false, conflict: false }), 'stale');
});

test('reconciliation is idempotent and sorts normalized PR snapshots', () => {
  const incoming = snapshot({ pullRequests: [pullRequest({ number: 31 }), pullRequest({ number: 30 })] });
  const reconciled = reconcileTechnicalSnapshot(snapshot(), incoming);
  assert.deepEqual(reconciled.pullRequests.map((item) => item.number), [30, 31]);
  assert.deepEqual(reconcileTechnicalSnapshot(reconciled, reconciled), reconciled);
});
