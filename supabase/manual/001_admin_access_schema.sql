-- MANUAL MIGRATION 001: isolated administrative read schema.
-- Run once in Supabase SQL Editor. This directory is ignored by `supabase db push`.

BEGIN;

DO $preflight$
BEGIN
  IF to_regclass('public.admin_identities') IS NOT NULL
    OR to_regclass('public.admin_memberships') IS NOT NULL
    OR to_regclass('public.admin_role_assignments') IS NOT NULL
    OR to_regclass('public.admin_audit_events') IS NOT NULL THEN
    RAISE EXCEPTION 'admin_access_objects_already_exist: stop and reconcile before applying';
  END IF;
END
$preflight$;

CREATE TABLE IF NOT EXISTS public.admin_identities (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text NOT NULL,
  is_leo boolean NOT NULL DEFAULT false,
  registration_state text NOT NULL DEFAULT 'pending'
    CHECK (registration_state IN ('pending', 'verified', 'rejected')),
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.admin_memberships (
  membership_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.admin_identities(user_id) ON DELETE CASCADE,
  granted_by uuid NOT NULL REFERENCES public.admin_identities(user_id) ON DELETE RESTRICT,
  state text NOT NULL DEFAULT 'invited'
    CHECK (state IN ('invited', 'active', 'suspended', 'revoked')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

CREATE TABLE IF NOT EXISTS public.admin_role_assignments (
  membership_id uuid NOT NULL REFERENCES public.admin_memberships(membership_id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN (
    'founder', 'scientific_operator', 'scientific_reviewer', 'commercial_operator',
    'finance_operator', 'marketing_operator', 'support_operator', 'auditor'
  )),
  assigned_by uuid NOT NULL REFERENCES public.admin_identities(user_id) ON DELETE RESTRICT,
  assigned_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (membership_id, role)
);

CREATE TABLE IF NOT EXISTS public.admin_audit_events (
  event_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN (
    'membership_granted', 'membership_revoked', 'permission_denied',
    'sync_conflict', 'sync_completed'
  )),
  actor_id uuid REFERENCES public.admin_identities(user_id) ON DELETE SET NULL,
  target_id text NOT NULL,
  request_id text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_admin_memberships_user_state
  ON public.admin_memberships(user_id, state);
CREATE INDEX IF NOT EXISTS idx_admin_role_assignments_membership
  ON public.admin_role_assignments(membership_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_events_occurred_at
  ON public.admin_audit_events(occurred_at DESC);

ALTER TABLE public.admin_identities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_events ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.admin_identities FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_memberships FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_role_assignments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_events FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admin_identities FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.admin_memberships FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.admin_role_assignments FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.admin_audit_events FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.admin_identities TO authenticated;
GRANT SELECT ON TABLE public.admin_memberships TO authenticated;
GRANT SELECT ON TABLE public.admin_role_assignments TO authenticated;
GRANT SELECT ON TABLE public.admin_audit_events TO authenticated;

CREATE OR REPLACE FUNCTION public.has_active_admin_membership()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    WHERE i.user_id = auth.uid()
      AND i.registration_state = 'verified'
      AND m.state = 'active'
  )
$$;

CREATE OR REPLACE FUNCTION public.has_admin_role(target_role text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
    WHERE i.user_id = auth.uid()
      AND i.registration_state = 'verified'
      AND m.state = 'active'
      AND r.role = target_role
  )
$$;

CREATE OR REPLACE FUNCTION public.is_leo_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
    WHERE i.user_id = auth.uid()
      AND i.is_leo = true
      AND i.registration_state = 'verified'
      AND m.state = 'active'
      AND r.role = 'founder'
  )
$$;

CREATE POLICY "admin identities self read"
  ON public.admin_identities FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND (user_id = (SELECT auth.uid()) OR (SELECT public.is_leo_admin()))
  );

CREATE POLICY "admin memberships self read"
  ON public.admin_memberships FOR SELECT TO authenticated
  USING (
    (SELECT auth.uid()) IS NOT NULL
    AND (user_id = (SELECT auth.uid()) OR (SELECT public.is_leo_admin()))
  );

CREATE POLICY "admin roles self read"
  ON public.admin_role_assignments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_memberships m
      WHERE m.membership_id = admin_role_assignments.membership_id
        AND (m.user_id = (SELECT auth.uid()) OR (SELECT public.is_leo_admin()))
    )
  );

CREATE POLICY "admin audit authorized read"
  ON public.admin_audit_events FOR SELECT TO authenticated
  USING ((SELECT public.is_leo_admin()) OR (SELECT public.has_admin_role('auditor')));

-- No authenticated INSERT policy exists for audit events in this gate.
-- Append requires a separately reviewed server-side contract.

REVOKE ALL ON FUNCTION public.has_active_admin_membership() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_admin_role(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_leo_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_active_admin_membership() TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_admin_role(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_leo_admin() TO authenticated;

-- Bootstrap is intentionally omitted. A privileged operator must provision Leo's
-- identity, founder membership and role in one reviewed transaction before RLS use.

COMMIT;
