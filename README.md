# Multi-Tenant WhatsApp Bot Platform 🚀

A full-stack, multi-tenant WhatsApp Bot management platform built with Next.js, Supabase, n8n, and the Evolution API.

## Project Architecture
- **Frontend**: Next.js 16 (App Router) + Vanilla CSS (Premium Dark Theme)
- **Backend / Database**: Supabase (PostgreSQL + Auth + RLS)
- **WhatsApp Engine**: Evolution API v2 (Deployed on Railway)
- **Automation / AI**: n8n Webhooks (Deployed on Railway) + OpenAI

---

## 🛠️ Initial Setup Guide

### 1. Database Setup (Supabase)
1. Create a new project at [Supabase](https://supabase.com).
2. Go to **SQL Editor** and run the following files from the `supabase/` folder in this exact order:
   - `schema.sql` (Click "Run without RLS" if prompted)
   - `indexes.sql`
   - `rls_policies.sql` (This enables Row Level Security)
   - `seed.sql` (Adds sample testing data)

### 2. Environment Variables
In the `dashboard/` directory, copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```
Fill in your Supabase credentials (found in Supabase Dashboard → Settings → API):
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbG...
```

### 3. Run the Dashboard
```bash
cd dashboard
npm install
npm run dev
```

---

## 🏢 How to Add New Tenants (Business Owners)

Because this platform is designed as a SaaS for multiple businesses, each business has its own "Tenant" space. Here is how you onboard a new business:

### Step 1: Create the User Account
1. Go to your **Supabase Dashboard**.
2. Navigate to **Authentication** → **Users**.
3. Click **Add User** → **Create New User**.
4. Enter the business owner's email (e.g., `owner@mathsacademy.com`) and a secure password.
5. Once created, **Copy the User UID** (a long string like `a1b2c3d4-...`).

### Step 2: Create the Tenant (Business Profile)
1. In Supabase, go to the **Table Editor** and open the `tenants` table.
2. Click **Insert Row** to add a new business.
3. Fill in the details:
   - `name`: "Maths Academy" (Business Name)
   - `whatsapp_instance`: "maths_academy" (Evolution API instance name)
   - `plan`: "pro"
   - `owner_email`: `owner@mathsacademy.com`
   - **`owner_user_id`**: Paste the **User UID** you copied in Step 1!

> **Why is `owner_user_id` important?**  
> If you don't link the User UID here, the user will be able to log in, but the dashboard will show a "No Business Linked" error because Row Level Security (RLS) won't know which data belongs to them.

### Step 3: Owner Logs In
The business owner can now go to `your-domain.com/login` and log in with their email and password. They will only see their own students, conversations, and knowledge base.

---

## 🤖 Bot Setup (n8n & Evolution API)

1. Deploy the Evolution API using the instructions in `docs/evolution-api-railway-guide.md`.
2. Create an instance matching the `whatsapp_instance` name in your `tenants` table.
3. Import the `n8n/whatsapp-bot-workflow.json` into your n8n workspace.
4. Set up the n8n webhook URL in Evolution API.
5. Set your Supabase `Service Role Key` inside the n8n Supabase nodes so it can access all tenant data.

Enjoy your multi-tenant platform! 🎉
