# 🚀 Evolution API — Railway Deployment Guide

## Step 1: Fork the Evolution API Repository

Go to GitHub and fork the official Evolution API repo:

🔗 **https://github.com/EvolutionAPI/evolution-api**

Click **Fork** → Create fork under your GitHub account.

---

## Step 2: Deploy to Railway

1. Go to **https://railway.app** and sign in with GitHub
2. Click **"New Project"** → **"Deploy from GitHub Repo"**
3. Select your forked **evolution-api** repository
4. Railway will auto-detect the Dockerfile and start deploying

---

## Step 3: Set Environment Variables

In Railway → Your project → **Variables** tab, add:

```env
# Server
SERVER_URL=https://your-railway-url.railway.app
SERVER_PORT=8080

# Authentication
AUTHENTICATION_API_KEY=your-secret-api-key-here

# Database (Railway provides this — use a Postgres plugin)
DATABASE_PROVIDER=postgresql
DATABASE_CONNECTION_URI=postgresql://user:pass@host:port/db

# CORS
CORS_ORIGIN=*

# Webhook (n8n URL — update after n8n is configured)
WEBHOOK_GLOBAL_URL=https://your-n8n-url.railway.app/webhook/whatsapp-webhook
WEBHOOK_GLOBAL_ENABLED=true

# WhatsApp
CONFIG_SESSION_PHONE_CLIENT=EvolutionAPI
CONFIG_SESSION_PHONE_NAME=Chrome
```

---

## Step 4: Add a PostgreSQL Database

1. In Railway project → Click **"+ New"** → **"Database"** → **PostgreSQL**
2. Click on the Postgres service → **Connect** tab
3. Copy the **DATABASE_URL** 
4. Paste it as `DATABASE_CONNECTION_URI` in Evolution API variables

---

## Step 5: Generate Domain

1. Click on Evolution API service in Railway
2. Go to **Settings** → **Networking** → **Generate Domain**
3. You'll get a URL like: `https://evolution-api-production-xxxx.railway.app`
4. Update `SERVER_URL` variable with this URL

---

## Step 6: Verify Deployment

Open your browser and go to:

```
https://your-railway-url.railway.app
```

You should see the Evolution API welcome page.

Test the API:

```bash
curl https://your-railway-url.railway.app/instance/fetchInstances \
  -H "apikey: your-secret-api-key-here"
```

Should return `[]` (empty array — no instances yet).

---

## Step 7: Create WhatsApp Instances (Per Tenant)

For each new business client, create an instance:

```bash
curl -X POST https://your-railway-url.railway.app/instance/create \
  -H "apikey: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "instanceName": "abc_institute",
    "integration": "WHATSAPP-BAILEYS",
    "qrcode": true,
    "webhook": {
      "url": "https://your-n8n-url.railway.app/webhook/whatsapp-webhook",
      "byEvents": false,
      "base64": false,
      "events": ["MESSAGES_UPSERT"]
    }
  }'
```

This will return a **QR code** that the business owner scans with their WhatsApp.

---

## Step 8: Connect to n8n

In your n8n workflow, the webhook URL is:

```
https://your-n8n-url.railway.app/webhook/whatsapp-webhook
```

Evolution API will POST messages to this URL whenever a WhatsApp message arrives.

The payload looks like:

```json
{
  "instance": "abc_institute",
  "data": {
    "key": {
      "remoteJid": "94771234567@s.whatsapp.net",
      "fromMe": false
    },
    "message": {
      "conversation": "What are the class fees?"
    }
  }
}
```

---

## Step 9: Webhook Configuration for n8n

Make sure your Evolution API webhook is configured to send to n8n:

```bash
curl -X POST https://your-railway-url.railway.app/webhook/set/abc_institute \
  -H "apikey: your-secret-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-n8n-url.railway.app/webhook/whatsapp-webhook",
    "webhook_by_events": false,
    "webhook_base64": false,
    "events": ["MESSAGES_UPSERT"]
  }'
```

---

## 🔑 Important Notes

| Item | Value |
|------|-------|
| **API Key** | Store securely. Used for all API calls |
| **Instance Name** | Must match `whatsapp_instance` in your Supabase `tenants` table |
| **Webhook URL** | Your n8n webhook endpoint |
| **QR Code** | Each business scans once to connect their WhatsApp |

---

## 📋 Client Onboarding Checklist

When a new client signs up:

1. ✅ Create tenant in Supabase: `INSERT INTO tenants (name, whatsapp_instance, owner_email) VALUES ('Business Name', 'instance_name', 'owner@email.com')`
2. ✅ Create Supabase Auth user for the owner
3. ✅ Link: `UPDATE tenants SET owner_user_id = '<auth-user-id>' WHERE owner_email = 'owner@email.com'`
4. ✅ Create Evolution API instance (see Step 7 above)
5. ✅ Generate QR code and send to client
6. ✅ Client scans QR → WhatsApp connected!
7. ✅ Add FAQ entries to knowledge_base for the tenant
8. ✅ Done! Bot is live 🎉
