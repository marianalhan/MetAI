import assert from 'node:assert/strict';
import { test } from 'node:test';

const { requireAdminRoute } = await import('../src/lib/admin/auth-adapter.ts');

const identity = {
  schemaVersion: '1.0.0', userId: 'mariana', email: 'mariana@example.invalid', displayName: 'Mariana',
  registrationState: 'verified', verifiedAt: '2026-08-22T12:00:00.000Z',
};
const membership = {
  userId: 'mariana', grantedBy: 'leo', roles: ['scientific_operator'], state: 'active',
  grantedAt: '2026-08-22T12:01:00.000Z', revokedAt: null,
};
const provider = (overrides = {}) => ({
  async getSession() { return { sessionId: 'session-1', userId: 'mariana', expiresAt: '2026-08-22T13:00:00.000Z' }; },
  async getIdentity() { return identity; },
  async getMembership() { return membership; },
  ...overrides,
});

test('middleware returns 401 without a session', async () => {
  assert.deepEqual(await requireAdminRoute(provider({ async getSession() { return null; } })), { allowed: false, status: 401, reason: 'session_required' });
});

test('middleware requires verified identity and active membership', async () => {
  assert.deepEqual(await requireAdminRoute(provider({ async getIdentity() { return null; } })), { allowed: false, status: 403, reason: 'identity_not_verified' });
  assert.deepEqual(await requireAdminRoute(provider({ async getMembership() { return { ...membership, state: 'revoked' }; } })), { allowed: false, status: 403, reason: 'membership_not_active' });
});

test('middleware returns the verified identity and active membership', async () => {
  const result = await requireAdminRoute(provider());
  assert.equal(result.allowed, true);
  if (result.allowed) {
    assert.equal(result.identity.userId, 'mariana');
    assert.equal(result.membership.state, 'active');
  }
});
