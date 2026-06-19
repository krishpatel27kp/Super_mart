import { adminDb } from '@/lib/firebase-admin';
import AdminHeader from '@/components/admin/AdminHeader';
import CancellationsClient from './cancellations-client';

export const dynamic = 'force-dynamic';

export default async function AdminCancellationsPage() {
  let cancelledOrders: any[] = [];

  try {
    const snap = await adminDb.collection('orders')
      .where('status', 'in', ['cancellation_requested', 'cancelled'])
      .get();
      
    cancelledOrders = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? d.createdAt ?? null,
        updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? d.updatedAt ?? null,
        paidAt: d.paidAt?.toDate?.()?.toISOString() ?? d.paidAt ?? null,
      };
    }).sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  } catch (error) {
    console.error('[Admin Cancellations] Fetch failed:', error);
  }

  return (
    <>
      <AdminHeader title="Cancellation Requests" />
      <div className="p-6 lg:p-8">
        <CancellationsClient orders={cancelledOrders} />
      </div>
    </>
  );
}
