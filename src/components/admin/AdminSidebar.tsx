'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  LayoutGrid,
  ClipboardList,
  Package,
  Settings,
  ExternalLink,
  LogOut,
  Store,
  Menu,
  X,
  XCircle,
  Loader2,
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutGrid    },
  { name: 'Orders',    href: '/admin/orders',    icon: ClipboardList },
  { name: 'Cancellations', href: '/admin/cancellations', icon: XCircle },
  { name: 'Products',  href: '/admin/products',  icon: Package       },
  { name: 'Settings',  href: '/admin/settings',  icon: Settings      },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      await signOut(auth);
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* ── Logo ── */}
      <div className="px-5 py-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
          <Store className="w-5 h-5 text-brand-pale shadow-lg" />
        </div>
        <div>
          <span className="font-display text-[16px] font-extrabold text-white leading-tight block">Super Mart</span>
          <span className="font-body text-[10px] font-bold text-brand-pale uppercase tracking-[0.2em]">Admin Panel</span>
        </div>
      </div>

      {/* ── Navigation ── */}
      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-body text-[14px] font-bold transition-all duration-200 group ${
                isActive
                  ? 'bg-white text-brand shadow-lg shadow-black/10'
                  : 'text-brand-pale hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className={`w-4 h-4 shrink-0 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* ── Bottom ── */}
      <div className="px-3 pb-6 mt-auto">
        <div className="border-t border-white/10 pt-4 space-y-1.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl font-body text-[13px] font-bold text-brand-pale hover:text-white transition-all group"
          >
            <ExternalLink className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            Live Website
          </a>
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl font-body text-[13px] font-bold text-brand-pale hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            {loggingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
            {loggingOut ? 'Signing out…' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:flex w-[240px] bg-brand text-white flex-col shrink-0 h-screen sticky top-0 shadow-xl z-40">
        <SidebarContent />
      </aside>

      {/* ── Mobile hamburger (rendered outside sidebar — parent handles placement) ── */}
      <button
        className="lg:hidden fixed top-3.5 left-4 z-50 p-2 rounded-lg bg-brand text-white shadow-lg"
        onClick={() => setMobileOpen(true)}
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* ── Mobile overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-ink/60 z-50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            {/* Sliding panel */}
            <motion.aside
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
              className="fixed inset-y-0 left-0 w-[240px] bg-brand text-white z-50 lg:hidden shadow-2xl"
            >
              <button
                className="absolute top-4 right-4 text-brand-muted hover:text-white"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
