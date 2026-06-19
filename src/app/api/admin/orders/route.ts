import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { NextRequest } from 'next/server';
import { FieldValue } from 'firebase-admin/firestore';

const VALID_STATUSES = ['received', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled'];
const ALLOWED_UPDATE_FIELDS = ['status', 'agreedPricePerUnit', 'courierName', 'trackingNumber', 'adminNotes'];

// ── Verify admin session from httpOnly cookie ──────────────────────────────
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

// ── GET /api/admin/orders — fetch all orders ────────────────────────────────
export async function GET(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const snap = await adminDb.collection('orders').orderBy('createdAt', 'desc').get();
    const orders = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAt: d.createdAt?.toDate?.() ?? d.createdAt,
        updatedAt: d.updatedAt?.toDate?.() ?? d.updatedAt,
      };
    });
    return Response.json({ orders });
  } catch (error: any) {
    console.error('[Admin Orders GET]', error?.message);
    return Response.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// ── PATCH /api/admin/orders — update order fields ───────────────────────────
export async function PATCH(request: NextRequest) {
  if (!(await verifyAdmin(request))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { orderId, ...fields } = body;

    if (!orderId || typeof orderId !== 'string') {
      return Response.json({ error: 'orderId is required' }, { status: 400 });
    }

    // Validate the order exists
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderSnap = await orderRef.get();
    if (!orderSnap.exists) {
      return Response.json({ error: 'Order not found' }, { status: 404 });
    }

    // Build update object from allowed fields only (silently ignore invalid ones)
    const update: Record<string, any> = {};

    for (const key of ALLOWED_UPDATE_FIELDS) {
      if (key in fields) {
        // Validate specific field values
        if (key === 'status' && !VALID_STATUSES.includes(fields[key])) {
          return Response.json({ error: `Invalid status: ${fields[key]}` }, { status: 400 });
        }
        if (key === 'agreedPricePerUnit' && fields[key] !== null) {
          const price = Number(fields[key]);
          if (isNaN(price) || price < 0) {
            return Response.json({ error: 'Price must be a positive number' }, { status: 400 });
          }
          update[key] = price;
          continue;
        }
        update[key] = fields[key];
      }
    }

    if (Object.keys(update).length === 0) {
      return Response.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    // Always set updatedAt
    update.updatedAt = FieldValue.serverTimestamp();

    await orderRef.update(update);

    return Response.json({ success: true, updatedFields: Object.keys(update) });

  } catch (error: any) {
    console.error('[Admin Orders PATCH]', error?.message);
    return Response.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
