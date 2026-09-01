-- Manual gate: minimal pre-checkout lead contract and read-only administrative access.
-- No INSERT, UPDATE or DELETE policy is created by this gate.

BEGIN;

CREATE TABLE IF NOT EXISTS public.admin_leads (
  lead_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL CHECK (length(trim(full_name)) BETWEEN 2 AND 160),
  contact_email text,
  contact_phone text,
  specialty text,
  topic_summary text,
  source text NOT NULL CHECK (source IN ('website', 'referral', 'whatsapp', 'organic', 'other')),
  stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost')),
  whatsapp_consent_state text NOT NULL DEFAULT 'unknown' CHECK (whatsapp_consent_state IN ('unknown', 'granted', 'revoked')),
  whatsapp_consented_at timestamptz,
  last_contact_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT admin_leads_contact_required CHECK (contact_email IS NOT NULL OR contact_phone IS NOT NULL),
  CONSTRAINT admin_leads_whatsapp_consent_consistent CHECK (
    whatsapp_consent_state <> 'granted'
    OR (contact_phone IS NOT NULL AND whatsapp_consented_at IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS admin_leads_stage_created_idx ON public.admin_leads(stage, created_at DESC);
ALTER TABLE public.admin_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_leads FORCE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.can_view_leads()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_identities i
    JOIN public.admin_memberships m ON m.user_id = i.user_id
    JOIN public.admin_role_assignments r ON r.membership_id = m.membership_id
    WHERE i.user_id = auth.uid()
      AND i.registration_state = 'verified'
      AND m.state = 'active'
      AND r.role IN ('founder', 'commercial_operator', 'marketing_operator', 'support_operator', 'auditor')
  )
$$;

REVOKE ALL ON FUNCTION public.can_view_leads() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_leads() TO authenticated;
REVOKE ALL ON public.admin_leads FROM anon, authenticated;
GRANT SELECT ON public.admin_leads TO authenticated;

DROP POLICY IF EXISTS "admin leads authorized read" ON public.admin_leads;
CREATE POLICY "admin leads authorized read" ON public.admin_leads
FOR SELECT TO authenticated USING ((SELECT public.can_view_leads()));

COMMIT;
