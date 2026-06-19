import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { adminAuth } from '@/lib/firebase-admin';

export async function POST(request: NextRequest) {
  try {
    const { idToken } = await request.json();

    if (!idToken) {
      return Response.json({ error: 'Missing idToken' }, { status: 400 });
    }

    // Verify token using Firebase Admin
    const decoded = await adminAuth.verifyIdToken(idToken);

    // We no longer block the admin email because customer_session and admin_session are separate cookies.
    // The admin can shop as a customer.

    // Create session cookie (14 days max allowed by Firebase)
    const expiresIn = 60 * 60 * 24 * 14 * 1000;
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    const cookieStore = await cookies();
    cookieStore.set('customer_session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // Allow OAuth redirects
      maxAge: 60 * 60 * 24 * 14, // 14 days in seconds
      path: '/',
    });

    return Response.json({ success: true });
  } catch (error: any) {
    console.error('[Customer Session Error]', error);
    return Response.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
