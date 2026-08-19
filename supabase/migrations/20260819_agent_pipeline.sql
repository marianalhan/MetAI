-- ==============================================================================
-- MetAI Scientific - Migration: Multi-Agent Pipeline & Audit Tables
-- Data: 19 de Agosto de 2026
-- ==============================================================================

-- 1. Adicionar coluna JSONB de dados da pipeline de agentes na tabela de tickets
ALTER TABLE public.tickets
ADD COLUMN IF NOT EXISTS agent_pipeline_data JSONB DEFAULT NULL;

-- 2. Tabela de Logs de Execução de Agentes (Auditoria em Tempo Real)
CREATE TABLE IF NOT EXISTS public.agent_execution_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  ticket_id UUID REFERENCES public.tickets(id) ON DELETE CASCADE NOT NULL,
  stage_key TEXT NOT NULL,
  agent_name TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('info', 'success', 'warning', 'error')),
  message TEXT NOT NULL,
  data_snippet TEXT,
  provider_used TEXT, -- e.g. 'gemini', 'openai', 'ollama', 'fallback'
  model_used TEXT,
  tokens_used INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Índices para consultas rápidas no Kanban
CREATE INDEX IF NOT EXISTS idx_agent_logs_ticket_id ON public.agent_execution_logs(ticket_id);
CREATE INDEX IF NOT EXISTS idx_agent_logs_created_at ON public.agent_execution_logs(created_at DESC);

-- 4. Habilitar RLS nas novas tabelas
ALTER TABLE public.agent_execution_logs ENABLE ROW LEVEL SECURITY;

-- Política de Leitura: Usuários autenticados podem ler logs de seus tickets
CREATE POLICY "Users can view logs of accessible tickets"
ON public.agent_execution_logs FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.tickets t
    WHERE t.id = agent_execution_logs.ticket_id
    AND (
      t.client_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role IN ('staff', 'admin')
      )
    )
  )
);

-- Política de Inserção: Staff e Admin podem registrar logs
CREATE POLICY "Staff can insert agent logs"
ON public.agent_execution_logs FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role IN ('staff', 'admin')
  )
  OR auth.uid() IS NULL -- Permite webhooks de serviço
);
