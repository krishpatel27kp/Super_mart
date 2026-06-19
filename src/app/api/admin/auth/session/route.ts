import { adminAuth } from '@/lib/firebase-admin';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { idToken } = body;

    if (!idToken || typeof idToken !== 'string') {
      return Response.json({ error: 'No token provided' }, { status: 400 });
    }

    // 1. Verify the Firebase ID token using Admin SDK
    console.log('[Session API] Verifying ID token...');
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    console.log('[Session API] Token verified for:', decodedToken.email);

    // 2. Ensure this user is actually the admin — compare against ADMIN_EMAIL
    const adminEmail = process.env.ADMIN_EMAIL;
    console.log('[Session API] Comparing:', decodedToken.email, 'with ADMIN_EMAIL:', adminEmail);
    
    if (decodedToken.email !== adminEmail) {
      console.warn(`[Session API] REJECTED — ${decodedToken.email} ≠ ${adminEmail}`);
      return Response.json({ error: 'Unauthorized — this account is not the admin' }, { status: 403 });
    }

    // 3. Create session cookie — httpOnly so JS cannot read it
    console.log('[Session API] Creating session cookie...');
    const expiresIn = 60 * 60 * 24 * 7 * 1000; // 7 days in milliseconds
    const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

    // 4. Set the cookie on the response
    const cookieStore = await cookies();
    cookieStore.set('admin_session', sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',  // 'strict' can block cookies on localhost redirects
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
      path: '/',
    });

    console.log('[Session API] Session created successfully');
    return Response.json({ success: true });

  } catch (error: any) {
    console.error('[Session API] Error:', error?.message || error);
    return Response.json({ error: 'Authentication failed: ' + (error?.message || 'unknown') }, { status: 401 });
  }
}
