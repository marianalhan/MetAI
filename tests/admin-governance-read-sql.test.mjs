import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/manual/006_admin_governance_read_access.sql', import.meta.url), 'utf8');
const verification = await readFile(new URL('../supabase/manual/007_admin_governance_read_verify.sql', import.meta.url), 'utf8');

test('governance policy extends only authenticated SELECT to auditors', () => {
  for (const table of ['admin_identities', 'admin_memberships', 'admin_role_assignments']) {
    assert.match(sql, new RegExp(`ON public\\.${table} FOR SELECT TO authenticated`));
  }
  assert.match(sql, /public\.has_admin_role\('auditor'\)/g);
  assert.match(sql, /public\.is_leo_admin\(\)/g);
  assert.doesNotMatch(sql, /FOR (INSERT|UPDATE|DELETE|ALL) TO authenticated/i);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE|TRUNCATE|ALL)/i);
});

test('governance policy does not add self-update or privilege-management functions', () => {
  assert.doesNotMatch(sql, /CREATE OR REPLACE FUNCTION/i);
  assert.doesNotMatch(sql, /membership (grant|revoke)|assigned_by\s*=|registration_state\s*=/i);
  assert.doesNotMatch(sql, /admin_audit_events FOR INSERT/i);
});

test('governance verification performs metadata reads only', () => {
  assert.match(verification, /pg_policies/);
  assert.match(verification, /role_table_grants/);
  assert.doesNotMatch(verification, /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i);
});
