import assert from 'node:assert/strict';
import { test } from 'node:test';

const { canRenderAdminPayload, toAdminServerAccess } = await import('../src/lib/admin/server-access.ts');
const { safeAdminNextPath, shouldRefreshAdminSession } = await import('../src/lib/admin/server-session.ts');

const identity = {
  userId: 'mariana',
  displayName: 'Mariana',
};
const membership = {
  userId: 'mariana',
  grantedBy: 'leo',
  roles: ['scientific_operator'],
  state: 'active',
  grantedAt: '2026-09-01T16:05:00.000Z',
  revokedAt: null,
};

test('server access includes page payload only for a complete authorized read model', () => {
  const access = toAdminServerAccess({
    allowed: true,
    auditEvents: [],
    readModel: {
      schemaVersion: '1.0.0',
      generatedAt: '2026-09-01T17:00:00.000Z',
      access: {
        identity: { ...identity, schemaVersion: '1.0.0', email: 'hidden@example.invalid', registrationState: 'verified', verifiedAt: null },
        membership,
        roles: ['scientific_operator'],
        routeAccess: 'granted',
      },
      modules: [],
      syncs: [],
      audit: [],
    },
  }, 'request-1');

  assert.equal(canRenderAdminPayload(access), true);
  assert.deepEqual(access, {
    state: 'authorized',
    requestId: 'request-1',
    identity,
    membership: {
      state: 'active',
      roles: ['scientific_operator'],
      grantedAt: membership.grantedAt,
    },
  });
  assert.equal(JSON.stringify(access).includes('hidden@example.invalid'), false);
});

test('server access omits page payload for every denied or unavailable state', () => {
  const signedOut = toAdminServerAccess({
    allowed: false,
    status: 401,
    reason: 'session_required',
    auditEvents: [],
  }, 'request-2');
  const blocked = toAdminServerAccess({
    allowed: false,
    status: 403,
    reason: 'membership_not_active',
    auditEvents: [],
  }, 'request-3');

  assert.deepEqual(signedOut, { state: 'signed_out' });
  assert.deepEqual(blocked, { state: 'blocked', reason: 'membership_not_active' });
  for (const access of [signedOut, blocked, { state: 'disabled' }, { state: 'unavailable' }, { state: 'checking' }]) {
    assert.equal(canRenderAdminPayload(access), false);
  }
});

test('session refresh is fail-closed and callback redirects stay inside admin', () => {
  assert.equal(shouldRefreshAdminSession(true, true), true);
  assert.equal(shouldRefreshAdminSession(true, false), false);
  assert.equal(shouldRefreshAdminSession(false, true), false);

  assert.equal(safeAdminNextPath('/admin'), '/admin');
  assert.equal(safeAdminNextPath('/admin/roadmap'), '/admin/roadmap');
  assert.equal(safeAdminNextPath('/admin-evil'), '/admin');
  assert.equal(safeAdminNextPath('https://attacker.invalid'), '/admin');
  assert.equal(safeAdminNextPath(null), '/admin');
});
