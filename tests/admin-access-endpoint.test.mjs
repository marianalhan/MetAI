import assert from 'node:assert/strict';
import { test } from 'node:test';

const { handleAdminAccessRequest, isAdminAuthReadGateEnabled } = await import('../src/lib/admin/access-endpoint.ts');

const identity = {
  schemaVersion: '1.0.0',
  userId: 'mariana',
  email: 'mariana@example.invalid',
  displayName: 'Mariana',
  registrationState: 'verified',
  verifiedAt: '2026-09-01T16:00:00.000Z',
};
const membership = {
  userId: 'mariana',
  grantedBy: 'leo',
  roles: ['scientific_operator'],
  state: 'active',
  grantedAt: '2026-09-01T16:05:00.000Z',
  revokedAt: null,
};
const provider = (overrides = {}) => ({
  async getSession() { return { sessionId: 'session-1', userId: 'mariana', expiresAt: '2026-09-01T18:00:00.000Z' }; },
  async getIdentity() { return identity; },
  async getMembership() { return membership; },
  ...overrides,
});
const dependencies = (overrides = {}) => ({
  enabled: true,
  createProvider() { return provider(); },
  now() { return new Date('2026-09-01T17:00:00.000Z'); },
  requestId() { return 'request-1'; },
  ...overrides,
});
const request = (authorization) => new Request('http://localhost/api/admin/access', {
  headers: authorization ? { authorization } : {},
});

test('admin access endpoint feature flag is fail-closed', async () => {
  assert.equal(isAdminAuthReadGateEnabled('true'), true);
  assert.equal(isAdminAuthReadGateEnabled('TRUE'), false);
  assert.equal(isAdminAuthReadGateEnabled(undefined), false);

  const response = await handleAdminAccessRequest(request('Bearer token'), dependencies({ enabled: false }));
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'not_found' });
});

test('admin access endpoint requires an explicit bearer token', async () => {
  const response = await handleAdminAccessRequest(request(), dependencies());
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { error: 'session_required' });
  assert.match(response.headers.get('cache-control'), /no-store/);
});

test('admin access endpoint returns the minimum authorized read model', async () => {
  let receivedToken = null;
  const response = await handleAdminAccessRequest(request('Bearer opaque-jwt'), dependencies({
    createProvider(token) {
      receivedToken = token;
      return provider();
    },
  }));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(receivedToken, 'opaque-jwt');
  assert.equal(body.allowed, true);
  assert.deepEqual(body.identity, { userId: 'mariana', displayName: 'Mariana' });
  assert.deepEqual(body.membership.roles, ['scientific_operator']);
  assert.equal(JSON.stringify(body).includes('opaque-jwt'), false);
  assert.equal(JSON.stringify(body).includes('mariana@example.invalid'), false);
});

test('admin access endpoint preserves authorization status without leaking records', async () => {
  const response = await handleAdminAccessRequest(request('Bearer opaque-jwt'), dependencies({
    createProvider() {
      return provider({ async getMembership() { return { ...membership, state: 'revoked' }; } });
    },
  }));
  const body = await response.json();

  assert.equal(response.status, 403);
  assert.equal(body.allowed, false);
  assert.equal(body.reason, 'membership_not_active');
  assert.equal('identity' in body, false);
  assert.equal('membership' in body, false);
});

test('admin access endpoint maps unavailable sources to a generic 503', async () => {
  const response = await handleAdminAccessRequest(request('Bearer opaque-jwt'), dependencies({
    createProvider() { throw new Error('database details must not leak'); },
  }));
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.reason, 'admin_access_source_unavailable');
  assert.equal(JSON.stringify(body).includes('database details'), false);
});
