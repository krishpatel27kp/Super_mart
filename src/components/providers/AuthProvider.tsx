'use client';

import { useEffect } from 'react';
import { useCustomerAuth } from '@/store/customerAuthStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const unsub = useCustomerAuth.getState().initializeAuth();
    return unsub;
  }, []);

  return <>{children}</>;
}
