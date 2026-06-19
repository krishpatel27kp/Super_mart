import { adminAuth } from '@/lib/firebase-admin';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminSidebar from '@/components/admin/AdminSidebar';
import ToastContainer from '@/components/ui/Toast';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Read the current pathname forwarded by middleware
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') ?? '';
  const isLoginPage = pathname === '/admin/login';

  // ── Login page: render bare (no sidebar, no auth check) ──────────────────
  if (isLoginPage) {
    return <>{children}</>;
  }

  // ── Protected pages: full server-side session verification ────────────────
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('admin_session')?.value;

  if (!sessionCookie) {
    redirect('/admin/login');
  }

  try {
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie!, true);

    if (decodedClaims.email !== process.env.ADMIN_EMAIL) {
      redirect('/admin/login');
    }
  } catch {
    // In Next.js App Router, Server Components cannot modify or delete cookies.
    // Instead of throwing an error, we show a friendly message to the user asking them to sign in again.
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-foam p-4">
        <h1 className="font-serif text-[28px] text-ink mb-3">Session Expired</h1>
        <p className="font-sans text-[15px] text-mist mb-6">Your administrative session is invalid or has expired.</p>
        <a href="/admin/login" className="px-6 py-2.5 bg-forest text-white rounded-full font-sans text-[14px] font-medium hover:bg-leaf transition-colors shadow-sm">
          Return to Login
        </a>
      </div>
    );
  }
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex h-screen bg-foam overflow-hidden">
      {/* Sidebar — handles its own desktop (sticky) and mobile (overlay) states */}
      <AdminSidebar />

      {/* Main content — scrollable */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {children}
      </main>

      {/* Toast notifications — visible across all admin pages */}
      <ToastContainer />
    </div>
  );
}
