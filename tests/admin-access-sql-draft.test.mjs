import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/drafts/admin_access_contract.sql', import.meta.url), 'utf8');
const providerSource = await readFile(new URL('../src/lib/admin/supabase-auth-provider.ts', import.meta.url), 'utf8');

test('admin access SQL remains outside the executable migration directory', async () => {
  await assert.rejects(
    readFile(new URL('../supabase/migrations/20260822_admin_access_contract_draft.sql', import.meta.url), 'utf8'),
    { code: 'ENOENT' },
  );
  assert.match(sql, /DRAFT ONLY/);
});

test('admin identities cannot self-verify or self-update', () => {
  assert.doesNotMatch(sql, /admin identities self update/i);
  assert.match(sql, /admin identities Leo manage/);
  assert.match(sql, /FOR ALL TO authenticated[\s\S]*USING \(public\.is_leo_admin\(\)\)[\s\S]*WITH CHECK \(public\.is_leo_admin\(\)\)/);
});

test('admin helper functions are scoped to the authenticated caller', () => {
  assert.match(sql, /FUNCTION public\.has_active_admin_membership\(\)/);
  assert.doesNotMatch(sql, /has_active_admin_membership\(target_user_id/);
  assert.match(sql, /WHERE i\.user_id = auth\.uid\(\)/);
  assert.match(sql, /SECURITY DEFINER SET search_path = ''/);
});

test('audit is readable only by Leo or auditors and has no client append policy', () => {
  assert.match(sql, /USING \(public\.is_leo_admin\(\) OR public\.has_admin_role\('auditor'\)\)/);
  assert.doesNotMatch(sql, /admin audit active append/i);
  assert.doesNotMatch(sql, /admin_audit_events FOR INSERT/i);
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
