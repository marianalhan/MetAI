-- ==============================================================================
-- MetAI Scientific - Migration: Add Subscription Tiers
-- ==============================================================================

-- 1. Adicionar coluna de tier (Free/Premium) na tabela de profiles
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS tier TEXT NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'premium', 'enterprise'));

-- 2. Adicionar coluna de data de validade da assinatura (opcional, para controle de expiracao)
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS subscription_expires_at TIMESTAMP WITH TIME ZONE;
