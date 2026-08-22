import assert from 'node:assert/strict';
import { test } from 'node:test';

const {
  ADMIN_DOMAINS,
  assertSyncContractReady,
  decidePermission,
  getRolePermissions,
  isHighRiskPermission,
} = await import('../src/lib/admin/access-control.ts');

const principal = (overrides = {}) => ({
  id: 'user-1',
  displayName: 'Equipe MetAI',
  roles: ['scientific_operator'],
  isLeo: false,
  ...overrides,
});

test('granular roles allow routine work without granting high-risk approvals', () => {
  assert.equal(decidePermission(principal(), { domain: 'scientific_operations', action: 'draft' }).allowed, true);
  assert.deepEqual(decidePermission(principal(), { domain: 'scientific_operations', action: 'approve' }), {
    allowed: false,
    requiresLeoApproval: false,
    reason: 'permission_not_granted',
  });
});

test('high-risk permissions remain gated to Leo even when a founder role has broad visibility', () => {
  const riskyPermission = { domain: 'settings', action: 'manage' };
  assert.equal(isHighRiskPermission(riskyPermission), true);
  assert.deepEqual(decidePermission(principal({ roles: ['founder'] }), riskyPermission), {
    allowed: false,
    requiresLeoApproval: true,
    reason: 'leo_approval_required',
  });
  assert.deepEqual(decidePermission(principal({ roles: ['founder'], isLeo: true }), riskyPermission), {
    allowed: true,
    requiresLeoApproval: true,
    reason: 'leo_confirmed',
  });
});

test('auditor role is read-only across administrative domains', () => {
  const permissions = getRolePermissions('auditor');
  assert.deepEqual(permissions.map((permission) => permission.domain).sort(), [...ADMIN_DOMAINS].sort());
  assert.equal(permissions.every((permission) => permission.action === 'view'), true);
  assert.equal(decidePermission(principal({ roles: ['auditor'] }), { domain: 'finance', action: 'export' }).allowed, false);
});

test('sync contracts stay disconnected until approval, idempotency and RLS are explicit', () => {
  const base = {
    source: 'supabase',
    direction: 'write',
    state: 'approved',
    idempotencyKey: 'ticket-id:event-id',
    writesCustomerData: true,
    requiresRls: true,
  };

  assert.deepEqual(assertSyncContractReady({ ...base, state: 'draft' }), { ready: false, reason: 'contract_not_approved' });
  assert.deepEqual(assertSyncContractReady({ ...base, idempotencyKey: ' ' }), { ready: false, reason: 'idempotency_key_required' });
  assert.deepEqual(assertSyncContractReady({ ...base, requiresRls: false }), { ready: false, reason: 'rls_required_for_customer_data' });
  assert.deepEqual(assertSyncContractReady({ ...base, state: 'connected' }), { ready: false, reason: 'already_connected' });
  assert.deepEqual(assertSyncContractReady(base), { ready: true, reason: 'ready_for_manual_integration_review' });
});
