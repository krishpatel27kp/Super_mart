import { cookies } from 'next/headers';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

async function verifyCustomer(): Promise<string | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) return null;
  try {
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function PATCH(request: Request) {
  const uid = await verifyCustomer();
  if (!uid) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request body' }, { status: 400 });
  }

  // Only allow updating safe white-listed fields
  const allowedFields = ['name', 'phone', 'photoURL'];
  const updateData: any = {
    updatedAt: Timestamp.now(),
  };

  let hasUpdates = false;
  allowedFields.forEach((f) => {
    if (body[f] !== undefined) {
      updateData[f] = body[f];
      hasUpdates = true;
    }
  });

  if (!hasUpdates) {
    return Response.json({ error: 'No valid fields provided for update' }, { status: 400 });
  }

  try {
    await adminDb.collection('users').doc(uid).update(updateData);
    return Response.json({ success: true });
  } catch (err: any) {
    console.error('[ProfileAPI] PATCH error:', err);
    return Response.json({ error: 'Failed to update profile details' }, { status: 500 });
  }
}
