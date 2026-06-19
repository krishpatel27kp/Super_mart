import { adminDb } from '@/lib/firebase-admin';
import AdminHeader from '@/components/admin/AdminHeader';
import ProductsClient from './products-client';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  let products: any[] = [];

  try {
    const snap = await adminDb.collection('products').orderBy('createdAt', 'desc').get();
    products = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id: doc.id,
        ...d,
        createdAt: d.createdAt?.toDate?.()?.toISOString() ?? null,
        updatedAt: d.updatedAt?.toDate?.()?.toISOString() ?? null,
      };
    });
  } catch (error) {
    console.error('[Admin Products] Fetch failed:', error);
  }

  return (
    <>
      <AdminHeader title="Products" />
      <div className="p-6 lg:p-8">
        <ProductsClient initialProducts={products} />
      </div>
    </>
  );
}
