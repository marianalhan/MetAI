-- Read-only verification for 006_admin_governance_read_access.sql.

SELECT
  schemaname,
  tablename,
  policyname,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('admin_identities', 'admin_memberships', 'admin_role_assignments')
ORDER BY tablename, policyname;

SELECT
  grantee,
  table_name,
  privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND grantee IN ('anon', 'authenticated')
  AND table_name IN (
    'admin_identities',
    'admin_memberships',
    'admin_role_assignments',
    'admin_audit_events'
  )
ORDER BY grantee, table_name, privilege_type;
