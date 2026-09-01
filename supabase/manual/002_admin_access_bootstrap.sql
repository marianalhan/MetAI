-- MANUAL MIGRATION 002: bootstrap the three approved administrators.
-- Replace all REPLACE_* values, then run once in Supabase SQL Editor.

BEGIN;

DO $bootstrap$
DECLARE
  leo_email constant text := lower('REPLACE_LEO_EMAIL');
  mariana_email constant text := lower('REPLACE_MARIANA_EMAIL');
  eduardo_email constant text := lower('REPLACE_EDUARDO_EMAIL');
  mariana_roles constant text[] := ARRAY['scientific_operator', 'scientific_reviewer'];
  eduardo_roles constant text[] := ARRAY['scientific_operator', 'scientific_reviewer'];
  valid_roles constant text[] := ARRAY[
    'founder', 'scientific_operator', 'scientific_reviewer', 'commercial_operator',
    'finance_operator', 'marketing_operator', 'support_operator', 'auditor'
  ];
  leo_id uuid;
  mariana_id uuid;
  eduardo_id uuid;
  leo_membership_id uuid;
  mariana_membership_id uuid;
  eduardo_membership_id uuid;
BEGIN
  IF leo_email LIKE 'replace_%'
    OR mariana_email LIKE 'replace_%'
    OR eduardo_email LIKE 'replace_%' THEN
    RAISE EXCEPTION 'replace_all_bootstrap_placeholders_before_execution';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM unnest(mariana_roles || eduardo_roles) AS roles(role)
    WHERE NOT (role = ANY(valid_roles))
  ) THEN
    RAISE EXCEPTION 'invalid_admin_role';
  END IF;

  SELECT id INTO leo_id FROM auth.users
  WHERE lower(email) = leo_email AND email_confirmed_at IS NOT NULL;
  SELECT id INTO mariana_id FROM auth.users
  WHERE lower(email) = mariana_email AND email_confirmed_at IS NOT NULL;
  SELECT id INTO eduardo_id FROM auth.users
  WHERE lower(email) = eduardo_email AND email_confirmed_at IS NOT NULL;

  IF leo_id IS NULL OR mariana_id IS NULL OR eduardo_id IS NULL THEN
    RAISE EXCEPTION 'all_three_auth_users_must_exist_with_confirmed_email';
  END IF;
  IF leo_id = mariana_id OR leo_id = eduardo_id OR mariana_id = eduardo_id THEN
    RAISE EXCEPTION 'admin_users_must_be_distinct';
  END IF;
  IF EXISTS (SELECT 1 FROM public.admin_identities) THEN
    RAISE EXCEPTION 'admin_bootstrap_requires_empty_admin_tables';
  END IF;

  INSERT INTO public.admin_identities
    (user_id, email, display_name, is_leo, registration_state, verified_at)
  VALUES
    (leo_id, leo_email, 'Leo', true, 'verified', now()),
    (mariana_id, mariana_email, 'Mariana', false, 'verified', now()),
    (eduardo_id, eduardo_email, 'Eduardo', false, 'verified', now());

  INSERT INTO public.admin_memberships (user_id, granted_by, state)
  VALUES (leo_id, leo_id, 'active') RETURNING membership_id INTO leo_membership_id;
  INSERT INTO public.admin_memberships (user_id, granted_by, state)
  VALUES (mariana_id, leo_id, 'active') RETURNING membership_id INTO mariana_membership_id;
  INSERT INTO public.admin_memberships (user_id, granted_by, state)
  VALUES (eduardo_id, leo_id, 'active') RETURNING membership_id INTO eduardo_membership_id;

  INSERT INTO public.admin_role_assignments (membership_id, role, assigned_by)
  VALUES (leo_membership_id, 'founder', leo_id);
  INSERT INTO public.admin_role_assignments (membership_id, role, assigned_by)
  SELECT mariana_membership_id, role, leo_id FROM unnest(mariana_roles) AS roles(role);
  INSERT INTO public.admin_role_assignments (membership_id, role, assigned_by)
  SELECT eduardo_membership_id, role, leo_id FROM unnest(eduardo_roles) AS roles(role);
END
$bootstrap$;

COMMIT;

SELECT
  i.display_name,
  i.registration_state,
  m.state AS membership_state,
  array_agg(r.role ORDER BY r.role) AS roles
FROM public.admin_identities i
JOIN public.admin_memberships m ON m.user_id = i.user_id
JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
GROUP BY i.display_name, i.registration_state, m.state
ORDER BY i.display_name;
