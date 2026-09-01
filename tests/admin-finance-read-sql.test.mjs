import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/manual/008_admin_finance_read_access.sql', import.meta.url), 'utf8');
const verification = await readFile(new URL('../supabase/manual/009_admin_finance_read_verify.sql', import.meta.url), 'utf8');

test('finance function requires verified active membership and fixed roles', () => {
  assert.match(sql, /registration_state = 'verified'/);
  assert.match(sql, /m\.state = 'active'/);
  assert.match(sql, /'founder', 'finance_operator', 'auditor'/);
  assert.match(sql, /SECURITY DEFINER/);
  assert.match(sql, /SET search_path = ''/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.can_view_finance\(\) FROM PUBLIC, anon/);
});

test('finance policy composes owner, legacy, scientific and finance reads without writes', () => {
  assert.match(sql, /ON public\.tickets FOR SELECT TO authenticated/);
  assert.match(sql, /client_id = \(SELECT auth\.uid\(\)\)/);
  assert.match(sql, /public\.is_staff_or_admin\(\)/);
  assert.match(sql, /public\.can_view_scientific_operations\(\)/);
  assert.match(sql, /public\.can_view_finance\(\)/);
  assert.doesNotMatch(sql, /FOR (INSERT|UPDATE|DELETE|ALL) TO authenticated/i);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE|TRUNCATE|ALL)/i);
});

test('finance verification performs metadata reads only', () => {
  assert.match(verification, /pg_proc/);
  assert.match(verification, /pg_policies/);
  assert.match(verification, /role_table_grants/);
  assert.doesNotMatch(verification, /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i);
});
