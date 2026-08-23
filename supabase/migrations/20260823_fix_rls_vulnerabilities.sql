-- ==============================================================================
-- MetAI Scientific - Migration: Fix RLS Vulnerabilities
-- ==============================================================================

-- 1. Fix "Staff update tickets": Remove the "OR true" vulnerability.
DROP POLICY IF EXISTS "Staff update tickets" ON public.tickets;
CREATE POLICY "Staff update tickets" ON public.tickets FOR UPDATE 
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE profiles.id = auth.uid() AND profiles.role IN ('staff', 'admin')
    )
  );

-- 2. Fix "Public insert tickets on checkout": Ensure only authenticated clients can insert.
DROP POLICY IF EXISTS "Public insert tickets on checkout" ON public.tickets;
CREATE POLICY "Clients insert tickets on checkout" ON public.tickets FOR INSERT 
  WITH CHECK (auth.uid() = client_id);

-- 3. Fix "Read deliverables": Ensure only staff or the ticket owner can read deliverables.
DROP POLICY IF EXISTS "Read deliverables" ON public.deliverables;
CREATE POLICY "Read deliverables" ON public.deliverables FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = deliverables.ticket_id
      AND (
        t.client_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid() AND p.role IN ('staff', 'admin')
        )
      )
    )
  );

-- 4. Fix "Insert comments": Ensure only authenticated staff or ticket owner can insert comments.
DROP POLICY IF EXISTS "Insert comments" ON public.ticket_comments;
CREATE POLICY "Insert comments" ON public.ticket_comments FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_comments.ticket_id
      AND (
        t.client_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM public.profiles p
          WHERE p.id = auth.uid() AND p.role IN ('staff', 'admin')
        )
      )
    )
  );

-- 5. Fix "agent_execution_logs": Remove the auth.uid() IS NULL vulnerability.
DROP POLICY IF EXISTS "Staff can insert agent logs" ON public.agent_execution_logs;
CREATE POLICY "Staff can insert agent logs" ON public.agent_execution_logs FOR INSERT 
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role IN ('staff', 'admin')
    )
  );
