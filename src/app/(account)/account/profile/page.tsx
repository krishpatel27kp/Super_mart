import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import ProfileClient from '@/components/account/ProfileClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'My Profile | Super Mart',
    robots: { index: false },
  };
}

export default async function MyProfilePage() {
  // ── 1. AUTHENTICATE CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) redirect('/auth/login?redirect=/account/profile');

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/auth/login?redirect=/account/profile');
  }

  // ── 2. FETCH USER PROFILE FROM FIRESTORE ──
  let userProfile: any = {};
  try {
    const userDoc = await adminDb.collection('users').doc(decoded.uid).get();
    if (userDoc.exists) {
      userProfile = userDoc.data() || {};
    }
  } catch (err) {
    console.error('[ProfilePage] Failed to fetch user profile:', err);
  }

  // ── 3. DETECT IF GOOGLE PROVIDER USER ──
  let isGoogleUser = false;
  try {
    const userRecord = await adminAuth.getUser(decoded.uid);
    isGoogleUser = userRecord.providerData.some((p) => p.providerId === 'google.com');
  } catch (err) {
    console.error('[ProfilePage] Failed to fetch user auth record:', err);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-2">
        <h1 className="font-display text-[24px] font-extrabold text-[#1A1A1A]">
          My Profile
        </h1>
      </div>

      <ProfileClient
        uid={decoded.uid}
        name={userProfile.name || decoded.name || ''}
        email={userProfile.email || decoded.email || ''}
        phone={userProfile.phone || ''}
        photoURL={userProfile.photoURL || decoded.picture || null}
        isGoogleUser={isGoogleUser}
      />
    </div>
  );
}
