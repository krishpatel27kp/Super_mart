'use client';

import { create } from 'zustand';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

type CustomerUser = {
  uid: string;
  name: string | null;
  email: string | null;
  photoURL: string | null;
};

type CustomerAuthStore = {
  user: CustomerUser | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  setUser: (user: CustomerUser | null) => void;
  initializeAuth: () => () => void;
  logout: () => Promise<void>;
};

export const useCustomerAuth = create<CustomerAuthStore>((set) => ({
  user: null,
  isLoading: true,
  isLoggedIn: false,

  setUser: (user) => set({ user, isLoggedIn: !!user, isLoading: false }),

  initializeAuth: () => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        set({
          user: {
            uid: firebaseUser.uid,
            name: firebaseUser.displayName,
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
          },
          isLoggedIn: true,
          isLoading: false,
        });
      } else {
        set({ user: null, isLoggedIn: false, isLoading: false });
      }
    });
    return unsubscribe;
  },

  logout: async () => {
    try {
      await fetch('/api/auth/customer-logout', { method: 'POST' });
    } catch (e) {
      console.error('Failed to clear session cookie', e);
    }
    await signOut(auth);
    set({ user: null, isLoggedIn: false });
  },
}));
