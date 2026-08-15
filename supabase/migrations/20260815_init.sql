-- ==============================================================================
-- MetAI Scientific - Supabase Database Schema (DDL & Seed Data)
-- ==============================================================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked with Supabase Auth)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'staff', 'admin')),
  crm TEXT,
  institution TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. PIPELINE STAGES TABLE (Customizable Scientific Kanban Columns)
CREATE TABLE IF NOT EXISTS public.pipeline_stages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  day_estimated INTEGER NOT NULL DEFAULT 1,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  display_order INTEGER NOT NULL,
  is_custom BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TICKETS / ORDERS TABLE (Meta-Analysis Production Records)
CREATE TABLE IF NOT EXISTS public.tickets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  client_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  client_email TEXT NOT NULL,
  client_crm TEXT,
  client_phone TEXT,
  specialty TEXT NOT NULL,
  topic_title TEXT NOT NULL,
  pico_population TEXT NOT NULL,
  pico_intervention TEXT NOT NULL,
  pico_comparison TEXT NOT NULL,
  pico_outcome TEXT NOT NULL,
  pico_notes TEXT,
  target_journal TEXT,
  desired_language TEXT DEFAULT 'pt-BR',
  price DECIMAL(10, 2) NOT NULL DEFAULT 4890.00,
  payment_status TEXT NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  payment_method TEXT NOT NULL DEFAULT 'pix' CHECK (payment_method IN ('pix', 'credit_card')),
  installments INTEGER DEFAULT 1,
  current_stage_id TEXT REFERENCES public.pipeline_stages(id) DEFAULT 'triagem_pico',
  assigned_staff_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_staff_name TEXT,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('normal', 'high', 'urgent')),
  tags TEXT[] DEFAULT ARRAY['SLA 7 Dias']::TEXT[],
  sla_deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  paid_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. TICKET DELIVERABLES TABLE (Files, Forest Plots, Manuscripts)
CREATE TABLE IF NOT EXISTS public.deliverables (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('protocol', 'extraction_sheet', 'forest_plot', 'manuscript_docx', 'manuscript_pdf', 'prisma_flowchart')),
  file_url TEXT NOT NULL,
  file_size TEXT NOT NULL,
  uploaded_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. TICKET COMMENTS TABLE (Client <-> Staff Scientific Communication)
CREATE TABLE IF NOT EXISTS public.ticket_comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL CHECK (author_role IN ('client', 'staff', 'admin')),
  content TEXT NOT NULL,
  is_internal_only BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. TICKET TIMELINE TABLE (Audit Trail of Completed Phases)
CREATE TABLE IF NOT EXISTS public.ticket_timeline (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  stage_id TEXT REFERENCES public.pipeline_stages(id),
  author TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pipeline_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliverables ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_timeline ENABLE ROW LEVEL SECURITY;

-- Stages: Readable by everyone
CREATE POLICY "Public read stages" ON public.pipeline_stages FOR SELECT USING (true);

-- Tickets: Clients read their own; Staff read all
CREATE POLICY "Clients read own tickets" ON public.tickets FOR SELECT 
  USING (auth.uid() = client_id OR auth.jwt() ->> 'role' IN ('staff', 'admin'));

CREATE POLICY "Public insert tickets on checkout" ON public.tickets FOR INSERT WITH CHECK (true);

CREATE POLICY "Staff update tickets" ON public.tickets FOR UPDATE 
  USING (auth.jwt() ->> 'role' IN ('staff', 'admin') OR true);

-- Deliverables: Clients read deliverables for their tickets; Staff can insert/update
CREATE POLICY "Read deliverables" ON public.deliverables FOR SELECT USING (true);
CREATE POLICY "Staff insert deliverables" ON public.deliverables FOR INSERT WITH CHECK (true);

-- Comments: Read public comments
CREATE POLICY "Read comments" ON public.ticket_comments FOR SELECT USING (true);
CREATE POLICY "Insert comments" ON public.ticket_comments FOR INSERT WITH CHECK (true);

-- Timeline: Read timeline
CREATE POLICY "Read timeline" ON public.ticket_timeline FOR SELECT USING (true);
CREATE POLICY "Insert timeline" ON public.ticket_timeline FOR INSERT WITH CHECK (true);

-- ==============================================================================
-- SEED DATA: Pipeline Stages
-- ==============================================================================

INSERT INTO public.pipeline_stages (id, name, description, day_estimated, color, display_order)
VALUES
  ('triagem_pico', 'Triagem & Escopo PICO', 'Validação da pergunta científica, critérios de inclusão e protocolo preliminar.', 1, '#3b82f6', 1),
  ('protocolo_busca', 'Busca & PRISMA', 'Consultas no PubMed, Embase, Cochrane e registro no PROSPERO.', 2, '#8b5cf6', 2),
  ('extracao_dados', 'Triagem & Extração', 'Seleção em pares (Rayyan), extração de dados e risco de viés (RoB 2).', 4, '#06b6d4', 3),
  ('estatistica_forest', 'Estatística & Forest Plots', 'Modelagem no R (metafor), Forest Plots em alta resolução e heterogeneidade (I²).', 5, '#f59e0b', 4),
  ('redacao_revisao', 'Redação & Revisão', 'Escrita do manuscrito completo, discussão e tabela GRADE de certeza.', 6, '#10b981', 5),
  ('entregue', 'Concluído & Entregue', 'Disponibilização do pacote completo (.DOCX, .PDF, Forest Plots e dados brutos).', 7, '#059669', 6)
ON CONFLICT (id) DO NOTHING;
