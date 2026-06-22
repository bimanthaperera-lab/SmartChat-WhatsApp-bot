-- ============================================
-- 🚀 Performance Indexes
-- Run AFTER schema.sql
-- ============================================

-- Tenant lookups by WhatsApp instance (n8n uses this)
CREATE INDEX IF NOT EXISTS idx_tenants_instance 
    ON public.tenants(whatsapp_instance);

-- Tenant lookups by owner auth user
CREATE INDEX IF NOT EXISTS idx_tenants_owner 
    ON public.tenants(owner_user_id);

-- Students by tenant
CREATE INDEX IF NOT EXISTS idx_students_tenant 
    ON public.students(tenant_id);

-- Students by phone (for quick lookup when message arrives)
CREATE INDEX IF NOT EXISTS idx_students_phone 
    ON public.students(tenant_id, phone);

-- Knowledge base by tenant
CREATE INDEX IF NOT EXISTS idx_kb_tenant 
    ON public.knowledge_base(tenant_id);

-- Knowledge base active entries only
CREATE INDEX IF NOT EXISTS idx_kb_tenant_active 
    ON public.knowledge_base(tenant_id) 
    WHERE is_active = true;

-- Conversations by tenant (most recent first)
CREATE INDEX IF NOT EXISTS idx_conversations_tenant 
    ON public.conversations(tenant_id, created_at DESC);

-- Conversations by phone within tenant
CREATE INDEX IF NOT EXISTS idx_conversations_phone 
    ON public.conversations(tenant_id, phone, created_at DESC);

-- ============================================
-- ✅ Indexes created!
-- Now run rls_policies.sql
-- ============================================
