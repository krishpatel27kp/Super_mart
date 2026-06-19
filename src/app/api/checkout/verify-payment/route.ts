import crypto from 'crypto';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import { cookies } from 'next/headers';
import {
  sendOrderConfirmationToCustomer,
  sendNewOrderNotificationToAdmin,
} from '@/lib/mailer';

export async function POST(request: Request) {
  // ── 1. VERIFY CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    return Response.json({ error: 'Invalid session' }, { status: 401 });
  }

  // ── 2. PARSE BODY ──
  const {
    razorpay_payment_id,
    razorpay_order_id,
    razorpay_signature,
    orderId,
  } = await request.json();

  if (
    !razorpay_payment_id ||
    !razorpay_order_id ||
    !razorpay_signature ||
    !orderId
  ) {
    return Response.json(
      { error: 'Missing payment verification fields' },
      { status: 400 }
    );
  }

  // ── 3. VERIFY RAZORPAY SIGNATURE (FRAUD PREVENTION — NEVER SKIP) ──
  // Razorpay signs the payment with your key_secret using HMAC-SHA256.
  // Anyone without your key_secret cannot fake this signature.
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret || keySecret === 'xxxxxxxxxxxxxxxxxx') {
    return Response.json(
      { error: 'Razorpay secret key is not configured.' },
      { status: 400 }
    );
  }

  const body = razorpay_order_id + '|' + razorpay_payment_id;
  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(body.toString())
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    // Log this — it means someone tampered with the payment response
    console.error('[Razorpay] SIGNATURE MISMATCH — possible fraud attempt', {
      orderId,
      userId: decoded.uid,
      timestamp: new Date().toISOString(),
    });
    return Response.json(
      { error: 'Payment verification failed. Contact support.' },
      { status: 400 }
    );
  }

  // ── 4. FETCH THE PRE-CREATED ORDER ──
  const orderRef = adminDb.collection('orders').doc(orderId);
  const orderDoc = await orderRef.get();

  if (!orderDoc.exists) {
    return Response.json({ error: 'Order not found' }, { status: 404 });
  }

  const orderData = orderDoc.data()!;

  // ── 5. VERIFY ORDER BELONGS TO THIS USER (IDOR prevention) ──
  if (orderData.userId !== decoded.uid) {
    console.error(
      "[Security] User tried to verify another user's payment",
      {
        claimedUser: decoded.uid,
        orderOwner: orderData.userId,
        orderId,
      }
    );
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }

  // ── 6. IDEMPOTENCY CHECK — prevent double-processing ──
  if (orderData.paymentStatus === 'paid') {
    // Already processed (network retry) — return success silently
    return Response.json({ success: true, orderId });
  }

  // ── 7. UPDATE ORDER TO PAID (atomic Firestore transaction) ──
  try {
    await adminDb.runTransaction(async (transaction) => {
      const freshDoc = await transaction.get(orderRef);
      // Double-check inside transaction (race condition protection)
      if (freshDoc.data()?.paymentStatus === 'paid') return;

      transaction.update(orderRef, {
        paymentStatus: 'paid',
        status: 'confirmed',
        razorpayPaymentId: razorpay_payment_id,
        paidAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
    });
  } catch (err) {
    console.error('[Firestore] Failed to update order to paid:', err);
    return Response.json(
      { error: 'Order update failed. Please contact support.' },
      { status: 500 }
    );
  }

  // ── 8. DECREMENT STOCK FOR EACH ITEM ──
  for (const item of orderData.items) {
    try {
      const productRef = adminDb.collection('products').doc(item.productId);
      await adminDb.runTransaction(async (tx) => {
        const prodDoc = await tx.get(productRef);
        if (!prodDoc.exists) return;
        const currentStock = prodDoc.data()!.stock || 0;
        const newStock = Math.max(0, currentStock - item.quantity);
        tx.update(productRef, {
          stock: newStock,
          updatedAt: Timestamp.now(),
        });
      });
    } catch (err) {
      // Log stock error but don't fail the payment response
      console.error(
        `[Stock] Failed to decrement stock for product ${item.productId}:`,
        err
      );
    }
  }

  // ── 9. SEND EMAILS (non-blocking — failures don't affect response) ──
  const fullOrderData = {
    ...orderData,
    id: orderId,
    razorpayPaymentId: razorpay_payment_id,
    status: 'confirmed',
    paymentStatus: 'paid',
  };

  Promise.allSettled([
    sendOrderConfirmationToCustomer(fullOrderData),
    sendNewOrderNotificationToAdmin(fullOrderData),
  ]).then((results) => {
    results.forEach((result, i) => {
      if (result.status === 'rejected') {
        console.error(
          `[Email] Failed to send email ${i === 0 ? 'to customer' : 'to admin'}:`,
          result.reason
        );
      }
    });
  });

  // ── 10. RETURN SUCCESS ──
  return Response.json({ success: true, orderId });
}
