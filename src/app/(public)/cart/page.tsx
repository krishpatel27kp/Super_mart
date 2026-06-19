'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Tag,
  ShieldCheck,
  Truck,
  ChevronRight,
  ArrowLeft,
  Bookmark,
  PackageCheck,
} from 'lucide-react';
import { useCartStore, CartItem } from '@/store/cartStore';
import { useCustomerAuth } from '@/store/customerAuthStore';

export default function CartPage() {
  const router = useRouter();
  const { isLoggedIn } = useCustomerAuth();

  const items = useCartStore((s) => s.items);
  const removeFromCart = useCartStore((s) => s.removeFromCart);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const clearCart = useCartStore((s) => s.clearCart);
  const getTotalItems = useCartStore((s) => s.getTotalItems);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTotalSavings = useCartStore((s) => s.getTotalSavings);

  const [mounted, setMounted] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [savedForLater, setSavedForLater] = useState<CartItem[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-[400px] bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  const totalItems = getTotalItems();
  const subtotal = getSubtotal();
  const totalSavings = getTotalSavings();
  const deliveryFee = subtotal >= 499 ? 0 : 40;
  const total = subtotal + deliveryFee;

  const handleCheckout = () => {
    if (isLoggedIn) {
      router.push('/checkout');
    } else {
      router.push('/auth/login?redirect=/checkout');
    }
  };

  const handleSaveForLater = (item: CartItem) => {
    setSavedForLater((prev) => [...prev, item]);
    removeFromCart(item.productId);
  };

  const handleMoveToCart = (item: CartItem) => {
    setSavedForLater((prev) => prev.filter((i) => i.productId !== item.productId));
    // Re-add to cart via the store
    useCartStore.getState().addToCart({
      id: item.productId,
      slug: item.slug,
      name: item.name,
      brand: item.brand,
      images: [item.image],
      price: item.price,
      mrp: item.mrp,
      stock: item.stock,
      description: '',
      category: '',
      tags: [],
      rating: 0,
      reviewCount: 0,
      specifications: [],
      highlights: [],
      deliveryDays: 5,
      returnDays: 7,
      isFeatured: false,
      isVisible: true,
      createdAt: null,
      updatedAt: null,
    }, item.quantity);
  };

  const handleApplyCoupon = () => {
    if (couponCode.trim().toUpperCase() === 'SAVE10') {
      setCouponApplied(true);
    }
  };

  // ── Empty Cart ──────────────────────────────────────────────────────
  if (items.length === 0 && savedForLater.length === 0) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16 flex items-start justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-2xl shadow-sm border border-[#EEEEEE] p-12 text-center max-w-[480px] w-full mx-4 mt-10"
        >
          <div className="w-24 h-24 mx-auto bg-gradient-to-br from-[#F5F5F5] to-[#EEEEEE] rounded-full flex items-center justify-center mb-6">
            <ShoppingBag className="w-11 h-11 text-[#BDBDBD]" />
          </div>
          <h1 className="font-display text-[24px] font-bold text-[#1A1A1A] mb-2">
            Your cart is empty
          </h1>
          <p className="text-[15px] text-[#78786C] leading-relaxed max-w-[300px] mx-auto mb-8">
            Looks like you haven't added anything to your cart yet. Browse our products and find something you love!
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[15px] font-bold rounded-xl px-8 py-3.5 transition-colors shadow-md shadow-green-900/10"
          >
            <ShoppingBag className="w-4 h-4" />
            Continue Shopping
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6">

        {/* Breadcrumb */}
        <nav className="text-[12px] font-sans text-[#78786C] mb-4 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#2E7D32] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#1A1A1A] font-medium">Shopping Cart</span>
        </nav>

        {/* Heading */}
        <div className="flex items-baseline gap-3 mb-6">
          <h1 className="font-display text-[28px] font-extrabold text-[#1A1A1A]">
            Shopping Cart
          </h1>
          <span className="text-[15px] text-[#78786C] font-sans">
            ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </span>
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">

          {/* ═══ LEFT: Cart Items ═══ */}
          <div className="space-y-4">

            {/* Cart items list */}
            {items.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
                {/* List header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-[#F5F5F5]">
                  <span className="font-display text-[14px] font-bold text-[#1A1A1A] uppercase tracking-wide">
                    Cart Items
                  </span>
                  {items.length > 1 && (
                    <button
                      onClick={clearCart}
                      className="text-[12px] font-semibold text-[#C62828] hover:underline transition-colors"
                    >
                      Remove All
                    </button>
                  )}
                </div>

                {/* Items */}
                <div className="divide-y divide-[#F5F5F5]">
                  <AnimatePresence>
                    {items.map((item) => (
                      <CartItemCard
                        key={item.productId}
                        item={item}
                        onUpdateQuantity={updateQuantity}
                        onRemove={removeFromCart}
                        onSaveForLater={handleSaveForLater}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Saved for Later */}
            {savedForLater.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-6 py-4 border-b border-[#F5F5F5]">
                  <Bookmark className="w-4 h-4 text-[#78786C]" />
                  <span className="font-display text-[14px] font-bold text-[#1A1A1A] uppercase tracking-wide">
                    Saved for Later ({savedForLater.length})
                  </span>
                </div>
                <div className="divide-y divide-[#F5F5F5]">
                  {savedForLater.map((item) => (
                    <SavedItemCard
                      key={item.productId}
                      item={item}
                      onMoveToCart={handleMoveToCart}
                      onRemove={() => setSavedForLater((prev) => prev.filter((i) => i.productId !== item.productId))}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Continue shopping */}
            <Link
              href="/products"
              className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#2E7D32] hover:text-[#1B5E20] transition-colors py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Continue Shopping
            </Link>
          </div>

          {/* ═══ RIGHT: Price Summary ═══ */}
          {items.length > 0 && (
            <div className="lg:sticky lg:top-[100px] space-y-4">

              {/* Coupon */}
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="w-4 h-4 text-[#78786C]" />
                  <span className="font-display text-[13px] font-bold text-[#1A1A1A] uppercase tracking-wide">
                    Apply Coupon
                  </span>
                </div>
                {couponApplied ? (
                  <div className="flex items-center justify-between bg-[#E8F5E9] rounded-lg px-4 py-3">
                    <div className="flex items-center gap-2">
                      <PackageCheck className="w-4 h-4 text-[#2E7D32]" />
                      <span className="text-[13px] font-semibold text-[#2E7D32]">SAVE10 applied!</span>
                    </div>
                    <button
                      onClick={() => { setCouponApplied(false); setCouponCode(''); }}
                      className="text-[12px] font-bold text-[#C62828]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="flex-1 h-10 px-4 bg-[#F5F5F5] border border-[#EEEEEE] rounded-lg text-[13px] font-sans text-[#1A1A1A] focus:outline-none focus:border-[#2E7D32] transition-colors"
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={!couponCode.trim()}
                      className="h-10 px-5 bg-[#2E7D32] text-white text-[13px] font-bold rounded-lg hover:bg-[#1B5E20] transition-colors disabled:opacity-40 disabled:cursor-not-allowed font-display"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Price Details */}
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-5">
                <h3 className="font-display text-[13px] font-bold text-[#1A1A1A] uppercase tracking-wide mb-4 pb-3 border-b border-[#F5F5F5]">
                  Price Details
                </h3>

                <div className="space-y-3 text-[14px] font-sans">
                  {/* Price row */}
                  <div className="flex justify-between">
                    <span className="text-[#555]">Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                    <span className="text-[#1A1A1A] font-medium">₹{(subtotal + totalSavings).toLocaleString('en-IN')}</span>
                  </div>

                  {/* Discount */}
                  {totalSavings > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#555]">Discount</span>
                      <span className="text-[#2E7D32] font-semibold">−₹{totalSavings.toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {/* Coupon Discount */}
                  {couponApplied && (
                    <div className="flex justify-between">
                      <span className="text-[#555]">Coupon (SAVE10)</span>
                      <span className="text-[#2E7D32] font-semibold">−₹{Math.round(subtotal * 0.1).toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {/* Delivery */}
                  <div className="flex justify-between">
                    <span className="text-[#555]">Delivery</span>
                    {deliveryFee === 0 ? (
                      <span className="text-[#2E7D32] font-semibold">FREE</span>
                    ) : (
                      <span className="text-[#1A1A1A] font-medium">₹{deliveryFee}</span>
                    )}
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-4 mt-4 border-t-2 border-dashed border-[#EEEEEE]">
                  <span className="font-display text-[16px] font-bold text-[#1A1A1A]">Total Amount</span>
                  <span className="font-display text-[20px] font-extrabold text-[#1A1A1A]">
                    ₹{(couponApplied ? total - Math.round(subtotal * 0.1) : total).toLocaleString('en-IN')}
                  </span>
                </div>

                {/* Savings */}
                {totalSavings > 0 && (
                  <div className="mt-3 bg-[#E8F5E9] rounded-lg px-4 py-2.5 text-center">
                    <span className="text-[13px] font-semibold text-[#2E7D32]">
                      🎉 You will save ₹{(totalSavings + (couponApplied ? Math.round(subtotal * 0.1) : 0)).toLocaleString('en-IN')} on this order
                    </span>
                  </div>
                )}

                {/* CTA */}
                <button
                  onClick={handleCheckout}
                  className="w-full h-[52px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[15px] font-bold rounded-xl transition-colors mt-5 shadow-md shadow-green-900/10 flex items-center justify-center gap-2"
                >
                  Place Order
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Free delivery info */}
                {subtotal < 499 && (
                  <p className="text-[12px] text-[#78786C] text-center mt-3 font-sans">
                    Add ₹{(499 - subtotal).toLocaleString('en-IN')} more for <span className="font-semibold text-[#2E7D32]">FREE delivery</span>
                  </p>
                )}
              </div>

              {/* Trust badges */}
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-5 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#1A1A1A]">Secure Checkout</p>
                    <p className="text-[11px] text-[#78786C]">SSL Encrypted & Safe Payments</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#E3F2FD] flex items-center justify-center flex-shrink-0">
                    <Truck className="w-4 h-4 text-[#1565C0]" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-[#1A1A1A]">Free Delivery</p>
                    <p className="text-[11px] text-[#78786C]">On orders above ₹499</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Cart Item Card ────────────────────────────────────────────────────────────

function CartItemCard({
  item,
  onUpdateQuantity,
  onRemove,
  onSaveForLater,
}: {
  item: CartItem;
  onUpdateQuantity: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
  onSaveForLater: (item: CartItem) => void;
}) {
  const hasDiscount = item.mrp > item.price;
  const discountPct = hasDiscount
    ? Math.round(((item.mrp - item.price) / item.mrp) * 100)
    : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -60 }}
      transition={{ duration: 0.25 }}
      className="flex gap-4 p-5 sm:p-6 hover:bg-[#FAFAFA] transition-colors"
    >
      {/* Image */}
      <Link
        href={`/products/${item.slug}`}
        className="relative w-[100px] h-[100px] sm:w-[110px] sm:h-[110px] bg-white border border-[#EEEEEE] rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center group"
      >
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
            sizes="110px"
          />
        ) : (
          <ShoppingBag className="w-8 h-8 text-[#BDBDBD]" />
        )}

        {hasDiscount && (
          <span className="absolute top-1.5 left-1.5 bg-[#C62828] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
            {discountPct}% OFF
          </span>
        )}
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <p className="text-[10px] text-[#78786C] uppercase tracking-[0.08em] font-bold mb-0.5">{item.brand}</p>
          <Link
            href={`/products/${item.slug}`}
            className="block text-[14px] sm:text-[15px] text-[#1A1A1A] font-semibold leading-snug line-clamp-2 hover:text-[#2E7D32] transition-colors"
          >
            {item.name}
          </Link>

          {/* Price */}
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-display text-[17px] font-extrabold text-[#1A1A1A]">
              ₹{item.price.toLocaleString('en-IN')}
            </span>
            {hasDiscount && (
              <>
                <span className="text-[13px] text-[#999] line-through">
                  ₹{item.mrp.toLocaleString('en-IN')}
                </span>
                <span className="text-[12px] text-[#2E7D32] font-bold">
                  {discountPct}% off
                </span>
              </>
            )}
          </div>
        </div>

        {/* Bottom row: Quantity + Actions */}
        <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
          {/* Quantity stepper */}
          <div className="inline-flex items-center border border-[#EEEEEE] rounded-lg bg-white h-9 shadow-sm">
            <button
              onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
              className="w-9 h-9 flex items-center justify-center text-[#555] hover:bg-[#F5F5F5] rounded-l-lg transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="w-10 text-center font-mono text-[14px] font-semibold text-[#1A1A1A] select-none">
              {item.quantity}
            </span>
            <button
              onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
              disabled={item.quantity >= Math.min(item.stock, 10)}
              className="w-9 h-9 flex items-center justify-center text-[#555] hover:bg-[#F5F5F5] rounded-r-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => onSaveForLater(item)}
              className="text-[12px] font-semibold text-[#1565C0] hover:underline transition-colors flex items-center gap-1"
            >
              <Bookmark className="w-3 h-3" />
              Save
            </button>
            <button
              onClick={() => onRemove(item.productId)}
              className="text-[12px] font-semibold text-[#C62828] hover:underline transition-colors flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Saved for Later Card ──────────────────────────────────────────────────────

function SavedItemCard({
  item,
  onMoveToCart,
  onRemove,
}: {
  item: CartItem;
  onMoveToCart: (item: CartItem) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex gap-4 p-5 sm:p-6 hover:bg-[#FAFAFA] transition-colors">
      {/* Image */}
      <div className="relative w-[80px] h-[80px] bg-white border border-[#EEEEEE] rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-contain p-2"
            sizes="80px"
          />
        ) : (
          <ShoppingBag className="w-6 h-6 text-[#BDBDBD]" />
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-[#78786C] uppercase tracking-wider font-bold mb-0.5">{item.brand}</p>
        <p className="text-[14px] text-[#1A1A1A] font-semibold line-clamp-1">{item.name}</p>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="font-display text-[15px] font-extrabold text-[#1A1A1A]">
            ₹{item.price.toLocaleString('en-IN')}
          </span>
          {item.mrp > item.price && (
            <span className="text-[12px] text-[#999] line-through">
              ₹{item.mrp.toLocaleString('en-IN')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 mt-2.5">
          <button
            onClick={() => onMoveToCart(item)}
            className="text-[12px] font-bold text-[#2E7D32] hover:underline transition-colors"
          >
            Move to Cart
          </button>
          <button
            onClick={onRemove}
            className="text-[12px] font-bold text-[#C62828] hover:underline transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
