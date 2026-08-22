-- DRAFT ONLY: administrative access contract.
-- Do not apply until Leo reviews the schema, bootstrap strategy and RLS policies.
-- Supabase Auth is the identity provider; these tables are separate from legacy profiles.role.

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
  membership_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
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
  event_id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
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

CREATE OR REPLACE FUNCTION public.has_active_admin_membership(target_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    WHERE i.user_id = target_user_id
      AND i.registration_state = 'verified'
      AND m.state = 'active'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_leo_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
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
  ON public.admin_identities FOR SELECT
  USING (user_id = auth.uid() OR public.is_leo_admin());

CREATE POLICY "admin identities self update"
  ON public.admin_identities FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid() AND is_leo = false);

CREATE POLICY "admin memberships self read"
  ON public.admin_memberships FOR SELECT
  USING (user_id = auth.uid() OR public.is_leo_admin());

CREATE POLICY "admin memberships Leo manage"
  ON public.admin_memberships FOR ALL
  USING (public.is_leo_admin())
  WITH CHECK (public.is_leo_admin());

CREATE POLICY "admin roles self read"
  ON public.admin_role_assignments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.admin_memberships m
      WHERE m.membership_id = admin_role_assignments.membership_id
        AND (m.user_id = auth.uid() OR public.is_leo_admin())
    )
  );

CREATE POLICY "admin roles Leo manage"
  ON public.admin_role_assignments FOR ALL
  USING (public.is_leo_admin())
  WITH CHECK (public.is_leo_admin());

CREATE POLICY "admin audit active read"
  ON public.admin_audit_events FOR SELECT
  USING (public.has_active_admin_membership() OR public.is_leo_admin());

CREATE POLICY "admin audit active append"
  ON public.admin_audit_events FOR INSERT
  WITH CHECK (public.has_active_admin_membership() AND actor_id = auth.uid());

REVOKE ALL ON FUNCTION public.has_active_admin_membership(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_leo_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_active_admin_membership(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_leo_admin() TO authenticated;

-- Bootstrap is intentionally omitted. Leo's first identity and founder membership
-- must be provisioned through an approved operator-only procedure, never by a public
-- client request or an unreviewed seed.
