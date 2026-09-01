-- Manual gate: granular administrative read access to scientific operations.
-- Apply only after review in Preview/staging. This script grants no write access.

BEGIN;

DO $$
BEGIN
  IF to_regclass('public.admin_identities') IS NULL
    OR to_regclass('public.admin_memberships') IS NULL
    OR to_regclass('public.admin_role_assignments') IS NULL
  THEN
    RAISE EXCEPTION 'admin access schema is required before scientific read access';
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.can_view_scientific_operations()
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
      AND r.role IN (
        'founder',
        'scientific_operator',
        'scientific_reviewer',
        'support_operator',
        'auditor'
      )
  )
$$;

REVOKE ALL ON FUNCTION public.can_view_scientific_operations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_scientific_operations() TO authenticated;

DROP POLICY IF EXISTS "Clients and staff read tickets" ON public.tickets;
CREATE POLICY "Clients and staff read tickets"
ON public.tickets FOR SELECT TO authenticated
USING (
  client_id = (SELECT auth.uid())
  OR (SELECT public.is_staff_or_admin())
  OR (SELECT public.can_view_scientific_operations())
);

DROP POLICY IF EXISTS "Users read accessible deliverables" ON public.deliverables;
CREATE POLICY "Users read accessible deliverables"
ON public.deliverables FOR SELECT TO authenticated
USING (
  public.can_access_ticket(ticket_id)
  OR (SELECT public.can_view_scientific_operations())
);

DROP POLICY IF EXISTS "Users read accessible comments" ON public.ticket_comments;
CREATE POLICY "Users read accessible comments"
ON public.ticket_comments FOR SELECT TO authenticated
USING (
  (
    public.can_access_ticket(ticket_id)
    AND (
      is_internal_only = false
      OR (SELECT public.is_staff_or_admin())
    )
  )
  OR (SELECT public.can_view_scientific_operations())
);

DROP POLICY IF EXISTS "Users read accessible timeline" ON public.ticket_timeline;
CREATE POLICY "Users read accessible timeline"
ON public.ticket_timeline FOR SELECT TO authenticated
USING (
  public.can_access_ticket(ticket_id)
  OR (SELECT public.can_view_scientific_operations())
);

COMMIT;
