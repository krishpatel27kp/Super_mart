'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Package, User, MapPin, LogOut } from 'lucide-react';
import { useCustomerAuth } from '@/store/customerAuthStore';

interface AccountSidebarProps {
  name: string;
  email: string;
  photoURL: string | null;
  uid: string;
}

export default function AccountSidebar({ name, email, photoURL }: AccountSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useCustomerAuth(); // backup store logout
  const [imageError, setImageError] = useState(false);

  const links = [
    { label: 'My Orders', href: '/account/orders', icon: Package },
    { label: 'My Profile', href: '/account/profile', icon: User },
    { label: 'My Addresses', href: '/account/addresses', icon: MapPin },
  ];

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/customer-logout', { method: 'POST' });
      logout(); // clear customer auth store state
      router.push('/');
      router.refresh();
    } catch (err) {
      console.error('Failed to log out:', err);
    }
  };

  const initial = name.charAt(0).toUpperCase() || 'U';

  return (
    <>
      {/* ─── DESKTOP SIDEBAR (visible on screen >= 1024px) ─── */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-24 bg-white border border-[#EEEEEE] rounded-lg overflow-hidden shadow-sm">
        
        {/* User Info Card */}
        <div className="p-5 bg-[#F9F9F9] border-b border-[#EEEEEE] flex flex-col items-center text-center">
          <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
            {photoURL && !imageError ? (
              <img
                src={photoURL}
                alt={name}
                className="object-cover w-full h-full"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full bg-[#2E7D32] text-white flex items-center justify-center font-display text-[22px] font-bold">
                {initial}
              </div>
            )}
          </div>
          
          <div className="mt-3 w-full">
            <span className="font-display text-[15px] font-bold text-[#1A1A1A] block truncate">
              {name}
            </span>
            <span className="font-sans text-[12px] text-[#78786C] block truncate max-w-[200px] mx-auto mt-0.5" title={email}>
              {email}
            </span>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="py-2">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2.5 font-sans text-[14px] transition-colors border-l-[3px] ${
                  isActive
                    ? 'bg-[#E8F5E9] text-[#2E7D32] font-semibold border-[#2E7D32]'
                    : 'text-[#424242] border-transparent hover:bg-[#F5F5F5] hover:text-[#1A1A1A]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#2E7D32]' : 'text-[#78786C]'}`} />
                {link.label}
              </Link>
            );
          })}

          <div className="h-[1px] bg-[#EEEEEE] my-1" />

          {/* Sign Out Button */}
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 font-sans text-[14px] text-[#C62828] hover:bg-[#FFF5F5] hover:text-[#7F1D1D] transition-colors border-l-[3px] border-transparent text-left"
          >
            <LogOut className="w-4 h-4 text-[#C62828]" />
            Sign Out
          </button>
        </nav>
      </aside>

      {/* ─── MOBILE TABS (visible on screen < 1024px) ─── */}
      <div className="lg:hidden w-full bg-white border-b border-[#EEEEEE] overflow-x-auto flex flex-row shrink-0 scrollbar-none">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-5 py-3 font-sans text-[13px] font-semibold whitespace-nowrap transition-colors border-b-2 flex-1 text-center ${
                isActive
                  ? 'text-[#2E7D32] border-[#2E7D32]'
                  : 'text-[#78786C] border-transparent hover:text-[#1A1A1A]'
              }`}
            >
              {link.label.replace('My ', '')}
            </Link>
          );
        })}
        <button
          onClick={handleSignOut}
          className="px-5 py-3 font-sans text-[13px] font-semibold whitespace-nowrap text-[#C62828] hover:bg-[#FFF5F5] border-b-2 border-transparent flex-1 text-center"
        >
          Sign Out
        </button>
      </div>
    </>
  );
}
