-- Manual gate: allow auditors to inspect administrative identities and access state.
-- Leo already has this read access through is_leo_admin(). No write policy is added.

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.admin_identities') IS NULL
    OR to_regclass('public.admin_memberships') IS NULL
    OR to_regclass('public.admin_role_assignments') IS NULL
  THEN
    RAISE EXCEPTION 'admin access schema is required before governance read access';
  END IF;
END
$$;

DROP POLICY IF EXISTS "admin identities self read" ON public.admin_identities;
CREATE POLICY "admin identities governance read"
ON public.admin_identities FOR SELECT TO authenticated
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_leo_admin())
    OR (SELECT public.has_admin_role('auditor'))
  )
);

DROP POLICY IF EXISTS "admin memberships self read" ON public.admin_memberships;
CREATE POLICY "admin memberships governance read"
ON public.admin_memberships FOR SELECT TO authenticated
USING (
  (SELECT auth.uid()) IS NOT NULL
  AND (
    user_id = (SELECT auth.uid())
    OR (SELECT public.is_leo_admin())
    OR (SELECT public.has_admin_role('auditor'))
  )
);

DROP POLICY IF EXISTS "admin roles self read" ON public.admin_role_assignments;
CREATE POLICY "admin roles governance read"
ON public.admin_role_assignments FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.admin_memberships m
    WHERE m.membership_id = admin_role_assignments.membership_id
      AND (
        m.user_id = (SELECT auth.uid())
        OR (SELECT public.is_leo_admin())
        OR (SELECT public.has_admin_role('auditor'))
      )
  )
);

COMMIT;
