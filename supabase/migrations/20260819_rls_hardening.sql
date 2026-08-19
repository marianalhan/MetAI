-- ==============================================================================
-- MetAI Scientific - Migration: RLS Hardening
-- Data: 19 de Agosto de 2026
-- ==============================================================================

-- Helper functions centralize role checks and avoid permissive OR true policies.
CREATE OR REPLACE FUNCTION public.current_profile_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.is_staff_or_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_profile_role() IN ('staff', 'admin'), false)
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_profile_role() = 'admin', false)
$$;

CREATE OR REPLACE FUNCTION public.can_access_ticket(ticket_uuid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.tickets t
    WHERE t.id = ticket_uuid
      AND (
        t.client_id = auth.uid()
        OR public.is_staff_or_admin()
      )
  )
$$;

REVOKE ALL ON FUNCTION public.current_profile_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_staff_or_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.can_access_ticket(UUID) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.current_profile_role() TO anon;
GRANT EXECUTE ON FUNCTION public.is_staff_or_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon;
GRANT EXECUTE ON FUNCTION public.can_access_ticket(UUID) TO anon;

GRANT EXECUTE ON FUNCTION public.current_profile_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff_or_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_access_ticket(UUID) TO authenticated;

-- ==============================================================================
-- Profiles
-- ==============================================================================

DROP POLICY IF EXISTS "Users read own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff update profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins update profiles" ON public.profiles;

CREATE POLICY "Users read own profile"
ON public.profiles FOR SELECT
USING (id = auth.uid());

CREATE POLICY "Staff read all profiles"
ON public.profiles FOR SELECT
USING (public.is_staff_or_admin());

CREATE POLICY "Users update own profile"
ON public.profiles FOR UPDATE
USING (id = auth.uid())
WITH CHECK (
  id = auth.uid()
  AND role = public.current_profile_role()
);

CREATE POLICY "Admins update profiles"
ON public.profiles FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ==============================================================================
-- Pipeline stages
-- ==============================================================================

DROP POLICY IF EXISTS "Public read stages" ON public.pipeline_stages;
DROP POLICY IF EXISTS "Anyone can read pipeline stages" ON public.pipeline_stages;
DROP POLICY IF EXISTS "Staff manage pipeline stages" ON public.pipeline_stages;

CREATE POLICY "Anyone can read pipeline stages"
ON public.pipeline_stages FOR SELECT
USING (true);

CREATE POLICY "Staff manage pipeline stages"
ON public.pipeline_stages FOR ALL
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- ==============================================================================
-- Tickets
-- ==============================================================================

DROP POLICY IF EXISTS "Clients read own tickets" ON public.tickets;
DROP POLICY IF EXISTS "Public insert tickets on checkout" ON public.tickets;
DROP POLICY IF EXISTS "Staff update tickets" ON public.tickets;
DROP POLICY IF EXISTS "Clients and staff read tickets" ON public.tickets;
DROP POLICY IF EXISTS "Authenticated clients create own pending tickets" ON public.tickets;
DROP POLICY IF EXISTS "Anonymous checkout creates pending tickets" ON public.tickets;
DROP POLICY IF EXISTS "Staff create tickets" ON public.tickets;
DROP POLICY IF EXISTS "Staff manage tickets" ON public.tickets;

CREATE POLICY "Clients and staff read tickets"
ON public.tickets FOR SELECT
USING (
  client_id = auth.uid()
  OR public.is_staff_or_admin()
);

CREATE POLICY "Authenticated clients create own pending tickets"
ON public.tickets FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND client_id = auth.uid()
  AND payment_status = 'pending'
);

CREATE POLICY "Anonymous checkout creates pending tickets"
ON public.tickets FOR INSERT
WITH CHECK (
  auth.uid() IS NULL
  AND client_id IS NULL
  AND payment_status = 'pending'
);

CREATE POLICY "Staff create tickets"
ON public.tickets FOR INSERT
WITH CHECK (public.is_staff_or_admin());

CREATE POLICY "Staff manage tickets"
ON public.tickets FOR UPDATE
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- ==============================================================================
-- Deliverables
-- ==============================================================================

DROP POLICY IF EXISTS "Read deliverables" ON public.deliverables;
DROP POLICY IF EXISTS "Staff insert deliverables" ON public.deliverables;
DROP POLICY IF EXISTS "Users read accessible deliverables" ON public.deliverables;
DROP POLICY IF EXISTS "Staff manage deliverables" ON public.deliverables;

CREATE POLICY "Users read accessible deliverables"
ON public.deliverables FOR SELECT
USING (public.can_access_ticket(ticket_id));

CREATE POLICY "Staff manage deliverables"
ON public.deliverables FOR ALL
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- ==============================================================================
-- Ticket comments
-- ==============================================================================

DROP POLICY IF EXISTS "Read comments" ON public.ticket_comments;
DROP POLICY IF EXISTS "Insert comments" ON public.ticket_comments;
DROP POLICY IF EXISTS "Users read accessible comments" ON public.ticket_comments;
DROP POLICY IF EXISTS "Users create ticket comments" ON public.ticket_comments;
DROP POLICY IF EXISTS "Staff manage ticket comments" ON public.ticket_comments;

CREATE POLICY "Users read accessible comments"
ON public.ticket_comments FOR SELECT
USING (
  public.can_access_ticket(ticket_id)
  AND (
    is_internal_only = false
    OR public.is_staff_or_admin()
  )
);

CREATE POLICY "Users create ticket comments"
ON public.ticket_comments FOR INSERT
WITH CHECK (
  public.can_access_ticket(ticket_id)
  AND (
    (
      public.is_staff_or_admin()
      AND author_role IN ('staff', 'admin')
    )
    OR (
      public.is_staff_or_admin() = false
      AND author_role = 'client'
      AND is_internal_only = false
    )
  )
);

CREATE POLICY "Staff manage ticket comments"
ON public.ticket_comments FOR UPDATE
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- ==============================================================================
-- Ticket timeline
-- ==============================================================================

DROP POLICY IF EXISTS "Read timeline" ON public.ticket_timeline;
DROP POLICY IF EXISTS "Insert timeline" ON public.ticket_timeline;
DROP POLICY IF EXISTS "Users read accessible timeline" ON public.ticket_timeline;
DROP POLICY IF EXISTS "Staff manage ticket timeline" ON public.ticket_timeline;

CREATE POLICY "Users read accessible timeline"
ON public.ticket_timeline FOR SELECT
USING (public.can_access_ticket(ticket_id));

CREATE POLICY "Staff manage ticket timeline"
ON public.ticket_timeline FOR ALL
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- ==============================================================================
-- Agent execution logs
-- ==============================================================================

DROP POLICY IF EXISTS "Users can view logs of accessible tickets" ON public.agent_execution_logs;
DROP POLICY IF EXISTS "Staff can insert agent logs" ON public.agent_execution_logs;
DROP POLICY IF EXISTS "Users read accessible agent logs" ON public.agent_execution_logs;
DROP POLICY IF EXISTS "Staff manage agent logs" ON public.agent_execution_logs;

CREATE POLICY "Users read accessible agent logs"
ON public.agent_execution_logs FOR SELECT
USING (public.can_access_ticket(ticket_id));

CREATE POLICY "Staff manage agent logs"
ON public.agent_execution_logs FOR ALL
USING (public.is_staff_or_admin())
WITH CHECK (public.is_staff_or_admin());

-- Server-side webhooks and trusted workers should use the Supabase service role,
-- which bypasses RLS, instead of relying on anonymous writes.
