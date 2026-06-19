import { adminDb } from '@/lib/firebase-admin';
import AdminHeader from '@/components/admin/AdminHeader';
import SettingsClient from '@/components/admin/settings/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  let settings: any = {};

  try {
    const doc = await adminDb.collection('settings').doc('site').get();
    if (doc.exists) {
      const raw = doc.data()!;
      // Convert Firestore Timestamps to plain strings so they can cross
      // the Server → Client component boundary
      settings = {
        ...raw,
        updatedAt: raw.updatedAt?.toDate?.()?.toISOString?.() ?? null,
        createdAt: raw.createdAt?.toDate?.()?.toISOString?.() ?? null,
      };
    }
  } catch (error) {
    console.error('[Admin Settings] Failed to fetch:', error);
  }

  // Get admin email from env for the Admin Account section
  const adminEmail = process.env.ADMIN_EMAIL || '';

  return (
    <>
      <AdminHeader title="Settings" />
      <div className="p-6 lg:p-8">
        <SettingsClient settings={settings} adminAccountEmail={adminEmail} />
      </div>
    </>
  );
}
