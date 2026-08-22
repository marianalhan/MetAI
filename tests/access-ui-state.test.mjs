import assert from 'node:assert/strict';
import { test } from 'node:test';
const { deriveAccessUiModel } = await import('../src/lib/admin/access-ui-state.ts');
test('access UI distinguishes verification, Leo grant, active and revoked states', () => {
  assert.equal(deriveAccessUiModel({ displayName: 'Mariana', identityVerified: false, membershipState: 'none', roles: [] }).nextAction, 'verify_identity');
  assert.equal(deriveAccessUiModel({ displayName: 'Mariana', identityVerified: true, membershipState: 'none', roles: [] }).nextAction, 'request_leo_grant');
  assert.equal(deriveAccessUiModel({ displayName: 'Mariana', identityVerified: true, membershipState: 'active', roles: ['scientific_operator'] }).canOpenAdmin, true);
  assert.equal(deriveAccessUiModel({ displayName: 'Mariana', identityVerified: true, membershipState: 'revoked', roles: ['founder'] }).canOpenAdmin, false);
});
