import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { NextRequest } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';
import { revalidatePath, revalidateTag } from 'next/cache';

// ── Verify admin session ───────────────────────────────────────────────────
async function verifyAdmin(request: Request): Promise<boolean> {
  const cookieHeader = request.headers.get('cookie') || '';
  const match = cookieHeader.match(/admin_session=([^;]+)/);
  if (!match?.[1]) return false;
  try {
    const decoded = await adminAuth.verifySessionCookie(match[1], true);
    return decoded.email === process.env.ADMIN_EMAIL;
  } catch {
    return false;
  }
}

const ALLOWED_FIELDS = [
  'whatsappNumber', 'phone', 'contactEmail', 'location',
  'adminEmail', 'minOrderQtyGlobal', 'customerCarePhone', 'returnPolicyDays',
  'storeName', 'storeTagline', 'freeDeliveryAbove', 'deliveryCharge', 'returnPolicyNote'
];

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ── GET /api/admin/settings — full settings (admin only) ───────────────────
export async function GET(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const doc = await adminDb.collection('settings').doc('site').get();
    if (!doc.exists) {
      return Response.json({ error: 'Settings not found' }, { status: 404 });
    }
    return Response.json(doc.data());
  } catch (error: any) {
    console.error('[Admin Settings GET]', error?.message);
    return Response.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

// ── PATCH /api/admin/settings — update settings ────────────────────────────
export async function PATCH(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const update: Record<string, any> = {};

    for (const key of ALLOWED_FIELDS) {
      if (!(key in body)) continue;
      const val = body[key];

      // Field-specific validation
      switch (key) {
        case 'whatsappNumber': {
          const digits = String(val).replace(/\D/g, '');
          if (digits.length < 10 || digits.length > 15) {
            return Response.json({ error: 'WhatsApp number must be 10–15 digits' }, { status: 400 });
          }
          update[key] = digits; // store digits only
          break;
        }
        case 'adminEmail':
        case 'contactEmail': {
          if (!isValidEmail(String(val))) {
            return Response.json({ error: `Invalid email: ${key}` }, { status: 400 });
          }
          update[key] = val;
          break;
        }
        case 'minOrderQtyGlobal': {
          const n = Number(val);
          if (!Number.isInteger(n) || n < 1) {
            return Response.json({ error: `${key} must be a positive integer` }, { status: 400 });
          }
          update[key] = n;
          break;
        }
        case 'returnPolicyDays': {
          const n = Number(val);
          if (!Number.isInteger(n) || n < 0) {
            return Response.json({ error: `${key} must be a non-negative integer` }, { status: 400 });
          }
          update[key] = n;
          break;
        }
        case 'freeDeliveryAbove':
        case 'deliveryCharge': {
          const n = Number(val);
          if (isNaN(n) || n < 0) {
            return Response.json({ error: `${key} must be a non-negative number` }, { status: 400 });
          }
          update[key] = n;
          break;
        }
        case 'customerCarePhone':
        case 'storeName':
        case 'storeTagline':
        case 'returnPolicyNote': {
          update[key] = String(val).trim();
          break;
        }
        default:
          update[key] = val;
      }
    }

    if (Object.keys(update).length === 0) {
      return Response.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    update.updatedAt = FieldValue.serverTimestamp();

    await adminDb.collection('settings').doc('site').update(update);

    // Invalidate cached public pages so they pick up the new values
    revalidatePath('/', 'layout');

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('[Admin Settings PATCH]', error?.message);
    return Response.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
