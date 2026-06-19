# WhatsApp Business API — Setup Guide

> **Eco Water Bottle** — Order Status Bot via Meta WhatsApp Business API
>
> **Goal:** Customer sends their Order ID on WhatsApp → bot replies with
> the live order status from Firestore.

---

## Prerequisites

| Requirement                  | Details                                               |
| ---------------------------- | ----------------------------------------------------- |
| Meta (Facebook) account      | Personal account that owns or admins a Business page  |
| Meta Business Suite account  | [business.facebook.com](https://business.facebook.com)|
| Verified phone number        | A number that can receive SMS/calls for OTP            |
| Deployed Vercel app          | The Eco Water Bottle Next.js app on Vercel             |

---

## Step 1 — Create a Meta Developer App

1. Go to **[Meta for Developers → My Apps](https://developers.facebook.com/apps/)**.
2. Click **Create App**.
3. Choose app type: **Business**.
4. Fill in:
   - **App name:** `Eco Water Bottle Bot`
   - **App contact email:** your admin email
   - **Business Account:** select your Meta Business account
5. Click **Create App**.
6. On the app dashboard, find **WhatsApp** in the product list and click **Set Up**.

> ✅ You now have a Meta Developer App with the WhatsApp product enabled.

---

## Step 2 — Connect Your WhatsApp Business Account

1. In your app dashboard, go to **WhatsApp → Getting Started**.
2. You will see a **Test Phone Number** provided by Meta (for sandbox testing).
3. To use your **own business number**:
   - Click **Add phone number**.
   - Enter your business phone number.
   - Verify via **OTP** (SMS or voice call).
4. This verified number becomes the **"from" number** for all bot replies.

> ⚠️ **Important:** During development, you can use Meta's test number.
> For production, you must verify your own business number and complete
> [Meta Business Verification](https://www.facebook.com/business/help/2058515294227817).

---

## Step 3 — Save Your Credentials

After completing Step 2, you will see these values on the **Getting Started** page:

| Credential                     | Where to find it                                  |
| ------------------------------ | ------------------------------------------------- |
| **Phone Number ID**            | WhatsApp → Getting Started → "Phone number ID"    |
| **WhatsApp Business Account ID** | WhatsApp → Getting Started → "WhatsApp Business Account ID" |
| **Temporary Access Token**     | WhatsApp → Getting Started → "Temporary access token" |

Copy all three and save them somewhere safe. The temporary token expires
in ~24 hours — you will replace it with a permanent token in Step 4.

---

## Step 4 — Create a Permanent System User Token

The temporary token from Step 3 expires. For production, create a
**System User Token** that does not expire.

1. Go to **[Meta Business Settings](https://business.facebook.com/settings)**.
2. In the left sidebar, navigate to **Users → System Users**.
3. Click **Add** to create a new system user:
   - **Name:** `EWB Bot`
   - **Role:** Admin
4. Click **Generate New Token**.
5. Select your app (`Eco Water Bottle Bot`).
6. Grant these **permissions**:
   - ✅ `whatsapp_business_messaging`
   - ✅ `whatsapp_business_management`
7. Click **Generate Token**.
8. **Copy the token immediately** — it is shown only once.

> 🔑 This is your `WHATSAPP_ACCESS_TOKEN`. It does **not** expire.
> Store it securely and never commit it to version control.

---

## Step 5 — Register the Webhook (After Deploying to Vercel)

Once your Next.js app is deployed to Vercel:

1. Go back to your Meta App Dashboard.
2. Navigate to **WhatsApp → Configuration**.
3. Under **Webhook**, click **Edit**.
4. Fill in:
   - **Callback URL:** `https://your-app.vercel.app/api/whatsapp/webhook`
   - **Verify Token:** the exact value you set in your `WHATSAPP_VERIFY_TOKEN` env var
5. Click **Verify and Save**.
6. Under **Webhook fields**, subscribe to:
   - ✅ `messages`

> ⚠️ The **Verify Token** must match your `WHATSAPP_VERIFY_TOKEN`
> environment variable exactly (case-sensitive). If verification fails,
> double-check for trailing spaces or encoding issues.

---

## Environment Variables

Add these to both **`.env.local`** (local dev) and the **Vercel dashboard**
(Settings → Environment Variables):

```env
# ─── WhatsApp Business API ────────────────────────────────────────────────
WHATSAPP_ACCESS_TOKEN=       # permanent system user token from Step 4
WHATSAPP_PHONE_NUMBER_ID=    # numeric phone number ID from Step 3
WHATSAPP_VERIFY_TOKEN=       # any random secret string, e.g. ewb_verify_9274
```

### Generating a Verify Token

You can use any random string. Example ways to generate one:

```bash
# Option A: Node.js one-liner
node -e "console.log('ewb_' + require('crypto').randomBytes(8).toString('hex'))"

# Option B: Just make one up
# e.g. ewb_verify_9274
```

---

## Testing the Integration

### 1. Test Sending a Message (API → Customer)

```bash
curl -X POST \
  "https://graph.facebook.com/v19.0/YOUR_PHONE_NUMBER_ID/messages" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messaging_product": "whatsapp",
    "recipient_type": "individual",
    "to": "91XXXXXXXXXX",
    "type": "text",
    "text": { "preview_url": false, "body": "Hello from Eco Water Bottle! 🌿" }
  }'
```

### 2. Test Receiving a Message (Customer → Webhook)

1. Send a message to your WhatsApp Business number from a personal WhatsApp account.
2. Check your Vercel function logs to confirm the webhook received it.
3. Send an Order ID (e.g., `EWB-12345`) to test the order status lookup flow.

---

## Troubleshooting

| Issue                              | Solution                                                   |
| ---------------------------------- | ---------------------------------------------------------- |
| Webhook verification fails         | Ensure `WHATSAPP_VERIFY_TOKEN` matches exactly             |
| 401 Unauthorized on send           | Check `WHATSAPP_ACCESS_TOKEN` is valid and not expired      |
| Messages not arriving              | Ensure you subscribed to the `messages` webhook field       |
| "Recipient not in allowed list"    | In test mode, add recipient numbers to the allowlist        |
| 400 Bad Request on send            | Verify `WHATSAPP_PHONE_NUMBER_ID` is the numeric ID        |

---

## Architecture Overview

```
Customer WhatsApp ──► Meta Servers ──► Webhook (POST /api/whatsapp/webhook)
                                              │
                                              ▼
                                        Parse Order ID
                                              │
                                              ▼
                                    Firestore (orders collection)
                                              │
                                              ▼
                                    buildOrderStatusMessage()
                                              │
                                              ▼
                                    sendWhatsAppMessage() ──► Meta Graph API ──► Customer WhatsApp
```

---

## Security Notes

- **Never** commit `WHATSAPP_ACCESS_TOKEN` to Git.
- The verify token prevents unauthorized webhook registrations.
- Validate incoming webhook payloads against Meta's signature (future enhancement).
- Rate-limit webhook responses to prevent abuse.

---

_Last updated: May 2026_
