'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ShoppingBag, Package, Settings, LucideIcon } from 'lucide-react';

const NAV_ITEMS: { name: string; href: string; icon: LucideIcon }[] = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: BarChart3  },
  { name: 'Orders',    href: '/admin/orders',    icon: ShoppingBag },
  { name: 'Products',  href: '/admin/products',  icon: Package     },
  { name: 'Settings',  href: '/admin/settings',  icon: Settings    },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex-1 px-3 py-6 space-y-1">
      {NAV_ITEMS.map(item => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl font-sans text-[14px] transition-all duration-150 ${
              isActive
                ? 'bg-brand-pale text-brand font-semibold shadow-sm'
                : 'text-brand-muted/80 hover:bg-brand-dark/50 hover:text-white'
            }`}
          >
            <item.icon className="w-4 h-4 shrink-0" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}
