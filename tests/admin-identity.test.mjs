import assert from 'node:assert/strict';
import { test } from 'node:test';

const { canGrantAdminMembership, decideAdminRouteAccess } = await import('../src/lib/admin/identity.ts');

const identity = (overrides = {}) => ({
  schemaVersion: '1.0.0',
  userId: 'mariana',
  email: 'mariana@example.invalid',
  displayName: 'Mariana',
  registrationState: 'verified',
  verifiedAt: '2026-08-22T12:00:00.000Z',
  ...overrides,
});

const membership = (overrides = {}) => ({
  userId: 'mariana',
  grantedBy: 'leo',
  roles: ['scientific_operator'],
  state: 'active',
  grantedAt: '2026-08-22T12:01:00.000Z',
  revokedAt: null,
  ...overrides,
});

test('registration alone does not grant admin route access', () => {
  assert.deepEqual(decideAdminRouteAccess(identity(), null), { allowed: false, reason: 'membership_not_active' });
  assert.deepEqual(decideAdminRouteAccess(identity({ registrationState: 'pending' }), membership()), { allowed: false, reason: 'identity_not_verified' });
});

test('only an active membership for the same user grants admin route access', () => {
  assert.deepEqual(decideAdminRouteAccess(identity(), membership()), { allowed: true, reason: 'admin_access_granted' });
  assert.equal(decideAdminRouteAccess(identity(), membership({ state: 'revoked' })).allowed, false);
  assert.equal(decideAdminRouteAccess(identity(), membership({ userId: 'eduardo' })).allowed, false);
});

test('Leo alone can grant membership to another user', () => {
  assert.equal(canGrantAdminMembership('leo', 'mariana', true), true);
  assert.equal(canGrantAdminMembership('mariana', 'eduardo', false), false);
  assert.equal(canGrantAdminMembership('leo', 'leo', true), false);
});
