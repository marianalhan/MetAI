import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/manual/004_admin_scientific_read_access.sql', import.meta.url), 'utf8');
const verification = await readFile(new URL('../supabase/manual/005_admin_scientific_read_verify.sql', import.meta.url), 'utf8');

test('scientific read policy requires verified active granular membership', () => {
  assert.match(sql, /FUNCTION public\.can_view_scientific_operations\(\)/);
  assert.match(sql, /i\.user_id = auth\.uid\(\)/);
  assert.match(sql, /i\.registration_state = 'verified'/);
  assert.match(sql, /m\.state = 'active'/);
  for (const role of ['founder', 'scientific_operator', 'scientific_reviewer', 'support_operator', 'auditor']) {
    assert.match(sql, new RegExp(`'${role}'`));
  }
  assert.doesNotMatch(sql, /finance_operator|commercial_operator|marketing_operator/);
});

test('helper execution and read policies exclude anonymous access', () => {
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.can_view_scientific_operations\(\) FROM PUBLIC, anon/);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.can_view_scientific_operations\(\) TO authenticated/);
  for (const table of ['tickets', 'deliverables', 'ticket_comments', 'ticket_timeline']) {
    assert.match(sql, new RegExp(`ON public\\.${table} FOR SELECT TO authenticated`));
  }
});

test('manual policy gate does not broaden production writes or global ticket helpers', () => {
  assert.doesNotMatch(sql, /FOR (INSERT|UPDATE|DELETE|ALL) TO authenticated/i);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE|TRUNCATE|ALL)/i);
  assert.doesNotMatch(sql, /CREATE OR REPLACE FUNCTION public\.can_access_ticket/i);
  assert.doesNotMatch(sql, /claim_next_ready_ticket|start_stage|review_stage|confirm_delivery/i);
});

test('post-apply verification contains SELECT statements only', () => {
  assert.match(verification, /pg_proc/);
  assert.match(verification, /pg_policies/);
  assert.match(verification, /role_table_grants/);
  assert.doesNotMatch(verification, /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i);
});
