'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Loader2 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export default function AdminLogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      // 1. Call server to delete the httpOnly session cookie
      await fetch('/api/admin/auth/logout', { method: 'POST' });

      // 2. Also sign out from Firebase Client SDK
      await signOut(auth);

      // 3. Navigate back to login
      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
      // Force redirect even on error
      router.push('/admin/login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl font-sans text-muted/80 hover:bg-red-500/10 hover:text-red-300 transition-all disabled:opacity-50"
    >
      {isLoading
        ? <Loader2 className="w-4 h-4 animate-spin" />
        : <LogOut className="w-4 h-4" />
      }
      {isLoading ? 'Signing out…' : 'Logout'}
    </button>
  );
}
