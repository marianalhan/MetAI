-- READ-ONLY VERIFICATION: run after 001 and 002.

SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN (
    'admin_identities', 'admin_memberships',
    'admin_role_assignments', 'admin_audit_events'
  )
ORDER BY tablename;

SELECT tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename LIKE 'admin_%'
ORDER BY tablename, policyname;

SELECT grantee, table_name, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name LIKE 'admin_%'
  AND grantee IN ('anon', 'authenticated')
ORDER BY grantee, table_name, privilege_type;

SELECT
  i.display_name,
  i.is_leo,
  i.registration_state,
  m.state AS membership_state,
  array_agg(r.role ORDER BY r.role) AS roles
FROM public.admin_identities i
JOIN public.admin_memberships m ON m.user_id = i.user_id
JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
GROUP BY i.display_name, i.is_leo, i.registration_state, m.state
ORDER BY i.display_name;
