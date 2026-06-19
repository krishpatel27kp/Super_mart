import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';
import { sendCancellationOutcomeEmail } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    // 1. Authenticate Admin
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('admin_session')?.value;

    if (!sessionCookie) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let decoded: any;
    try {
      decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    } catch {
      return Response.json({ error: 'Session expired' }, { status: 401 });
    }

    // 2. Parse Body
    const body = await request.json();
    const { orderId, action, adminMessage } = body;

    if (!orderId || !['accept', 'decline'].includes(action)) {
      return Response.json({ error: 'Invalid request payload' }, { status: 400 });
    }

    // 3. Fetch Order
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return Response.json({ error: 'Order not found' }, { status: 404 });
    }

    const orderData = orderDoc.data()!;

    // 4. Update Status based on Action
    // If approved, it is 'cancelled'.
    // If declined, it reverts to 'confirmed' so it goes back into the fulfillment pipeline.
    const newStatus = action === 'accept' ? 'cancelled' : 'confirmed';

    await orderRef.update({
      status: newStatus,
      adminCancellationNote: adminMessage || '',
      updatedAt: Timestamp.now(),
    });

    // 5. Send Outcome Email to Customer
    const updatedOrder = { id: orderId, ...orderData, status: newStatus };
    await sendCancellationOutcomeEmail(updatedOrder, action === 'accept', adminMessage || '');

    return Response.json({ success: true, newStatus });
  } catch (error: any) {
    console.error('[ProcessCancellation] API Error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
