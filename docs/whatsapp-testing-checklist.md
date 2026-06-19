# WhatsApp Bot — Testing Checklist

> Run these tests **after deploying to Vercel** and registering the webhook
> in the Meta App Dashboard.

---

## Pre-Flight: Environment Variables

Before running any tests, verify **all** env vars are set in the Vercel
dashboard (Settings → Environment Variables).

### Firebase Client (`NEXT_PUBLIC_*`)

| Variable | Set? |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | ☐ |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | ☐ |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | ☐ |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | ☐ |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | ☐ |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | ☐ |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | ☐ |

### Firebase Admin (server only)

| Variable | Set? |
|---|---|
| `FIREBASE_ADMIN_PROJECT_ID` | ☐ |
| `FIREBASE_ADMIN_CLIENT_EMAIL` | ☐ |
| `FIREBASE_ADMIN_PRIVATE_KEY` | ☐ |

### Email

| Variable | Set? |
|---|---|
| `RESEND_API_KEY` | ☐ |
| `ADMIN_EMAIL` | ☐ |
| `FROM_EMAIL` | ☐ |

### WhatsApp Bot

| Variable | Set? |
|---|---|
| `WHATSAPP_ACCESS_TOKEN` | ☐ |
| `WHATSAPP_PHONE_NUMBER_ID` | ☐ |
| `WHATSAPP_VERIFY_TOKEN` | ☐ |

---

## Test 1 — Webhook Verification

| | |
|---|---|
| **How** | Meta Dashboard → WhatsApp → Configuration → click **Verify** next to the webhook |
| **Expected** | Green tick, "Webhook verified" |
| **If fails** | Check `WHATSAPP_VERIFY_TOKEN` matches **exactly** in both the Vercel env var and the Meta dashboard (case-sensitive, no trailing spaces) |

**Result:** ☐ Pass · ☐ Fail

---

## Test 2 — Valid Order ID (Happy Path)

| | |
|---|---|
| **How** | From any phone, send a real Order ID to your WhatsApp Business number (e.g. `EWB-28471`) |
| **Expected** | Bot replies within ~5 seconds with the full order status message |
| **Check** | Product name, capacity, quantity, design, status — all correct |

**Result:** ☐ Pass · ☐ Fail

---

## Test 3 — Shipped Order (with Tracking Info)

| | |
|---|---|
| **Setup** | In admin panel: set an order to **"shipped"**, fill in `courierName` + `trackingNumber` |
| **How** | Send that Order ID on WhatsApp |
| **Expected** | Reply includes the **"Shipping Info"** section with courier name and tracking number |

**Result:** ☐ Pass · ☐ Fail

---

## Test 4 — Invalid Order ID Format

| | |
|---|---|
| **How** | Send messages like: `hello`, `what is my order`, `ORDER123` |
| **Expected** | Bot replies with the **welcome/help message** (not an error or empty response) |

**Result:** ☐ Pass · ☐ Fail

---

## Test 5 — Valid Format, Non-Existent Order

| | |
|---|---|
| **How** | Send `EWB-99999` (an ID that doesn't exist in Firestore) |
| **Expected** | Bot replies with the **"not found"** message guiding the user to check their Order ID format |

**Result:** ☐ Pass · ☐ Fail

---

## Test 6 — Cancelled Order

| | |
|---|---|
| **Setup** | In admin panel: set an order status to **"cancelled"** |
| **How** | Send that Order ID on WhatsApp |
| **Expected** | Reply shows ❌ cancelled status + "For queries, please contact us directly." |

**Result:** ☐ Pass · ☐ Fail

---

## Test 7 — Order Confirmation on New Order

| | |
|---|---|
| **How** | Place a **test order** on the website using a **real WhatsApp number** |
| **Expected** | Within ~30 seconds, receive a WhatsApp confirmation message with the Order ID on that number |
| **Also check** | Admin **still receives** the email notification — the WhatsApp addition must not break the email flow |

**Result:** ☐ Pass · ☐ Fail

---

## Test 8 — Rate Limiting

| | |
|---|---|
| **How** | Send **11 messages** quickly from the **same phone number** |
| **Expected** | First 10 messages get replies; the **11th is silently dropped** (no reply, no error to user) |
| **Verify in logs** | Vercel logs show `[WhatsApp] Rate limited: 91XXXXXXXXXX` for the 11th message |

**Result:** ☐ Pass · ☐ Fail

---

## Test 9 — Non-Text Message

| | |
|---|---|
| **How** | Send a **photo**, **voice note**, or **sticker** to the bot number |
| **Expected** | Bot replies with the **welcome/help message** (graceful handling, not an error) |

**Result:** ☐ Pass · ☐ Fail

---

## Test 10 — Order Data Privacy

| | |
|---|---|
| **How** | After a bot interaction, check the **Vercel function logs** |
| **Expected** | Logs contain **only**: sender phone number, Order ID, order status |
| **NOT logged** | Customer address, `agreedPricePerUnit`, `adminNotes`, email, full name |

**Result:** ☐ Pass · ☐ Fail

---

## Summary

| Test | Description | Status |
|------|-------------|--------|
| 1 | Webhook verification | ☐ |
| 2 | Valid Order ID (happy path) | ☐ |
| 3 | Shipped order with tracking | ☐ |
| 4 | Invalid Order ID format | ☐ |
| 5 | Non-existent Order ID | ☐ |
| 6 | Cancelled order | ☐ |
| 7 | Order confirmation on new order | ☐ |
| 8 | Rate limiting | ☐ |
| 9 | Non-text message | ☐ |
| 10 | Order data privacy | ☐ |

---

## Troubleshooting Quick Reference

| Symptom | Likely Cause | Fix |
|---|---|---|
| Webhook verify fails | Token mismatch | Check `WHATSAPP_VERIFY_TOKEN` in both Vercel and Meta — exact match, no trailing spaces |
| Bot never replies | Webhook not subscribed to `messages` | Meta Dashboard → WhatsApp → Configuration → subscribe to **messages** field |
| Bot replies twice | POST handler not returning 200 fast enough | Ensure `processIncomingMessage` runs fire-and-forget (not awaited before the 200 response) |
| 401 on send | Bad access token | Regenerate System User token in Meta Business Settings |
| "Recipient not in allowed list" | Test mode restriction | Add the recipient phone number to your test numbers in Meta Dashboard → WhatsApp → Getting Started |
| Confirmation not received on order | WhatsApp API credentials missing | Ensure `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are set in Vercel |
| Order still succeeds but no WhatsApp | Expected behaviour | WhatsApp is non-blocking; check Vercel logs for `[WhatsApp] Order confirmation send failed` |

---

_Last updated: May 2026_
