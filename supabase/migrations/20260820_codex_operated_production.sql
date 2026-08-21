-- ADR-001: site transacional + produção científica operada pelo Codex.
-- Aplicar primeiro em staging. Esta migration preserva todas as tabelas legadas.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- O pedido nasce antes do pagamento; SLA e pagamento deixam de ser presumidos.
ALTER TABLE public.tickets ALTER COLUMN paid_at DROP NOT NULL;
ALTER TABLE public.tickets ALTER COLUMN sla_deadline DROP NOT NULL;
ALTER TABLE public.tickets ALTER COLUMN payment_method DROP NOT NULL;

DO $$
DECLARE constraint_name text;
BEGIN
  FOR constraint_name IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.tickets'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%payment_status%'
  LOOP
    EXECUTE format('ALTER TABLE public.tickets DROP CONSTRAINT %I', constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.tickets
  ADD CONSTRAINT tickets_payment_status_check
  CHECK (payment_status IN (
    'pending', 'paid', 'overdue', 'failed', 'refunded', 'disputed', 'chargeback'
  ));

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS work_status text NOT NULL DEFAULT 'awaiting_payment',
  ADD COLUMN IF NOT EXISTS current_stage_key text,
  ADD COLUMN IF NOT EXISTS approved_stage_key text,
  ADD COLUMN IF NOT EXISTS asaas_customer_id text,
  ADD COLUMN IF NOT EXISTS asaas_checkout_id text,
  ADD COLUMN IF NOT EXISTS asaas_payment_id text,
  ADD COLUMN IF NOT EXISTS asaas_checkout_url text,
  ADD COLUMN IF NOT EXISTS assigned_at timestamptz,
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
  ADD COLUMN IF NOT EXISTS blocked_at timestamptz,
  ADD COLUMN IF NOT EXISTS blocked_reason text,
  ADD COLUMN IF NOT EXISTS released_at timestamptz,
  ADD COLUMN IF NOT EXISTS release_reason text;

ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_work_status_check;
ALTER TABLE public.tickets ADD CONSTRAINT tickets_work_status_check CHECK (
  work_status IN (
    'awaiting_payment', 'ready_for_assignment', 'in_progress', 'awaiting_review',
    'ready_for_delivery', 'delivered', 'blocked', 'cancelled'
  )
);

ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_current_stage_key_check;
ALTER TABLE public.tickets ADD CONSTRAINT tickets_current_stage_key_check CHECK (
  current_stage_key IS NULL OR current_stage_key IN (
    'pico_search', 'harvest_dedup', 'screening', 'extraction_rob', 'statistical', 'manuscript'
  )
);
ALTER TABLE public.tickets DROP CONSTRAINT IF EXISTS tickets_approved_stage_key_check;
ALTER TABLE public.tickets ADD CONSTRAINT tickets_approved_stage_key_check CHECK (
  approved_stage_key IS NULL OR approved_stage_key IN (
    'pico_search', 'harvest_dedup', 'screening', 'extraction_rob', 'statistical', 'manuscript'
  )
);

UPDATE public.tickets
SET work_status = CASE
  WHEN payment_status = 'paid' AND assigned_staff_id IS NOT NULL THEN 'in_progress'
  WHEN payment_status = 'paid' THEN 'ready_for_assignment'
  WHEN payment_status IN ('refunded', 'disputed', 'chargeback') THEN 'blocked'
  ELSE 'awaiting_payment'
END
WHERE work_status = 'awaiting_payment';

CREATE INDEX IF NOT EXISTS idx_tickets_ready_queue
  ON public.tickets (priority, paid_at, created_at)
  WHERE work_status = 'ready_for_assignment' AND payment_status = 'paid' AND assigned_staff_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_tickets_assigned_staff ON public.tickets (assigned_staff_id, work_status);
CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_asaas_checkout ON public.tickets (asaas_checkout_id)
  WHERE asaas_checkout_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_tickets_asaas_payment ON public.tickets (asaas_payment_id)
  WHERE asaas_payment_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.production_runs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  assigned_staff_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'released', 'cancelled', 'blocked')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  released_at timestamptz,
  release_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_production_run
  ON public.production_runs(ticket_id)
  WHERE status = 'in_progress';

CREATE TABLE IF NOT EXISTS public.stage_runs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  production_run_id uuid NOT NULL REFERENCES public.production_runs(id) ON DELETE CASCADE,
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  stage_key text NOT NULL CHECK (stage_key IN ('pico_search', 'harvest_dedup', 'screening', 'extraction_rob', 'statistical', 'manuscript')),
  attempt integer NOT NULL DEFAULT 1 CHECK (attempt > 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'draft', 'changes_requested', 'approved', 'failed')),
  input_snapshot jsonb NOT NULL DEFAULT '{}'::jsonb,
  output_json jsonb,
  summary text,
  validation_errors jsonb,
  started_at timestamptz,
  drafted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  review_note text,
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (production_run_id, stage_key, attempt)
);

CREATE INDEX IF NOT EXISTS idx_stage_runs_ticket ON public.stage_runs(ticket_id, created_at);
CREATE INDEX IF NOT EXISTS idx_stage_runs_active ON public.stage_runs(production_run_id, stage_key, status);

CREATE TABLE IF NOT EXISTS public.production_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  production_run_id uuid REFERENCES public.production_runs(id) ON DELETE SET NULL,
  stage_run_id uuid REFERENCES public.stage_runs(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  actor_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_kind text NOT NULL DEFAULT 'user' CHECK (actor_kind IN ('user', 'system', 'asaas', 'mcp')),
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_production_events_ticket ON public.production_events(ticket_id, created_at);

CREATE TABLE IF NOT EXISTS public.ticket_attachments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  original_name text NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  sha256 text,
  uploaded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.payment_webhook_events (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  provider text NOT NULL DEFAULT 'asaas' CHECK (provider = 'asaas'),
  provider_event_id text NOT NULL,
  event_type text NOT NULL,
  external_reference text,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  error_message text,
  UNIQUE (provider, provider_event_id)
);

CREATE INDEX IF NOT EXISTS idx_payment_webhook_pending
  ON public.payment_webhook_events(status, received_at)
  WHERE status IN ('received', 'failed');

ALTER TABLE public.deliverables
  ADD COLUMN IF NOT EXISTS storage_path text,
  ADD COLUMN IF NOT EXISTS mime_type text,
  ADD COLUMN IF NOT EXISTS size_bytes bigint,
  ADD COLUMN IF NOT EXISTS sha256 text,
  ADD COLUMN IF NOT EXISTS stage_key text,
  ADD COLUMN IF NOT EXISTS publication_status text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS upload_finalized_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

ALTER TABLE public.deliverables DROP CONSTRAINT IF EXISTS deliverables_stage_key_check;
ALTER TABLE public.deliverables ADD CONSTRAINT deliverables_stage_key_check CHECK (
  stage_key IS NULL OR stage_key IN ('pico_search', 'harvest_dedup', 'screening', 'extraction_rob', 'statistical', 'manuscript')
);
ALTER TABLE public.deliverables DROP CONSTRAINT IF EXISTS deliverables_publication_status_check;
ALTER TABLE public.deliverables ADD CONSTRAINT deliverables_publication_status_check CHECK (
  publication_status IN ('upload_pending', 'private', 'approved', 'published', 'rejected')
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_deliverables_storage_path
  ON public.deliverables(storage_path) WHERE storage_path IS NOT NULL;

-- Entrega e envio de e-mail são desacoplados. A outbox é válida mesmo enquanto
-- o Resend está no backlog, e evita que uma segunda confirmação duplique envio.
CREATE TABLE IF NOT EXISTS public.email_delivery_outbox (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  ticket_id uuid NOT NULL UNIQUE REFERENCES public.tickets(id) ON DELETE CASCADE,
  recipient text NOT NULL,
  template_key text NOT NULL DEFAULT 'ticket_delivered',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sending', 'sent', 'failed', 'disabled')),
  attempt_count integer NOT NULL DEFAULT 0,
  provider_message_id text,
  last_error text,
  next_attempt_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Reserva atômica e persistente: só pedidos pagos, livres e disponíveis.
CREATE OR REPLACE FUNCTION public.claim_next_ready_ticket()
RETURNS SETOF public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  claimed public.tickets%ROWTYPE;
  run_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff_or_admin() THEN
    RAISE EXCEPTION 'staff authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO claimed
  FROM public.tickets
  WHERE payment_status = 'paid'
    AND work_status = 'ready_for_assignment'
    AND assigned_staff_id IS NULL
  ORDER BY
    CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END,
    paid_at ASC NULLS LAST,
    created_at ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 1;

  IF NOT FOUND THEN RETURN; END IF;

  UPDATE public.tickets
  SET assigned_staff_id = auth.uid(),
      assigned_staff_name = (SELECT name FROM public.profiles WHERE id = auth.uid()),
      assigned_at = now(),
      work_status = 'in_progress',
      current_stage_key = COALESCE(current_stage_key, 'pico_search'),
      updated_at = now()
  WHERE id = claimed.id
  RETURNING * INTO claimed;

  INSERT INTO public.production_runs(ticket_id, assigned_staff_id)
  VALUES (claimed.id, auth.uid())
  RETURNING id INTO run_id;

  INSERT INTO public.production_events(ticket_id, production_run_id, event_type, actor_id, actor_kind)
  VALUES (claimed.id, run_id, 'ticket.claimed', auth.uid(), 'mcp');

  RETURN NEXT claimed;
END;
$$;

CREATE OR REPLACE FUNCTION public.start_production_stage(ticket_uuid uuid, requested_stage text)
RETURNS public.stage_runs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  ordered_stages text[] := ARRAY['pico_search','harvest_dedup','screening','extraction_rob','statistical','manuscript'];
  stage_position integer;
  active_run public.production_runs%ROWTYPE;
  result public.stage_runs%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff_or_admin() THEN RAISE EXCEPTION 'staff authentication required' USING ERRCODE = '42501'; END IF;
  stage_position := array_position(ordered_stages, requested_stage);
  IF stage_position IS NULL THEN RAISE EXCEPTION 'invalid stage'; END IF;

  SELECT * INTO active_run FROM public.production_runs
  WHERE ticket_id = ticket_uuid AND assigned_staff_id = auth.uid() AND status = 'in_progress'
  FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'active assignment not found' USING ERRCODE = '42501'; END IF;

  IF stage_position > 1 AND NOT EXISTS (
    SELECT 1 FROM public.stage_runs
    WHERE production_run_id = active_run.id AND stage_key = ordered_stages[stage_position - 1] AND status = 'approved'
  ) THEN RAISE EXCEPTION 'previous stage must be approved'; END IF;

  IF EXISTS (
    SELECT 1 FROM public.stage_runs WHERE production_run_id = active_run.id
      AND status IN ('in_progress','draft','changes_requested') AND stage_key <> requested_stage
  ) THEN RAISE EXCEPTION 'another stage is awaiting completion or review'; END IF;

  INSERT INTO public.stage_runs(production_run_id, ticket_id, stage_key, attempt, status, started_at, created_by)
  VALUES (
    active_run.id, ticket_uuid, requested_stage,
    COALESCE((SELECT max(attempt) + 1 FROM public.stage_runs WHERE production_run_id = active_run.id AND stage_key = requested_stage), 1),
    'in_progress', now(), auth.uid()
  ) RETURNING * INTO result;

  UPDATE public.tickets SET current_stage_key = requested_stage, work_status = 'in_progress', updated_at = now() WHERE id = ticket_uuid;
  INSERT INTO public.production_events(ticket_id, production_run_id, stage_run_id, event_type, actor_id, actor_kind)
  VALUES(ticket_uuid, active_run.id, result.id, 'stage.started', auth.uid(), 'mcp');
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.review_production_stage(stage_run_uuid uuid, decision text, note text DEFAULT NULL)
RETURNS public.stage_runs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE result public.stage_runs%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff_or_admin() THEN RAISE EXCEPTION 'staff authentication required' USING ERRCODE = '42501'; END IF;
  IF decision NOT IN ('approved', 'changes_requested') THEN RAISE EXCEPTION 'invalid review decision'; END IF;

  UPDATE public.stage_runs sr SET status = decision, reviewed_at = now(), reviewed_by = auth.uid(), review_note = note, updated_at = now()
  FROM public.production_runs pr
  WHERE sr.id = stage_run_uuid AND sr.production_run_id = pr.id
    AND pr.assigned_staff_id = auth.uid() AND sr.status = 'draft'
  RETURNING sr.* INTO result;
  IF NOT FOUND THEN RAISE EXCEPTION 'reviewable stage not found' USING ERRCODE = '42501'; END IF;

  UPDATE public.tickets SET work_status = CASE
    WHEN decision = 'approved' AND result.stage_key = 'manuscript' THEN 'ready_for_delivery'
    WHEN decision = 'approved' THEN 'in_progress'
    ELSE 'awaiting_review'
  END,
  approved_stage_key = CASE WHEN decision = 'approved' THEN result.stage_key ELSE approved_stage_key END,
  updated_at = now() WHERE id = result.ticket_id;

  INSERT INTO public.production_events(ticket_id, production_run_id, stage_run_id, event_type, actor_id, actor_kind, data)
  VALUES(result.ticket_id, result.production_run_id, result.id, 'stage.reviewed', auth.uid(), 'mcp', jsonb_build_object('decision', decision, 'note', note));
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_assigned_ticket(ticket_uuid uuid, reason text)
RETURNS public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE result public.tickets%ROWTYPE; run_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_staff_or_admin() THEN RAISE EXCEPTION 'staff authentication required' USING ERRCODE = '42501'; END IF;
  IF length(trim(COALESCE(reason, ''))) < 8 THEN RAISE EXCEPTION 'release reason is required'; END IF;

  UPDATE public.production_runs SET status = 'released', released_at = now(), release_reason = reason, updated_at = now()
  WHERE ticket_id = ticket_uuid AND assigned_staff_id = auth.uid() AND status = 'in_progress'
  RETURNING id INTO run_id;
  IF run_id IS NULL THEN RAISE EXCEPTION 'active assignment not found' USING ERRCODE = '42501'; END IF;

  UPDATE public.tickets SET assigned_staff_id = NULL, assigned_staff_name = NULL, assigned_at = NULL,
    released_at = now(), release_reason = reason, work_status = 'ready_for_assignment', current_stage_key = NULL, updated_at = now()
  WHERE id = ticket_uuid RETURNING * INTO result;
  INSERT INTO public.production_events(ticket_id, production_run_id, event_type, actor_id, actor_kind, data)
  VALUES(ticket_uuid, run_id, 'ticket.released', auth.uid(), 'mcp', jsonb_build_object('reason', reason));
  RETURN result;
END;
$$;

CREATE OR REPLACE FUNCTION public.confirm_ticket_delivery(ticket_uuid uuid, confirmation boolean)
RETURNS public.tickets
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE result public.tickets%ROWTYPE; run_id uuid;
BEGIN
  IF confirmation IS DISTINCT FROM true THEN RAISE EXCEPTION 'explicit confirmation required'; END IF;
  IF auth.uid() IS NULL OR NOT public.is_staff_or_admin() THEN RAISE EXCEPTION 'staff authentication required' USING ERRCODE = '42501'; END IF;
  SELECT id INTO run_id FROM public.production_runs
  WHERE ticket_id = ticket_uuid AND assigned_staff_id = auth.uid() AND status = 'in_progress' FOR UPDATE;
  IF run_id IS NULL THEN RAISE EXCEPTION 'active assignment not found' USING ERRCODE = '42501'; END IF;
  IF (SELECT count(DISTINCT stage_key) FROM public.stage_runs WHERE production_run_id = run_id AND status = 'approved') <> 6
    THEN RAISE EXCEPTION 'all six stages must be approved'; END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.deliverables WHERE ticket_id = ticket_uuid AND type = 'manuscript_pdf'
      AND publication_status = 'approved' AND storage_path IS NOT NULL AND sha256 IS NOT NULL
  ) THEN RAISE EXCEPTION 'approved final PDF is required'; END IF;

  UPDATE public.deliverables SET publication_status = 'published', published_at = COALESCE(published_at, now())
  WHERE ticket_id = ticket_uuid AND publication_status = 'approved';
  UPDATE public.production_runs SET status = 'completed', completed_at = now(), updated_at = now() WHERE id = run_id;
  UPDATE public.tickets SET work_status = 'delivered', delivered_at = COALESCE(delivered_at, now()), updated_at = now()
  WHERE id = ticket_uuid RETURNING * INTO result;
  INSERT INTO public.email_delivery_outbox(ticket_id, recipient, payload, status)
  VALUES(ticket_uuid, result.client_email, jsonb_build_object('order_number', result.order_number),
    CASE WHEN current_setting('app.settings.email_delivery_enabled', true) = 'true' THEN 'pending' ELSE 'disabled' END)
  ON CONFLICT (ticket_id) DO NOTHING;
  INSERT INTO public.production_events(ticket_id, production_run_id, event_type, actor_id, actor_kind)
  VALUES(ticket_uuid, run_id, 'ticket.delivered', auth.uid(), 'mcp');
  RETURN result;
END;
$$;

REVOKE ALL ON FUNCTION public.claim_next_ready_ticket() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.start_production_stage(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.review_production_stage(uuid, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.release_assigned_ticket(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.confirm_ticket_delivery(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.claim_next_ready_ticket() TO authenticated;
GRANT EXECUTE ON FUNCTION public.start_production_stage(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_production_stage(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.release_assigned_ticket(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_ticket_delivery(uuid, boolean) TO authenticated;

ALTER TABLE public.production_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stage_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_webhook_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_delivery_outbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff read production runs" ON public.production_runs FOR SELECT USING (public.is_staff_or_admin());
CREATE POLICY "Staff read stage runs" ON public.stage_runs FOR SELECT USING (public.is_staff_or_admin());
CREATE POLICY "Staff write stage drafts" ON public.stage_runs FOR UPDATE USING (
  public.is_staff_or_admin() AND EXISTS (
    SELECT 1 FROM public.production_runs pr WHERE pr.id = production_run_id AND pr.assigned_staff_id = auth.uid()
  )
) WITH CHECK (public.is_staff_or_admin());
CREATE POLICY "Staff read production events" ON public.production_events FOR SELECT USING (public.is_staff_or_admin());
CREATE POLICY "Staff append production events" ON public.production_events FOR INSERT WITH CHECK (public.is_staff_or_admin());
CREATE POLICY "Users read accessible attachments" ON public.ticket_attachments FOR SELECT USING (public.can_access_ticket(ticket_id));
CREATE POLICY "Staff manage attachments" ON public.ticket_attachments FOR ALL USING (public.is_staff_or_admin()) WITH CHECK (public.is_staff_or_admin());
CREATE POLICY "Admins read payment inbox" ON public.payment_webhook_events FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins read delivery outbox" ON public.email_delivery_outbox FOR SELECT USING (public.is_admin());

-- Clientes só veem artefatos publicados. Staff continua vendo todos pelo papel.
DROP POLICY IF EXISTS "Users read accessible deliverables" ON public.deliverables;
CREATE POLICY "Users read published or staff deliverables" ON public.deliverables FOR SELECT USING (
  public.can_access_ticket(ticket_id)
  AND (public.is_staff_or_admin() OR publication_status = 'published')
);

INSERT INTO storage.buckets(id, name, public)
VALUES ('metai-private', 'metai-private', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "Staff upload MetAI private files" ON storage.objects;
DROP POLICY IF EXISTS "Staff read MetAI private files" ON storage.objects;
CREATE POLICY "Staff upload MetAI private files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'metai-private' AND public.is_staff_or_admin());
CREATE POLICY "Staff read MetAI private files" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'metai-private' AND public.is_staff_or_admin());
