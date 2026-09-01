import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const sql = await readFile(new URL('../supabase/manual/010_admin_leads_read_contract.sql', import.meta.url), 'utf8');
const verify = await readFile(new URL('../supabase/manual/011_admin_leads_read_verify.sql', import.meta.url), 'utf8');

test('lead contract requires contact and consistent explicit WhatsApp consent', () => {
  assert.match(sql, /contact_email IS NOT NULL OR contact_phone IS NOT NULL/);
  assert.match(sql, /whatsapp_consent_state <> 'granted'/);
  assert.match(sql, /contact_phone IS NOT NULL AND whatsapp_consented_at IS NOT NULL/);
});

test('lead contract grants authenticated SELECT only and no mutation policy', () => {
  assert.match(sql, /FOR SELECT TO authenticated/);
  assert.match(sql, /GRANT SELECT ON public\.admin_leads TO authenticated/);
  assert.doesNotMatch(sql, /FOR (INSERT|UPDATE|DELETE|ALL) TO authenticated/i);
  assert.doesNotMatch(sql, /GRANT (INSERT|UPDATE|DELETE|TRUNCATE|ALL) ON public\.admin_leads/i);
  assert.match(sql, /FORCE ROW LEVEL SECURITY/);
});

test('lead access uses fixed roles and verification script only reads metadata', () => {
  assert.match(sql, /'founder', 'commercial_operator', 'marketing_operator', 'support_operator', 'auditor'/);
  assert.match(sql, /registration_state = 'verified'/);
  assert.match(sql, /m\.state = 'active'/);
  assert.match(verify, /information_schema\.columns/);
  assert.match(verify, /pg_policies/);
  assert.doesNotMatch(verify, /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|GRANT|REVOKE)\b/i);
});
