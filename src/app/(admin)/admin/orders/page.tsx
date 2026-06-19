import { adminDb } from '@/lib/firebase-admin';
import AdminHeader from '@/components/admin/AdminHeader';
import OrdersClient from '@/components/admin/orders/OrdersClient';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  let orders: any[] = [];

  try {
    const snap = await adminDb.collection('orders').orderBy('createdAt', 'desc').get();
    orders = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? d.createdAt ?? null,
        updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? d.updatedAt ?? null,
        paidAt: d.paidAt?.toDate?.()?.toISOString() ?? d.paidAt ?? null,
      };
    });
  } catch (error) {
    console.error('[Admin Orders] Failed to fetch:', error);
  }

  return (
    <>
      <AdminHeader title="Orders" />
      <div className="p-6 lg:p-8">
        <OrdersClient orders={orders} />
      </div>
    </>
  );
}
