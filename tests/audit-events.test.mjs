import assert from 'node:assert/strict';
import { test } from 'node:test';
const { createAuditEvent, redactAuditMetadata } = await import('../src/lib/admin/audit-events.ts');
test('audit events are versioned and sensitive metadata is redacted', () => {
  const event = createAuditEvent({ id: 'evt-1', kind: 'permission_denied', actorId: 'mariana', targetId: 'finance:approve', occurredAt: '2026-08-22T12:00:00.000Z', requestId: 'req-1', metadata: redactAuditMetadata({ providerToken: 'secret', reason: 'leo_approval_required' }) });
  assert.equal(event.schemaVersion, '1.0.0');
  assert.equal(event.metadata.providerToken, '[redacted]');
  assert.equal(event.metadata.reason, 'leo_approval_required');
});
