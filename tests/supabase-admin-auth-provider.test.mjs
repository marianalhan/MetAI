import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  createSupabaseAdminAuthProvider,
  createSupabaseAdminCookieAuthProvider,
  SupabaseAdminReadError,
} = await import('../src/lib/admin/supabase-auth-provider.ts');
const { requireAdminRoute } = await import('../src/lib/admin/auth-adapter.ts');

const claims = {
  subject: '00000000-0000-0000-0000-000000000001',
  sessionId: 'session-1',
  expiresAt: '2026-09-01T18:00:00.000Z',
};
const identityRow = {
  user_id: claims.subject,
  email: 'mariana@example.invalid',
  display_name: 'Mariana',
  registration_state: 'verified',
  verified_at: '2026-09-01T16:00:00.000Z',
};
const membershipRow = {
  membership_id: '10000000-0000-0000-0000-000000000001',
  user_id: claims.subject,
  granted_by: '00000000-0000-0000-0000-000000000099',
  state: 'active',
  granted_at: '2026-09-01T16:05:00.000Z',
  revoked_at: null,
  admin_role_assignments: [{ role: 'scientific_operator' }],
};
const reader = (overrides = {}) => ({
  async getVerifiedClaims() { return claims; },
  async readIdentity() { return identityRow; },
  async readMembership() { return membershipRow; },
  ...overrides,
});

test('Supabase provider maps verified claims and self-readable admin records', async () => {
  const provider = createSupabaseAdminAuthProvider('opaque-jwt', reader());
  const decision = await requireAdminRoute(provider);

  assert.equal(decision.allowed, true);
  if (!decision.allowed) return;
  assert.equal(decision.identity.userId, claims.subject);
  assert.equal(decision.identity.registrationState, 'verified');
  assert.deepEqual(decision.membership.roles, ['scientific_operator']);
});

test('Supabase provider caches verified claims during one request', async () => {
  let claimReads = 0;
  const provider = createSupabaseAdminAuthProvider('opaque-jwt', reader({
    async getVerifiedClaims() {
      claimReads += 1;
      return claims;
    },
  }));

  await requireAdminRoute(provider);
  assert.equal(claimReads, 1);
});

test('cookie provider verifies the session without requiring a bearer argument', async () => {
  let receivedToken = 'not-called';
  const provider = createSupabaseAdminCookieAuthProvider(reader({
    async getVerifiedClaims(token) {
      receivedToken = token;
      return claims;
    },
  }));

  const decision = await requireAdminRoute(provider);
  assert.equal(decision.allowed, true);
  assert.equal(receivedToken, undefined);
});

test('invalid or expired Supabase claims fail as a missing session', async () => {
  const provider = createSupabaseAdminAuthProvider('invalid-jwt', reader({
    async getVerifiedClaims() { return null; },
  }));

  assert.deepEqual(await requireAdminRoute(provider), {
    allowed: false,
    status: 401,
    reason: 'session_required',
  });
});

test('revoked membership fails closed', async () => {
  const provider = createSupabaseAdminAuthProvider('opaque-jwt', reader({
    async readMembership() { return { ...membershipRow, state: 'revoked', revoked_at: '2026-09-01T17:00:00.000Z' }; },
  }));

  assert.deepEqual(await requireAdminRoute(provider), {
    allowed: false,
    status: 403,
    reason: 'membership_not_active',
  });
});

test('database read failures remain distinguishable from denied membership', async () => {
  const provider = createSupabaseAdminAuthProvider('opaque-jwt', reader({
    async readIdentity() { throw new SupabaseAdminReadError('identity_read_failed'); },
  }));

  await assert.rejects(requireAdminRoute(provider), /identity_read_failed/);
});
