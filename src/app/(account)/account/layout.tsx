import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PageWrapper from '@/components/layout/PageWrapper';
import AccountSidebar from '@/components/account/AccountSidebar';
import { getSiteSettings } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';

const getCachedSettings = unstable_cache(
  async () => getSiteSettings(),
  ['site-settings'],
  { revalidate: 600 }
);

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ── 1. VERIFY CUSTOMER SESSION SERVER-SIDE ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) redirect('/auth/login?redirect=/account/orders');

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/auth/login?redirect=/account/orders');
  }

  // ── 2. FETCH USER PROFILE FROM FIRESTORE ──
  let userProfile: any = {};
  try {
    const userDoc = await adminDb.collection('users').doc(decoded.uid).get();
    if (userDoc.exists) {
      userProfile = userDoc.data() || {};
    }
  } catch (err) {
    console.error('[AccountLayout] Failed to fetch user profile:', err);
  }

  const userName = userProfile.name || decoded.name || 'User';
  const userEmail = userProfile.email || decoded.email || '';
  const userPhoto = userProfile.photoURL || decoded.picture || null;

  // ── 3. FETCH SITE SETTINGS FOR NAVBAR/FOOTER ──
  let settings: any;
  try {
    settings = await getCachedSettings();
  } catch (error) {
    settings = {
      phone: '',
      contactEmail: '',
      location: '',
      minOrderQtyGlobal: 100,
    };
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5]">
      <Navbar settings={settings} />
      
      <PageWrapper>
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-28 pb-12">
          {/* Responsive Layout Grid: Desktop 2-column, Mobile 1-column */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* Account Sidebar — Desktop left, Mobile horizontal tab strip */}
            <AccountSidebar
              uid={decoded.uid}
              name={userName}
              email={userEmail}
              photoURL={userPhoto}
            />
            
            {/* Content Area */}
            <main className="flex-1 w-full">
              {children}
            </main>
            
          </div>
        </div>
      </PageWrapper>

      <Footer settings={settings} />
    </div>
  );
}
