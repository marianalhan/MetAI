-- Manual gate: granular administrative read access to financial ticket fields.
-- Apply after 004 in Preview/staging. This script grants no write access.

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.admin_identities') IS NULL
    OR to_regclass('public.admin_memberships') IS NULL
    OR to_regclass('public.admin_role_assignments') IS NULL
    OR to_regprocedure('public.can_view_scientific_operations()') IS NULL
  THEN
    RAISE EXCEPTION 'admin access and scientific read contracts are required before finance read access';
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.can_view_finance()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
    WHERE i.user_id = auth.uid()
      AND i.registration_state = 'verified'
      AND m.state = 'active'
      AND r.role IN ('founder', 'finance_operator', 'auditor')
  )
$$;

REVOKE ALL ON FUNCTION public.can_view_finance() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_finance() TO authenticated;

DROP POLICY IF EXISTS "Clients and staff read tickets" ON public.tickets;
CREATE POLICY "Clients and staff read tickets"
ON public.tickets FOR SELECT TO authenticated
USING (
  client_id = (SELECT auth.uid())
  OR (SELECT public.is_staff_or_admin())
  OR (SELECT public.can_view_scientific_operations())
  OR (SELECT public.can_view_finance())
);

COMMIT;
