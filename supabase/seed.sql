-- ============================================
-- 🌱 Seed Data for Testing
-- Run AFTER all other SQL files
-- ============================================
-- This creates 2 sample tenants with test data
-- so you can test the dashboard immediately
-- ============================================

-- =====================
-- Sample Tenants
-- =====================
INSERT INTO public.tenants (id, name, whatsapp_instance, owner_email, plan) VALUES
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'ABC Institute', 'abc_institute', 'abc@test.com', 'starter'),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Maths Academy', 'maths_academy', 'maths@test.com', 'starter');

-- =====================
-- Sample Students
-- =====================
INSERT INTO public.students (tenant_id, phone, name) VALUES
    -- ABC Institute students
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94771234567', 'Kamal Perera'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94772345678', 'Nimal Silva'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94773456789', 'Saman Fernando'),
    -- Maths Academy students
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '+94774567890', 'Kumari Dias'),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '+94775678901', 'Ruwan Jayawardena');

-- =====================
-- Sample Knowledge Base
-- =====================
INSERT INTO public.knowledge_base (tenant_id, question, answer, category) VALUES
    -- ABC Institute FAQs
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'What are the class fees?', 'Monthly fee is Rs 3,500. Registration fee is Rs 1,000 (one-time).', 'fees'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'What are the class times?', 'Monday to Friday: 8:00 AM - 4:00 PM. Saturday: 8:00 AM - 12:00 PM.', 'schedule'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'Where is the institute located?', 'No. 45, Galle Road, Colombo 03. Near Liberty Plaza.', 'location'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'How to register?', 'Visit our institute with NIC copy and 2 photos. Or send your details via WhatsApp and we will guide you.', 'admission'),
    -- Maths Academy FAQs
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Class fees kiyadha?', 'June month fee Rs 2,500. Paper class Rs 500 extra.', 'fees'),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Class times mokadda?', 'Saturday & Sunday: 9:00 AM - 12:00 PM (A/L Maths). Weekdays: 4:00 PM - 6:00 PM (O/L Maths).', 'schedule'),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'Online classes thiyenavada?', 'Yes! Zoom classes available. Monthly Rs 2,000. Recording ekath labei.', 'online');

-- =====================
-- Sample Conversations
-- =====================
INSERT INTO public.conversations (tenant_id, phone, user_message, bot_reply, created_at) VALUES
    -- ABC Institute conversations
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94771234567', 'Hi, what are the fees?', 'Hello! 👋 Monthly fee is Rs 3,500 and registration fee is Rs 1,000 (one-time). Would you like to know more?', now() - interval '2 hours'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94771234567', 'Class times?', 'Our class times are Monday to Friday: 8:00 AM - 4:00 PM, and Saturday: 8:00 AM - 12:00 PM. 📚', now() - interval '1 hour'),
    ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', '+94772345678', 'Location?', 'We are located at No. 45, Galle Road, Colombo 03, near Liberty Plaza. 📍 See you soon!', now() - interval '30 minutes'),
    -- Maths Academy conversations
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '+94774567890', 'Class fees kiyadha?', 'June month fee Rs 2,500. Paper class Rs 500 extra. 📝', now() - interval '3 hours'),
    ('b2c3d4e5-f6a7-8901-bcde-f12345678901', '+94775678901', 'Online class tiyenavada?', 'Yes! Zoom classes available for Rs 2,000/month. Recording ekath labei! 💻', now() - interval '1 hour');

-- ============================================
-- ✅ Seed data created!
-- 2 tenants, 5 students, 7 KB entries, 5 conversations
-- ============================================
