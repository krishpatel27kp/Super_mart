'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useCustomerAuth } from '@/store/customerAuthStore';

export default function CartDrawer() {
  const router = useRouter();
  const { isLoggedIn } = useCustomerAuth();

  const items = useCartStore(state => state.items);
  const isDrawerOpen = useCartStore(state => state.isDrawerOpen);
  const closeDrawer = useCartStore(state => state.closeDrawer);
  const removeFromCart = useCartStore(state => state.removeFromCart);
  const updateQuantity = useCartStore(state => state.updateQuantity);

  // Derive totals from items to avoid getServerSnapshot infinite loop
  const totalItems = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const totalSavings = useMemo(() => items.reduce((s, i) => s + Math.max(0, i.mrp - i.price) * i.quantity, 0), [items]);

  // Prevent SSR hydration mismatch for localstorage persisted store
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleCheckout = () => {
    closeDrawer();
    if (isLoggedIn) {
      router.push('/checkout');
    } else {
      router.push('/auth/login?redirect=/checkout');
    }
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <React.Fragment key="cart-drawer-wrapper">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black z-[290] cursor-pointer"
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-[380px] bg-white z-[300] shadow-2xl flex flex-col font-sans"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 px-5 border-b border-[#EEEEEE] flex-shrink-0">
              <div>
                <h2 className="font-display text-[18px] font-bold text-[#1A1A1A]">My Cart</h2>
                <span className="text-[13px] text-muted-foreground font-medium">{totalItems} {totalItems === 1 ? 'item' : 'items'}</span>
              </div>
              <button
                onClick={closeDrawer}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-[#78786C] transition-colors"
                aria-label="Close cart drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Item List */}
            <div className="flex-1 overflow-y-auto px-5 py-2 divide-y divide-[#F5F5F5]">
              {items.length > 0 ? (
                items.map((item) => {
                  const hasDiscount = item.mrp > item.price;
                  return (
                    <div key={item.productId} className="flex gap-3 py-4">
                      {/* LEFT: Product image */}
                      <div className="relative w-[72px] h-[72px] bg-white border border-[#EEEEEE] rounded-md overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-contain p-1"
                            sizes="72px"
                          />
                        ) : (
                          <ShoppingBag className="w-6 h-6 text-slate-200" />
                        )}
                      </div>

                      {/* RIGHT: Meta Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-bold mb-0.5">
                            {item.brand}
                          </p>
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeDrawer}
                            className="block text-[13px] text-[#2C2C24] font-medium leading-tight line-clamp-2 hover:text-[#2E7D32] transition-colors"
                          >
                            {item.name}
                          </Link>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-display text-[15px] font-extrabold text-[#2C2C24]">
                              ₹{(item.price ?? 0).toLocaleString('en-IN')}
                            </span>
                            {hasDiscount && (
                              <span className="text-[12px] text-muted-foreground line-through">
                                ₹{(item.mrp ?? item.price ?? 0).toLocaleString('en-IN')}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Quantity controls and delete */}
                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-[#EEEEEE] rounded bg-white h-7">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center bg-[#F5F5F5] hover:bg-[#EAEAEA] transition-colors text-sm font-bold"
                            >
                              −
                            </button>
                            <span className="w-9 text-center font-mono text-[13px] font-semibold text-[#1A1A1A] flex items-center justify-center h-full">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center bg-[#F5F5F5] hover:bg-[#EAEAEA] transition-colors text-sm font-bold"
                              disabled={item.quantity >= Math.min(item.stock, 10)}
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="text-[11px] text-[#C62828] font-bold hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Empty state */
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-16 h-16 bg-[#F5F5F5] rounded-full flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-[#BDBDBD]" />
                  </div>
                  <h3 className="font-display text-[16px] font-bold text-[#1A1A1A]">Your cart is empty</h3>
                  <p className="text-[13px] text-muted-foreground mt-1 max-w-[200px]">Looks like you haven't added anything to your cart yet.</p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="inline-flex items-center justify-center border-2 border-[#2E7D32] text-[#2E7D32] hover:bg-[#2E7D32] hover:text-white transition-all font-display text-[14px] font-bold rounded-lg px-5 py-2 mt-6"
                  >
                    Continue Shopping
                  </Link>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#EEEEEE] p-4 px-5 bg-slate-50/50 flex-shrink-0">
                {/* Savings Banner */}
                {totalSavings > 0 && (
                  <div className="bg-[#E8F5E9] rounded-lg p-2 px-3 mb-3 flex items-center justify-center text-center">
                    <span className="text-[13px] font-semibold text-[#2E7D32]">
                      🎉 You save ₹{(totalSavings ?? 0).toLocaleString('en-IN')} on this order
                    </span>
                  </div>
                )}

                {/* Subtotal */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[14px] text-muted-foreground font-medium">Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                  <span className="font-display text-[16px] font-extrabold text-[#1A1A1A]">
                    ₹{(subtotal ?? 0).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Checkout CTA */}
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full h-[50px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[15px] font-bold rounded-lg transition-colors flex items-center justify-center shadow-md shadow-green-900/10"
                >
                  Proceed to Checkout
                </button>

                {/* View Cart + Continue Shopping links */}
                <div className="flex items-center justify-center gap-4 mt-3">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="text-[13px] text-[#2E7D32] hover:text-[#1B5E20] font-bold transition-colors"
                  >
                    View Full Cart
                  </Link>
                  <span className="text-[#DDD]">|</span>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="text-[13px] text-muted-foreground hover:text-[#2E7D32] font-semibold transition-colors"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </React.Fragment>
      )}
    </AnimatePresence>
  );
}
