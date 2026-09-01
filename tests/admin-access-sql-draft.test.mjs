import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/manual/001_admin_access_schema.sql', import.meta.url), 'utf8');
const bootstrap = await readFile(new URL('../supabase/manual/002_admin_access_bootstrap.sql', import.meta.url), 'utf8');
const verification = await readFile(new URL('../supabase/manual/003_admin_access_verify.sql', import.meta.url), 'utf8');
const providerSource = await readFile(new URL('../src/lib/admin/supabase-auth-provider.ts', import.meta.url), 'utf8');

test('manual admin access SQL remains outside the executable migration directory', async () => {
  await assert.rejects(
    readFile(new URL('../supabase/migrations/20260822_admin_access_contract_draft.sql', import.meta.url), 'utf8'),
    { code: 'ENOENT' },
  );
  assert.match(sql, /MANUAL MIGRATION 001/);
  assert.match(sql, /BEGIN;/);
  assert.match(sql, /COMMIT;/);
  assert.match(sql, /admin_access_objects_already_exist/);
});

test('admin identities cannot self-verify or self-update', () => {
  assert.doesNotMatch(sql, /admin identities self update/i);
  assert.doesNotMatch(sql, /FOR (INSERT|UPDATE|DELETE|ALL) TO authenticated/i);
});

test('admin helper functions are scoped to the authenticated caller', () => {
  assert.match(sql, /FUNCTION public\.has_active_admin_membership\(\)/);
  assert.doesNotMatch(sql, /has_active_admin_membership\(target_user_id/);
  assert.match(sql, /WHERE i\.user_id = auth\.uid\(\)/);
  assert.match(sql, /SECURITY DEFINER SET search_path = ''/);
  assert.match(sql, /\(SELECT auth\.uid\(\)\) IS NOT NULL/);
});

test('audit is readable only by Leo or auditors and has no client append policy', () => {
  assert.match(sql, /USING \(\(SELECT public\.is_leo_admin\(\)\) OR \(SELECT public\.has_admin_role\('auditor'\)\)\)/);
  assert.doesNotMatch(sql, /admin audit active append/i);
  assert.doesNotMatch(sql, /admin_audit_events FOR INSERT/i);
});

test('authenticated users receive SELECT only and anon receives no table grant', () => {
  assert.match(sql, /REVOKE ALL ON TABLE public\.admin_identities FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /GRANT SELECT ON TABLE public\.admin_identities TO authenticated/);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE|ALL)/);
});

test('all administrative tables force RLS', () => {
  for (const table of ['admin_identities', 'admin_memberships', 'admin_role_assignments', 'admin_audit_events']) {
    assert.match(sql, new RegExp(`ALTER TABLE public\\.${table} FORCE ROW LEVEL SECURITY`));
  }
});

test('Supabase authentication verifies claims and current server-side user state', () => {
  assert.match(providerSource, /client\.auth\.getClaims\(accessToken\)/);
  assert.match(providerSource, /client\.auth\.getUser\(accessToken\)/);
  assert.match(providerSource, /userResult\.data\.user\?\.id !== sub/);
});

test('bootstrap fails with placeholders, requires confirmed users and assigns Leo as founder', () => {
  assert.match(bootstrap, /replace_all_bootstrap_placeholders_before_execution/);
  assert.match(bootstrap, /email_confirmed_at IS NOT NULL/g);
  assert.match(bootstrap, /admin_bootstrap_requires_empty_admin_tables/);
  assert.match(bootstrap, /leo_membership_id, 'founder', leo_id/);
  assert.match(bootstrap, /mariana_roles constant text\[\] := ARRAY\['scientific_operator', 'scientific_reviewer'\]/);
  assert.match(bootstrap, /eduardo_roles constant text\[\] := ARRAY\['scientific_operator', 'scientific_reviewer'\]/);
  assert.doesNotMatch(bootstrap, /REPLACE_MARIANA_ROLE|REPLACE_EDUARDO_ROLE/);
  assert.doesNotMatch(bootstrap, /UPDATE|DELETE/);
});

test('post-apply verification performs reads only', () => {
  assert.match(verification, /pg_tables/);
  assert.match(verification, /rowsecurity/);
  assert.match(verification, /pg_policies/);
  assert.match(verification, /role_table_grants/);
  assert.doesNotMatch(verification, /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE)\b/i);
});
