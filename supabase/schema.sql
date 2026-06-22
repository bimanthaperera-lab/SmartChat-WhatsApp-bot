-- ============================================
-- 🏢 Multi-Tenant WhatsApp Bot Platform
-- Supabase Database Schema
-- ============================================
-- Run this SQL in your NEW Supabase project:
-- Dashboard > SQL Editor > New Query
-- ============================================

-- =====================
-- 1. TENANTS TABLE
-- The master table - every business is a tenant
-- =====================
CREATE TABLE IF NOT EXISTS public.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    whatsapp_instance TEXT UNIQUE NOT NULL,
    owner_email TEXT UNIQUE,
    owner_user_id UUID,                          -- Links to Supabase Auth user
    plan TEXT NOT NULL DEFAULT 'starter',
    is_active BOOLEAN NOT NULL DEFAULT true,
    metadata JSONB DEFAULT '{}',                 -- Flexible extra data
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================
-- 2. STUDENTS TABLE
-- Contacts/students per tenant
-- =====================
CREATE TABLE IF NOT EXISTS public.students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    name TEXT,
    email TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================
-- 3. KNOWLEDGE BASE TABLE
-- FAQ Q&A pairs per tenant
-- =====================
CREATE TABLE IF NOT EXISTS public.knowledge_base (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT DEFAULT 'general',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- =====================
-- 4. CONVERSATIONS TABLE
-- WhatsApp chat history per tenant
-- =====================
CREATE TABLE IF NOT EXISTS public.conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    phone TEXT NOT NULL,
    user_message TEXT,
    bot_reply TEXT,
    status TEXT DEFAULT 'delivered',              -- delivered, read, failed
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- ✅ Schema created successfully!
-- Now run indexes.sql, then rls_policies.sql
-- ============================================
