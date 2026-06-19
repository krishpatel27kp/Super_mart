'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, Search, Package, User, MapPin, LogOut } from 'lucide-react';
import { useCustomerAuth } from '@/store/customerAuthStore';
import { useCartStore } from '@/store/cartStore';

const NAV_LINKS = [
  { name: 'Products', href: '/products' },
  { name: 'Categories', href: '/products?category=all' },
  { name: 'About', href: '/about' },
  { name: 'Contact', href: '/contact' },
];

interface NavbarProps {
  settings: any;
}

export default function Navbar({ settings }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoggedIn } = useCustomerAuth();

  const cartItems = useCartStore(state => state.items);
  const openCartDrawer = useCartStore(state => state.openDrawer);

  // Derive totalItems to avoid getServerSnapshot infinite loop
  const totalItems = useMemo(() => cartItems.reduce((s, i) => s + i.quantity, 0), [cartItems]);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ── Scroll listener ───────────────────────────────────────────────────
  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // ── Close mobile menu on route change ────────────────────────────────
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
  }, [pathname]);

  // ── Close dropdown on outside click + Escape ─────────────────────────
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // ── Auto-focus search when opened ────────────────────────────────────
  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push('/products?search=' + encodeURIComponent(searchQuery.trim()));
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    await useCustomerAuth.getState().logout();
    router.push('/');
    router.refresh();
  };

  // ── Avatar helpers ────────────────────────────────────────────────────
  const getInitial = () => {
    if (user?.name) return user.name.charAt(0).toUpperCase();
    if (user?.email) return user.email.charAt(0).toUpperCase();
    return 'U';
  };

  return (
    <>
      {/* ── Floating Pill Navbar ── */}
      <header className="fixed top-4 left-0 right-0 z-50 px-4 sm:px-6">
        <div
          className={`mx-auto max-w-[1100px] flex items-center justify-between h-[64px] px-5 sm:px-8 rounded-full transition-all duration-500 ${
            scrolled || isMobileMenuOpen
              ? 'bg-white/75 backdrop-blur-md border border-[#DED8CF]/50 shadow-[0_4px_20px_-2px_rgba(93,112,82,0.12)]'
              : 'bg-white/60 backdrop-blur-sm border border-[#DED8CF]/30 shadow-[0_2px_12px_-2px_rgba(93,112,82,0.08)]'
          }`}
        >
          {/* LEFT: Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-9 h-9 bg-[#EAF0E6] rounded-full flex items-center justify-center shadow-[0_4px_12px_-2px_rgba(93,112,82,0.15)] group-hover:scale-110 transition-transform duration-500">
              <ShoppingBag className="w-4 h-4 text-[#5D7052]" />
            </div>
            <span className="font-display text-[20px] font-bold text-[#2C2C24] tracking-tight">
              Super Mart
            </span>
          </Link>

          {/* CENTER: Navigation (Desktop) */}
          <nav className="hidden md:flex items-center gap-8 lg:gap-10">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href.split('?')[0]));
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`font-body text-[13px] font-semibold transition-all duration-300 relative group py-1 ${
                    isActive ? 'text-[#5D7052]' : 'text-[#78786C] hover:text-[#5D7052]'
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#5D7052] rounded-full transition-all duration-500 ${
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* RIGHT: CTAs */}
          <div className="flex items-center gap-3">

            {/* Search bar */}
            <div className="hidden sm:flex items-center gap-2">
              <AnimatePresence>
                {isSearchOpen && (
                  <motion.form
                    key="search-bar"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 260, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    onSubmit={handleSearchSubmit}
                    className="overflow-hidden"
                  >
                    <input
                      ref={searchInputRef}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onBlur={() => { if (!searchQuery) setIsSearchOpen(false); }}
                      placeholder="Search products, brands and more..."
                      className="w-full h-9 px-4 bg-white border border-[#DED8CF] rounded-full text-[13px] text-[#2C2C24] font-sans focus:outline-none focus:border-[#5D7052] transition-colors"
                    />
                  </motion.form>
                )}
              </AnimatePresence>
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="w-9 h-9 flex items-center justify-center rounded-full text-[#78786C] hover:text-[#5D7052] hover:bg-[#EAF0E6] transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Cart */}
            <button
              onClick={openCartDrawer}
              className="relative w-9 h-9 flex items-center justify-center rounded-full text-[#78786C] hover:text-[#5D7052] hover:bg-[#EAF0E6] transition-colors"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {mounted && totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-[18px] h-[18px] bg-red-500 text-white text-[11px] font-bold rounded-full flex items-center justify-center font-mono leading-none">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {/* Account: Login or Avatar */}
            {!isLoggedIn ? (
              <Link
                href="/auth/login"
                className="hidden sm:flex items-center justify-center px-4 py-[7px] border-[1.5px] border-[#2E7D32] text-[#2E7D32] text-[13px] font-semibold rounded-[6px] hover:bg-[#2E7D32] hover:text-white transition-colors font-display whitespace-nowrap"
              >
                Sign In
              </Link>
            ) : (
              <div className="hidden sm:block relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center ring-2 ring-[#EAF0E6] hover:ring-[#5D7052] transition-all duration-200"
                  aria-label="Account menu"
                >
                  {user?.photoURL ? (
                    <Image
                      src={user.photoURL}
                      alt={user.name || 'User'}
                      width={32}
                      height={32}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#2E7D32] flex items-center justify-center">
                      <span className="font-display text-[14px] font-bold text-white leading-none">
                        {getInitial()}
                      </span>
                    </div>
                  )}
                </button>

                {/* Dropdown */}
                <AnimatePresence>
                  {isDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-11 right-0 min-w-[200px] bg-white border border-[#EEEEEE] rounded-[8px] shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden z-50"
                    >
                      {/* Header */}
                      <div className="px-4 py-3 border-b border-[#EEEEEE]">
                        <p className="font-sans text-[14px] font-medium text-[#2C2C24] truncate">{user?.name}</p>
                        <p className="font-sans text-[12px] text-[#78786C] truncate">{user?.email}</p>
                      </div>

                      {/* Items */}
                      {[
                        { icon: <Package className="w-4 h-4" />, label: 'My Orders', href: '/account/orders' },
                        { icon: <User className="w-4 h-4" />, label: 'My Account', href: '/account' },
                        { icon: <MapPin className="w-4 h-4" />, label: 'Saved Addresses', href: '/account/addresses' },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-3 px-4 py-[10px] text-[14px] font-sans text-[#2C2C24] hover:bg-[#F5F5F5] transition-colors"
                          onClick={() => setIsDropdownOpen(false)}
                        >
                          <span className="text-[#78786C]">{item.icon}</span>
                          {item.label}
                        </Link>
                      ))}

                      <div className="h-[1px] bg-[#EEEEEE] my-1" />

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-[10px] text-[14px] font-sans text-[#C62828] hover:bg-[#F5F5F5] transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Mobile Nav Toggle */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-full bg-[#EAF0E6] text-[#5D7052] hover:bg-[#C2CEBC] transition-colors duration-300"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile Menu ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="fixed left-0 top-0 bottom-0 z-[100] w-[300px] bg-[#FDFCF8] flex flex-col shadow-[4px_0_30px_rgba(0,0,0,0.12)] overflow-y-auto"
            >
              {/* Drawer Header */}
              <div className="flex justify-between items-center px-6 py-5 border-b border-[#DED8CF]/40">
                <Link href="/" className="flex items-center gap-3" onClick={() => setIsMobileMenuOpen(false)}>
                  <div className="w-8 h-8 bg-[#EAF0E6] rounded-full flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 text-[#5D7052]" />
                  </div>
                  <span className="font-display text-[18px] font-bold text-[#2C2C24]">Super Mart</span>
                </Link>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-9 h-9 flex items-center justify-center rounded-full bg-[#F0EBE5] text-[#78786C] hover:bg-[#E6DCCD] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User info (if logged in) */}
              {isLoggedIn && user && (
                <div className="flex items-center gap-4 px-6 py-5 border-b border-[#DED8CF]/40 bg-[#EAF0E6]/40">
                  <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
                    {user.photoURL ? (
                      <Image src={user.photoURL} alt={user.name || 'User'} width={40} height={40} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-[#2E7D32] flex items-center justify-center">
                        <span className="font-display text-[16px] font-bold text-white">{getInitial()}</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-sans text-[14px] font-semibold text-[#2C2C24] truncate">{user.name}</p>
                    <p className="font-sans text-[12px] text-[#78786C] truncate">{user.email}</p>
                  </div>
                </div>
              )}

              {/* Nav links */}
              <nav className="flex flex-col px-3 pt-4">
                {NAV_LINKS.map((link, i) => {
                  const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href.split('?')[0]));
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <Link
                        href={link.href}
                        className={`flex items-center px-4 py-3 rounded-xl font-display text-[16px] font-semibold transition-colors ${
                          isActive ? 'text-[#5D7052] bg-[#EAF0E6]' : 'text-[#2C2C24] hover:bg-[#F0EBE5]'
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  );
                })}

                {isLoggedIn && (
                  <Link
                    href="/account/orders"
                    className="flex items-center gap-3 px-4 py-3 rounded-xl font-sans text-[15px] text-[#2C2C24] hover:bg-[#F0EBE5] transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Package className="w-4 h-4 text-[#78786C]" />
                    My Orders
                  </Link>
                )}
              </nav>

              {/* Footer actions */}
              <div className="mt-auto px-6 pb-8 pt-4 border-t border-[#DED8CF]/40">
                {!isLoggedIn ? (
                  <Link
                    href="/auth/login"
                    className="flex items-center justify-center w-full h-12 border-[1.5px] border-[#2E7D32] text-[#2E7D32] font-display text-[15px] font-semibold rounded-xl hover:bg-[#2E7D32] hover:text-white transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                ) : (
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 text-[#C62828] font-sans text-[15px] font-semibold hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
