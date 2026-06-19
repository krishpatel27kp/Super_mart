import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

export async function PATCH(request: Request) {
  // ── 1. AUTHENTICATE CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return Response.json({ error: 'Session expired' }, { status: 401 });
  }

  const uid = decoded.uid;

  // ── 2. VALIDATE REQUEST BODY ──
  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { orderId, reason } = body;

  if (!orderId || !reason) {
    return Response.json(
      { error: 'Missing required cancellation fields: orderId, reason' },
      { status: 400 }
    );
  }

  // ── 3. FETCH ORDER FROM DATABASE ──
  const orderRef = adminDb.collection('orders').doc(orderId);
  let orderDoc: any;
  try {
    orderDoc = await orderRef.get();
  } catch (err) {
    console.error('[CancelOrderAPI] Failed to get order document:', err);
    return Response.json({ error: 'Database error' }, { status: 500 });
  }

  if (!orderDoc.exists) {
    return Response.json({ error: 'Order not found' }, { status: 404 });
  }

  const orderData = orderDoc.data()!;

  // ── 4. IDOR PREVENTION (Security Validation) ──
  if (orderData.userId !== uid) {
    console.error('[Security] User tried to cancel an order belonging to another customer', {
      claimedUser: uid,
      orderOwner: orderData.userId,
      orderId,
    });
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  // ── 5. VERIFY CANCELLATION ELIGIBILITY ──
  // Only orders in 'confirmed' or 'in_production' states are eligible for cancellation
  const isCancellable = ['confirmed', 'in_production'].includes(orderData.status);
  if (!isCancellable) {
    return Response.json(
      { error: `Orders with status '${orderData.status}' cannot be cancelled.` },
      { status: 400 }
    );
  }

  // ── 6. UPDATE DOCUMENT IN FIRESTORE ──
  try {
    await orderRef.update({
      status: 'cancellation_requested',
      cancellationReason: reason,
      updatedAt: Timestamp.now(),
    });
  } catch (err) {
    console.error('[CancelOrderAPI] Failed to update order status:', err);
    return Response.json({ error: 'Failed to request cancellation' }, { status: 500 });
  }

  return Response.json({ success: true });
}
