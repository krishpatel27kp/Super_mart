import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import OrdersClient from '@/components/account/OrdersClient';

export const dynamic = 'force-dynamic';

export default async function MyOrdersPage() {
  // ── 1. AUTHENTICATE CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) redirect('/auth/login?redirect=/account/orders');

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/auth/login?redirect=/account/orders');
  }

  const uid = decoded.uid;

  // ── 2. FETCH ORDERS FILTERED BY USER ID ──
  let orders: any[] = [];
  let indexError: string | null = null;

  try {
    const snapshot = await adminDb
      .collection('orders')
      .where('userId', '==', uid)
      .get();

    orders = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id,
        // Convert Timestamps to plain string types for safe RSC serialization
        createdAt: data.createdAt?.toDate?.()?.toISOString() || new Date(data.createdAt || Date.now()).toISOString(),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || new Date(data.updatedAt || Date.now()).toISOString(),
        paidAt: data.paidAt?.toDate?.()?.toISOString() || null,
      };
    });

    // Sort in-memory (createdAt descending) to avoid needing a Firestore composite index
    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (err: any) {
    console.error('[OrdersPage] Firestore query failed:', err);
    indexError = err.message || String(err);
  }

  return (
    <div className="space-y-6">
      {/* Heading Row */}
      <div className="flex justify-between items-center pb-2">
        <h1 className="font-display text-[24px] font-extrabold text-[#1A1A1A]">
          My Orders
        </h1>
        {!indexError && (
          <span className="font-mono text-[12px] text-[#78786C] bg-white border border-[#EEEEEE] rounded-full px-3 py-1 shadow-sm font-semibold">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        )}
      </div>

      {/* Index Build Error Handler */}
      {indexError ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-amber-900 space-y-3 font-sans">
          <h3 className="font-bold text-[16px]">Firestore Index Required</h3>
          <p className="text-[14px] leading-relaxed">
            This page queries orders sorted by creation date. Firestore requires a composite index to run this query.
          </p>
          <div className="bg-white/60 p-3 rounded font-mono text-[11px] break-all border border-amber-300/50">
            {indexError}
          </div>
          <p className="text-[13px] text-amber-700">
            If you are running locally, click the link in the error above inside your terminal logs to build the required index.
          </p>
        </div>
      ) : (
        /* Client Controller Wrapper */
        <OrdersClient initialOrders={orders} />
      )}
    </div>
  );
}
