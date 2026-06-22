-- ============================================
-- 🔒 Row Level Security (RLS) Policies
-- Run AFTER schema.sql and indexes.sql
-- ============================================
-- 
-- HOW IT WORKS:
-- 1. Service role (n8n) bypasses RLS → can read/write all tenants
-- 2. Authenticated dashboard users → only see their own tenant's data
-- 3. We link auth.users.id → tenants.owner_user_id
-- ============================================

-- =====================
-- Enable RLS on all tables
-- =====================
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;

-- =====================
-- TENANTS policies
-- =====================

-- Tenant owners can read their own tenant info
CREATE POLICY "Tenant owners can view own tenant"
    ON public.tenants
    FOR SELECT
    TO authenticated
    USING (owner_user_id = auth.uid());

-- Tenant owners can update their own tenant info
CREATE POLICY "Tenant owners can update own tenant"
    ON public.tenants
    FOR UPDATE
    TO authenticated
    USING (owner_user_id = auth.uid())
    WITH CHECK (owner_user_id = auth.uid());

-- Service role can do everything (n8n uses service role key)
CREATE POLICY "Service role full access to tenants"
    ON public.tenants
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- =====================
-- STUDENTS policies
-- =====================

-- Dashboard users see only their tenant's students
CREATE POLICY "Tenant owners can manage own students"
    ON public.students
    FOR ALL
    TO authenticated
    USING (
        tenant_id IN (
            SELECT id FROM public.tenants 
            WHERE owner_user_id = auth.uid()
        )
    )
    WITH CHECK (
        tenant_id IN (
            SELECT id FROM public.tenants 
            WHERE owner_user_id = auth.uid()
        )
    );

-- Service role full access (n8n)
CREATE POLICY "Service role full access to students"
    ON public.students
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- =====================
-- KNOWLEDGE BASE policies
-- =====================

-- Dashboard users manage only their tenant's KB
CREATE POLICY "Tenant owners can manage own knowledge base"
    ON public.knowledge_base
    FOR ALL
    TO authenticated
    USING (
        tenant_id IN (
            SELECT id FROM public.tenants 
            WHERE owner_user_id = auth.uid()
        )
    )
    WITH CHECK (
        tenant_id IN (
            SELECT id FROM public.tenants 
            WHERE owner_user_id = auth.uid()
        )
    );

-- Service role full access (n8n)
CREATE POLICY "Service role full access to knowledge base"
    ON public.knowledge_base
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- =====================
-- CONVERSATIONS policies
-- =====================

-- Dashboard users see only their tenant's conversations
CREATE POLICY "Tenant owners can view own conversations"
    ON public.conversations
    FOR SELECT
    TO authenticated
    USING (
        tenant_id IN (
            SELECT id FROM public.tenants 
            WHERE owner_user_id = auth.uid()
        )
    );

-- Service role full access (n8n saves conversations)
CREATE POLICY "Service role full access to conversations"
    ON public.conversations
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- 🔄 Updated_at trigger function
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to tables with updated_at
CREATE TRIGGER set_updated_at_tenants
    BEFORE UPDATE ON public.tenants
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_students
    BEFORE UPDATE ON public.students
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_updated_at_knowledge_base
    BEFORE UPDATE ON public.knowledge_base
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- ✅ RLS policies + triggers created!
-- Your data is now isolated per tenant 🔒
-- ============================================
