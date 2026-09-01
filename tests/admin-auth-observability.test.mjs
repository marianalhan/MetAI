import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  createAdminAuthObservation,
  emitAdminAuthObservation,
  isAdminAuthObservabilityEnabled,
  observeAdminAccessResponse,
} = await import('../src/lib/admin/auth-observability.ts');

const input = {
  surface: 'access_endpoint',
  requestId: 'request-1',
  occurredAt: '2026-09-01T20:00:00.000Z',
};

test('auth observations contain only the approved operational fields', () => {
  const event = createAdminAuthObservation({
    ...input,
    status: 403,
    reason: 'membership_not_active',
  });

  assert.deepEqual(event, {
    schemaVersion: '1.0.0',
    kind: 'admin_auth_denied',
    surface: 'access_endpoint',
    status: 403,
    reason: 'membership_not_active',
    requestId: 'request-1',
    occurredAt: '2026-09-01T20:00:00.000Z',
  });
  for (const forbidden of ['email', 'userId', 'token', 'cookie', 'ip', 'userAgent']) {
    assert.equal(forbidden in event, false);
  }
});

test('unknown reasons are normalized without reflecting backend details', () => {
  const unavailable = createAdminAuthObservation({
    ...input,
    status: 503,
    reason: 'database connection details',
  });
  const denied = createAdminAuthObservation({
    ...input,
    status: 403,
    reason: 'private policy name',
  });

  assert.equal(unavailable.reason, 'admin_access_source_unavailable');
  assert.equal(denied.reason, 'membership_not_active');
  assert.equal(JSON.stringify([unavailable, denied]).includes('database connection details'), false);
});

test('route denials use the approved redacted reason', () => {
  const event = createAdminAuthObservation({
    ...input,
    surface: 'server_layout',
    status: 403,
    reason: 'route_permission_not_granted',
  });

  assert.equal(event.reason, 'route_permission_not_granted');
  assert.equal(event.kind, 'admin_auth_denied');
  assert.equal(JSON.stringify(event).includes('/admin/'), false);
});

test('observability is opt-in and sink failures never affect access', async () => {
  const events = [];
  const event = createAdminAuthObservation({ ...input, status: 401, reason: 'session_required' });

  await emitAdminAuthObservation(event, { enabled: false, sink: { write(value) { events.push(value); } } });
  assert.equal(events.length, 0);

  await emitAdminAuthObservation(event, { enabled: true, sink: { write(value) { events.push(value); } } });
  assert.deepEqual(events, [event]);

  await assert.doesNotReject(emitAdminAuthObservation(event, {
    enabled: true,
    sink: { write() { throw new Error('logging unavailable'); } },
  }));
  assert.equal(isAdminAuthObservabilityEnabled('true'), true);
  assert.equal(isAdminAuthObservabilityEnabled('TRUE'), false);
});

test('endpoint observation ignores success and disabled responses', async () => {
  const events = [];
  const sink = { write(value) { events.push(value); } };

  const denied = await observeAdminAccessResponse(
    Response.json({ error: 'session_required' }, { status: 401 }),
    input,
    { enabled: true, sink },
  );
  const success = await observeAdminAccessResponse(
    Response.json({ allowed: true }, { status: 200 }),
    input,
    { enabled: true, sink },
  );
  const disabled = await observeAdminAccessResponse(
    Response.json({ error: 'not_found' }, { status: 404 }),
    input,
    { enabled: true, sink },
  );

  assert.equal(denied?.reason, 'session_required');
  assert.equal(success, null);
  assert.equal(disabled, null);
  assert.equal(events.length, 1);
});
