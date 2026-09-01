import assert from 'node:assert/strict';
import { test } from 'node:test';

const { adminAccessMessage, parseAdminAccessResponse } = await import('../src/lib/admin/browser-access.ts');

test('browser access parser only authorizes a complete active response', () => {
  assert.deepEqual(parseAdminAccessResponse(200, {
    allowed: true,
    requestId: 'request-1',
    identity: { userId: 'mariana', displayName: 'Mariana' },
    membership: { state: 'active', roles: ['scientific_operator'], grantedAt: '2026-09-01T17:00:00.000Z' },
  }), {
    state: 'authorized',
    requestId: 'request-1',
    identity: { userId: 'mariana', displayName: 'Mariana' },
    membership: { state: 'active', roles: ['scientific_operator'], grantedAt: '2026-09-01T17:00:00.000Z' },
  });

  assert.deepEqual(parseAdminAccessResponse(200, { allowed: true }), { state: 'unavailable' });
  assert.deepEqual(parseAdminAccessResponse(200, null), { state: 'unavailable' });
  assert.deepEqual(parseAdminAccessResponse(200, {
    allowed: true,
    requestId: 'request-2',
    identity: { userId: 'unknown', displayName: 'Unknown' },
    membership: { state: 'active', roles: ['super_admin'], grantedAt: '2026-09-01T17:00:00.000Z' },
  }), { state: 'unavailable' });
});

test('browser access parser fails closed for every non-authorized status', () => {
  assert.deepEqual(parseAdminAccessResponse(401, {}), { state: 'signed_out' });
  assert.deepEqual(parseAdminAccessResponse(403, { reason: 'membership_not_active' }), { state: 'blocked', reason: 'membership_not_active' });
  assert.deepEqual(parseAdminAccessResponse(404, {}), { state: 'disabled' });
  assert.deepEqual(parseAdminAccessResponse(503, {}), { state: 'unavailable' });
  assert.deepEqual(parseAdminAccessResponse(500, { allowed: true }), { state: 'unavailable' });
});

test('browser access messages do not expose backend details', () => {
  assert.equal(adminAccessMessage({ state: 'blocked', reason: 'membership_not_active' }).title, 'Acesso não autorizado');
  assert.equal(adminAccessMessage({ state: 'blocked', reason: 'database stack trace' }).description, 'Sua conta não possui acesso administrativo.');
  assert.equal(adminAccessMessage({ state: 'disabled' }).title, 'Acesso ainda não ativado');
});
