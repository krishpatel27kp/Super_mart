'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Plus,
  ChevronRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  ShoppingBag,
  Check,
  Edit3,
  Trash2,
  X,
  CreditCard,
  Package,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useCheckoutStore, INDIAN_STATES, DeliveryAddress } from '@/store/checkoutStore';
import { useCustomerAuth } from '@/store/customerAuthStore';
import { useToastStore } from '@/store/toastStore';
import { loadRazorpayScript, openRazorpayCheckout } from '@/lib/razorpay-client';

// ────────────────────────────────────────────────────────────────────────────────
// CHECKOUT PAGE
// ────────────────────────────────────────────────────────────────────────────────

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isLoggedIn, isLoading: authLoading } = useCustomerAuth();

  const items = useCartStore((s) => s.items);
  const getTotalItems = useCartStore((s) => s.getTotalItems);
  const getSubtotal = useCartStore((s) => s.getSubtotal);
  const getTotalSavings = useCartStore((s) => s.getTotalSavings);
  const clearCart = useCartStore((s) => s.clearCart);
  const showToast = useToastStore((s) => s.showToast);

  const { selectedAddress, setSelectedAddress, activeStep, setActiveStep } =
    useCheckoutStore();

  const [mounted, setMounted] = useState(false);
  const [addresses, setAddresses] = useState<DeliveryAddress[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<DeliveryAddress | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [saveAddressOnSuccess, setSaveAddressOnSuccess] = useState(false);
  const [deliverySettings, setDeliverySettings] = useState({ freeDeliveryAbove: 499, deliveryCharge: 49 });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch delivery settings on mount
  useEffect(() => {
    const fetchDeliverySettings = async () => {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          setDeliverySettings({
            freeDeliveryAbove: data.freeDeliveryAbove ?? 499,
            deliveryCharge: data.deliveryCharge ?? 49,
          });
        }
      } catch (err) {
        console.error('[Checkout] Failed to load delivery settings:', err);
      }
    };
    fetchDeliverySettings();
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (mounted && !authLoading && !isLoggedIn) {
      router.push('/auth/login?redirect=/checkout');
    }
  }, [mounted, authLoading, isLoggedIn, router]);

  // Redirect to cart if cart is empty
  useEffect(() => {
    if (mounted && items.length === 0) {
      router.push('/cart');
    }
  }, [mounted, items.length, router]);

  // Load saved addresses from API when authenticated
  useEffect(() => {
    if (isLoggedIn) {
      const fetchSavedAddresses = async () => {
        try {
          const res = await fetch('/api/account/addresses');
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data)) {
              const mapped: DeliveryAddress[] = data.map((addr: any) => ({
                id: addr.id,
                fullName: addr.name,
                phone: addr.phone,
                addressLine1: addr.addressLine1,
                addressLine2: addr.addressLine2 || '',
                city: addr.city,
                state: addr.state,
                pincode: addr.pincode,
                isDefault: addr.isDefault || false,
              }));
              setAddresses(mapped);
            }
          }
        } catch (err) {
          console.error('[Checkout] Failed to load saved addresses:', err);
        }
      };
      fetchSavedAddresses();
    }
  }, [isLoggedIn]);

  // Auto-select the first/default address
  useEffect(() => {
    if (addresses.length > 0 && !selectedAddress) {
      const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
      setSelectedAddress(defaultAddr);
    }
  }, [addresses, selectedAddress, setSelectedAddress]);

  const handleSaveAddress = useCallback(
    async (address: DeliveryAddress, saveToAccount?: boolean) => {
      if (editingAddress) {
        // If it's a saved database address (doesn't start with 'addr_'), update in DB immediately
        if (isLoggedIn && !address.id.startsWith('addr_')) {
          try {
            await fetch('/api/account/addresses', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                addressId: address.id,
                name: address.fullName,
                phone: address.phone,
                addressLine1: address.addressLine1,
                addressLine2: address.addressLine2 || '',
                city: address.city,
                state: address.state,
                pincode: address.pincode,
                type: 'home',
              }),
            });
            showToast('Address updated in your account', 'success');
          } catch (err) {
            console.error('[Checkout] Failed to update address in DB:', err);
          }
        }

        setAddresses((prev) =>
          prev.map((a) => (a.id === editingAddress.id ? address : a))
        );
        if (selectedAddress?.id === editingAddress.id) {
          setSelectedAddress(address);
        }
      } else {
        // New address — make it default if first
        const isFirst = addresses.length === 0;
        const newAddr = { ...address, isDefault: isFirst || address.isDefault };
        if (newAddr.isDefault) {
          setAddresses((prev) =>
            prev.map((a) => ({ ...a, isDefault: false })).concat(newAddr)
          );
        } else {
          setAddresses((prev) => [...prev, newAddr]);
        }
        setSelectedAddress(newAddr);
        setSaveAddressOnSuccess(!!saveToAccount);
      }
      setShowAddressForm(false);
      setEditingAddress(null);
    },
    [editingAddress, addresses.length, selectedAddress, setSelectedAddress, isLoggedIn, showToast]
  );

  const handleDeleteAddress = useCallback(
    async (id: string) => {
      const confirmed = window.confirm('Delete this address? This cannot be undone.');
      if (!confirmed) return;

      if (isLoggedIn && !id.startsWith('addr_')) {
        try {
          const res = await fetch(`/api/account/addresses?id=${id}`, {
            method: 'DELETE',
          });
          if (!res.ok) {
            showToast('Failed to delete address from account', 'error');
            return;
          }
        } catch (err) {
          console.error('[Checkout] Delete saved address failed:', err);
          showToast('Error deleting address from account', 'error');
          return;
        }
      }

      setAddresses((prev) => prev.filter((a) => a.id !== id));
      if (selectedAddress?.id === id) {
        setSelectedAddress(null);
      }
      showToast('Address deleted', 'success');
    },
    [isLoggedIn, selectedAddress, setSelectedAddress, showToast]
  );

  if (!mounted || authLoading) {
    return (
      <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-[500px] bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn || items.length === 0) return null;

  const totalItems = getTotalItems();
  const subtotal = getSubtotal();
  const totalSavings = getTotalSavings();
  const deliveryFee = subtotal >= deliverySettings.freeDeliveryAbove ? 0 : deliverySettings.deliveryCharge;
  const total = subtotal + deliveryFee;

  const canProceed = !!selectedAddress;

  const handlePlaceOrder = async () => {
    if (!canProceed || isProcessing) return;

    setIsProcessing(true);

    try {
      // Step 1: Create Razorpay order server-side
      const createRes = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartItems: items.map((item) => ({
            productId: item.productId,
            name: item.name,
            quantity: item.quantity,
            // Note: price intentionally omitted — server fetches from Firestore
          })),
          deliveryAddress: {
            name: selectedAddress!.fullName,
            phone: selectedAddress!.phone,
            addressLine1: selectedAddress!.addressLine1,
            addressLine2: selectedAddress!.addressLine2 || '',
            city: selectedAddress!.city,
            state: selectedAddress!.state,
            pincode: selectedAddress!.pincode,
          },
        }),
      });

      if (!createRes.ok) {
        const errData = await createRes.json();
        showToast(errData.error || 'Could not initiate payment. Please try again.', 'error');
        setIsProcessing(false);
        return;
      }

      const { razorpayOrderId, amount, orderId } = await createRes.json();

      // Step 2: Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        showToast('Could not load payment system. Please check your internet connection.', 'error');
        setIsProcessing(false);
        return;
      }

      // Step 3: Open Razorpay checkout modal
      openRazorpayCheckout({
        razorpayOrderId,
        amount,
        userName: user?.name || '',
        userEmail: user?.email || '',
        userPhone: selectedAddress!.phone,

        // Step 4: On successful payment
        onSuccess: async (paymentResponse) => {
          try {
            // Step 5: Verify payment on server
            const verifyRes = await fetch('/api/checkout/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                orderId,
              }),
            });

            const verifyData = await verifyRes.json();

            if (verifyData.success) {
              // Save address to account if saveAddressOnSuccess is true
              if (saveAddressOnSuccess && selectedAddress) {
                try {
                  await fetch('/api/account/addresses', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      name: selectedAddress.fullName,
                      phone: selectedAddress.phone,
                      addressLine1: selectedAddress.addressLine1,
                      addressLine2: selectedAddress.addressLine2 || '',
                      city: selectedAddress.city,
                      state: selectedAddress.state,
                      pincode: selectedAddress.pincode,
                      type: 'home',
                    }),
                  });
                } catch (addrErr) {
                  console.error('[Checkout] Failed to save address on success:', addrErr);
                }
              }

              // Step 6: Clear cart and redirect to success page
              clearCart();
              useCheckoutStore.getState().reset();
              router.push(`/checkout/success?orderId=${orderId}`);
            } else {
              showToast(verifyData.error || 'Payment could not be verified. Please contact support.', 'error');
              setIsProcessing(false);
            }
          } catch (err) {
            console.error('[Checkout] Verify payment failed:', err);
            showToast('Payment verification failed. Please contact support with your Order ID.', 'error');
            setIsProcessing(false);
          }
        },

        // On payment modal dismissed
        onDismiss: () => {
          showToast('Payment cancelled. Your cart is still saved.', 'info');
          setIsProcessing(false);
        },
      });
    } catch (err) {
      console.error('[Checkout] Payment flow error:', err);
      showToast('Something went wrong. Please try again or contact support.', 'error');
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6">

        {/* Breadcrumb */}
        <nav className="text-[12px] font-sans text-[#78786C] mb-4 flex items-center gap-1.5">
          <Link href="/" className="hover:text-[#2E7D32] transition-colors">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/cart" className="hover:text-[#2E7D32] transition-colors">Cart</Link>
          <ChevronRight className="w-3 h-3" />
          <span className="text-[#1A1A1A] font-medium">Checkout</span>
        </nav>

        {/* Step Indicator */}
        <div className="flex items-center gap-0 mb-8 max-w-[420px]">
          {[
            { num: 1, label: 'Delivery' },
            { num: 2, label: 'Review' },
            { num: 3, label: 'Payment' },
          ].map((step, idx) => (
            <React.Fragment key={step.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold transition-colors ${
                    activeStep >= step.num
                      ? 'bg-[#2E7D32] text-white'
                      : 'bg-[#EEEEEE] text-[#999]'
                  }`}
                >
                  {activeStep > step.num ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    step.num
                  )}
                </div>
                <span
                  className={`text-[13px] font-semibold transition-colors ${
                    activeStep >= step.num ? 'text-[#1A1A1A]' : 'text-[#999]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < 2 && (
                <div
                  className={`flex-1 h-[2px] mx-3 rounded transition-colors ${
                    activeStep > step.num ? 'bg-[#2E7D32]' : 'bg-[#EEEEEE]'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">

          {/* ═══ LEFT COLUMN ═══ */}
          <div className="space-y-5">

            {/* ── Contact Info ── */}
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-6">
              <h2 className="font-display text-[14px] font-bold text-[#1A1A1A] uppercase tracking-wide mb-3 flex items-center gap-2">
                <span className="w-5 h-5 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-[#2E7D32]" />
                </span>
                Contact Information
              </h2>
              <div className="bg-[#FAFAFA] rounded-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2E7D32] flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-display text-[14px] font-bold">
                    {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#1A1A1A] truncate">{user?.name || 'Customer'}</p>
                  <p className="text-[13px] text-[#78786C] truncate">{user?.email}</p>
                </div>
              </div>
            </div>

            {/* ── Delivery Address ── */}
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[14px] font-bold text-[#1A1A1A] uppercase tracking-wide flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#78786C]" />
                  Delivery Address
                </h2>
                <button
                  onClick={() => {
                    setEditingAddress(null);
                    setShowAddressForm(true);
                  }}
                  className="text-[13px] font-bold text-[#2E7D32] hover:text-[#1B5E20] transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add New
                </button>
              </div>

              {/* Address list */}
              {addresses.length === 0 && !showAddressForm ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 mx-auto bg-[#F5F5F5] rounded-full flex items-center justify-center mb-3">
                    <MapPin className="w-6 h-6 text-[#BDBDBD]" />
                  </div>
                  <p className="text-[14px] text-[#78786C] mb-4">No saved addresses yet</p>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="inline-flex items-center gap-2 bg-[#2E7D32] text-white text-[13px] font-bold rounded-lg px-5 py-2.5 hover:bg-[#1B5E20] transition-colors font-display"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Address
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <AddressCard
                      key={addr.id}
                      address={addr}
                      isSelected={selectedAddress?.id === addr.id}
                      onSelect={() => {
                        setSelectedAddress(addr);
                        if (!addr.id.startsWith('addr_')) {
                          setSaveAddressOnSuccess(false);
                        }
                      }}
                      onEdit={() => {
                        setEditingAddress(addr);
                        setShowAddressForm(true);
                      }}
                      onDelete={() => handleDeleteAddress(addr.id)}
                    />
                  ))}
                </div>
              )}

              {/* Address form */}
              <AnimatePresence>
                {showAddressForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <AddressForm
                      initial={editingAddress}
                      onSave={handleSaveAddress}
                      onCancel={() => {
                        setShowAddressForm(false);
                        setEditingAddress(null);
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Order Items Preview ── */}
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-[#F5F5F5]">
                <h2 className="font-display text-[14px] font-bold text-[#1A1A1A] uppercase tracking-wide flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#78786C]" />
                  Order Items ({totalItems})
                </h2>
                <Link
                  href="/cart"
                  className="text-[12px] font-bold text-[#2E7D32] hover:text-[#1B5E20] transition-colors"
                >
                  Edit Cart
                </Link>
              </div>

              <div className="divide-y divide-[#F5F5F5] max-h-[300px] overflow-y-auto">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 px-6 py-3.5 hover:bg-[#FAFAFA] transition-colors"
                  >
                    <div className="relative w-[52px] h-[52px] bg-white border border-[#EEEEEE] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-contain p-1"
                          sizes="52px"
                        />
                      ) : (
                        <ShoppingBag className="w-4 h-4 text-[#BDBDBD]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[#1A1A1A] line-clamp-1">{item.name}</p>
                      <p className="text-[11px] text-[#78786C]">Qty: {item.quantity}</p>
                    </div>
                    <span className="text-[14px] font-bold text-[#1A1A1A] font-display flex-shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ═══ RIGHT COLUMN — Price Summary ═══ */}
          <div className="lg:sticky lg:top-[100px] space-y-4">

            {/* Price Details */}
            <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-5">
              <h3 className="font-display text-[13px] font-bold text-[#1A1A1A] uppercase tracking-wide mb-4 pb-3 border-b border-[#F5F5F5]">
                Price Details
              </h3>

              <div className="space-y-3 text-[14px] font-sans">
                <div className="flex justify-between">
                  <span className="text-[#555]">Price ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                  <span className="text-[#1A1A1A] font-medium">
                    ₹{(subtotal + totalSavings).toLocaleString('en-IN')}
                  </span>
                </div>

                {totalSavings > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#555]">Discount</span>
                    <span className="text-[#2E7D32] font-semibold">
                      −₹{totalSavings.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-[#555]">Delivery</span>
                  {deliveryFee === 0 ? (
                    <span className="text-[#2E7D32] font-semibold">FREE</span>
                  ) : (
                    <span className="text-[#1A1A1A] font-medium">₹{deliveryFee}</span>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 mt-4 border-t-2 border-dashed border-[#EEEEEE]">
                <span className="font-display text-[16px] font-bold text-[#1A1A1A]">
                  Total Amount
                </span>
                <span className="font-display text-[20px] font-extrabold text-[#1A1A1A]">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>

              {totalSavings > 0 && (
                <div className="mt-3 bg-[#E8F5E9] rounded-lg px-4 py-2.5 text-center">
                  <span className="text-[13px] font-semibold text-[#2E7D32]">
                    🎉 You save ₹{totalSavings.toLocaleString('en-IN')} on this order
                  </span>
                </div>
              )}

              {/* Place Order CTA */}
              <button
                onClick={handlePlaceOrder}
                disabled={!canProceed || isProcessing}
                className="w-full h-[52px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[15px] font-bold rounded-xl transition-colors mt-5 shadow-md shadow-green-900/10 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Place Order
                  </>
                )}
              </button>

              {!canProceed && (
                <p className="text-[12px] text-[#C62828] text-center mt-2 font-sans">
                  Please add a delivery address to continue
                </p>
              )}
            </div>

            {/* Deliver to badge */}
            {selectedAddress && (
              <div className="bg-white rounded-2xl border border-[#EEEEEE] shadow-sm p-5">
                <h3 className="font-display text-[13px] font-bold text-[#1A1A1A] uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#78786C]" />
                  Delivering To
                </h3>
                <div className="bg-[#FAFAFA] rounded-xl p-4">
                  <p className="text-[14px] font-semibold text-[#1A1A1A]">{selectedAddress.fullName}</p>
                  <p className="text-[13px] text-[#555] mt-1 leading-relaxed">
                    {selectedAddress.addressLine1}
                    {selectedAddress.addressLine2 && `, ${selectedAddress.addressLine2}`}
                    <br />
                    {selectedAddress.city}, {selectedAddress.state} — {selectedAddress.pincode}
                  </p>
                  <p className="text-[12px] text-[#78786C] mt-1">📞 {selectedAddress.phone}</p>
                </div>
              </div>
            )}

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
                  <RotateCcw className="w-4 h-4 text-[#1565C0]" />
                </div>
                <div>
                  <p className="text-[13px] font-semibold text-[#1A1A1A]">Easy Returns</p>
                  <p className="text-[11px] text-[#78786C]">7-day return policy on all items</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────
// ADDRESS CARD
// ────────────────────────────────────────────────────────────────────────────────

function AddressCard({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}: {
  address: DeliveryAddress;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`w-full text-left rounded-xl border-2 p-4 transition-all cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] ${
        isSelected
          ? 'border-[#2E7D32] bg-[#F1F8E9]/40 shadow-sm'
          : 'border-[#EEEEEE] bg-white hover:border-[#CCC]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3">
          {/* Radio */}
          <div
            className={`mt-0.5 w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
              isSelected ? 'border-[#2E7D32]' : 'border-[#CCC]'
            }`}
          >
            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#2E7D32]" />}
          </div>

          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <p className="text-[14px] font-semibold text-[#1A1A1A]">{address.fullName}</p>
              {address.isDefault && (
                <span className="text-[10px] font-bold text-[#2E7D32] bg-[#E8F5E9] px-1.5 py-0.5 rounded uppercase tracking-wider">
                  Default
                </span>
              )}
            </div>
            <p className="text-[13px] text-[#555] leading-relaxed">
              {address.addressLine1}
              {address.addressLine2 && `, ${address.addressLine2}`}
              <br />
              {address.city}, {address.state} — {address.pincode}
            </p>
            <p className="text-[12px] text-[#78786C] mt-0.5">Phone: {address.phone}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#78786C] hover:bg-[#F5F5F5] hover:text-[#2E7D32] transition-colors"
            aria-label="Edit address"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="w-7 h-7 flex items-center justify-center rounded-md text-[#78786C] hover:bg-[#FFF5F5] hover:text-[#C62828] transition-colors"
            aria-label="Delete address"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────────
// ADDRESS FORM
// ────────────────────────────────────────────────────────────────────────────────

function AddressForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: DeliveryAddress | null;
  onSave: (addr: DeliveryAddress, saveToAccount?: boolean) => void;
  onCancel: () => void;
}) {
  const { isLoggedIn } = useCustomerAuth();
  const [fullName, setFullName] = useState(initial?.fullName || '');
  const [phone, setPhone] = useState(initial?.phone || '');
  const [addressLine1, setAddressLine1] = useState(initial?.addressLine1 || '');
  const [addressLine2, setAddressLine2] = useState(initial?.addressLine2 || '');
  const [city, setCity] = useState(initial?.city || '');
  const [state, setState] = useState(initial?.state || '');
  const [pincode, setPincode] = useState(initial?.pincode || '');
  const [isDefault, setIsDefault] = useState(initial?.isDefault || false);
  const [saveToAccount, setSaveToAccount] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required';
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) errs.phone = 'Valid 10-digit phone required';
    if (!addressLine1.trim()) errs.addressLine1 = 'Address is required';
    if (!city.trim()) errs.city = 'City is required';
    if (!state) errs.state = 'Please select a state';
    if (!pincode.trim() || pincode.replace(/\D/g, '').length < 6) errs.pincode = 'Valid 6-digit pincode required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      id: initial?.id || `addr_${Date.now()}`,
      fullName: fullName.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim(),
      city: city.trim(),
      state,
      pincode: pincode.trim(),
      isDefault,
    }, saveToAccount);
  };

  const inputBase =
    'w-full h-11 px-4 bg-[#FAFAFA] border rounded-lg text-[14px] font-sans text-[#1A1A1A] focus:outline-none focus:border-[#2E7D32] focus:bg-white transition-all';

  return (
    <form onSubmit={handleSubmit} className="mt-5 pt-5 border-t border-[#F5F5F5]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-[14px] font-bold text-[#1A1A1A]">
          {initial ? 'Edit Address' : 'Add New Address'}
        </h3>
        <button
          type="button"
          onClick={onCancel}
          className="w-7 h-7 flex items-center justify-center rounded-full bg-[#F5F5F5] hover:bg-[#EEEEEE] text-[#78786C] transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Full Name */}
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            Full Name *
          </label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="John Doe"
            className={`${inputBase} ${errors.fullName ? 'border-[#C62828]' : 'border-[#EEEEEE]'}`}
          />
          {errors.fullName && <p className="text-[11px] text-[#C62828] mt-1">{errors.fullName}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            Phone Number *
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9876543210"
            maxLength={10}
            className={`${inputBase} ${errors.phone ? 'border-[#C62828]' : 'border-[#EEEEEE]'}`}
          />
          {errors.phone && <p className="text-[11px] text-[#C62828] mt-1">{errors.phone}</p>}
        </div>

        {/* Address Line 1 */}
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            Address Line 1 *
          </label>
          <input
            value={addressLine1}
            onChange={(e) => setAddressLine1(e.target.value)}
            placeholder="House/Flat No., Building, Street"
            className={`${inputBase} ${errors.addressLine1 ? 'border-[#C62828]' : 'border-[#EEEEEE]'}`}
          />
          {errors.addressLine1 && <p className="text-[11px] text-[#C62828] mt-1">{errors.addressLine1}</p>}
        </div>

        {/* Address Line 2 */}
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            Address Line 2
          </label>
          <input
            value={addressLine2}
            onChange={(e) => setAddressLine2(e.target.value)}
            placeholder="Area, Colony, Landmark (optional)"
            className={`${inputBase} border-[#EEEEEE]`}
          />
        </div>

        {/* City */}
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            City *
          </label>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Mumbai"
            className={`${inputBase} ${errors.city ? 'border-[#C62828]' : 'border-[#EEEEEE]'}`}
          />
          {errors.city && <p className="text-[11px] text-[#C62828] mt-1">{errors.city}</p>}
        </div>

        {/* Pincode */}
        <div>
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            Pincode *
          </label>
          <input
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            placeholder="400001"
            maxLength={6}
            className={`${inputBase} ${errors.pincode ? 'border-[#C62828]' : 'border-[#EEEEEE]'}`}
          />
          {errors.pincode && <p className="text-[11px] text-[#C62828] mt-1">{errors.pincode}</p>}
        </div>

        {/* State */}
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-[#555] uppercase tracking-wide mb-1.5">
            State *
          </label>
          <div className="relative">
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className={`${inputBase} appearance-none pr-10 ${
                errors.state ? 'border-[#C62828]' : 'border-[#EEEEEE]'
              } ${!state ? 'text-[#999]' : ''}`}
            >
              <option value="">Select State</option>
              {INDIAN_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#78786C] pointer-events-none" />
          </div>
          {errors.state && <p className="text-[11px] text-[#C62828] mt-1">{errors.state}</p>}
        </div>
      </div>

      {/* Save to account checkbox */}
      {!initial && isLoggedIn && (
        <label className="flex items-center gap-2 mt-4 cursor-pointer group">
          <input
            type="checkbox"
            checked={saveToAccount}
            onChange={(e) => setSaveToAccount(e.target.checked)}
            className="w-4 h-4 rounded border-[#CCC] text-[#2E7D32] focus:ring-[#2E7D32] cursor-pointer"
          />
          <span className="text-[13px] text-[#555] group-hover:text-[#1A1A1A] transition-colors">
            Save this address for future orders
          </span>
        </label>
      )}

      {/* Default checkbox */}
      <label className="flex items-center gap-2 mt-4 cursor-pointer group">
        <input
          type="checkbox"
          checked={isDefault}
          onChange={(e) => setIsDefault(e.target.checked)}
          className="w-4 h-4 rounded border-[#CCC] text-[#2E7D32] focus:ring-[#2E7D32] cursor-pointer"
        />
        <span className="text-[13px] text-[#555] group-hover:text-[#1A1A1A] transition-colors">
          Set as default address
        </span>
      </label>

      {/* Actions */}
      <div className="flex items-center gap-3 mt-5">
        <button
          type="submit"
          className="h-11 px-6 bg-[#2E7D32] text-white text-[14px] font-bold rounded-lg hover:bg-[#1B5E20] transition-colors font-display shadow-sm"
        >
          {initial ? 'Update Address' : 'Save Address'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="h-11 px-6 bg-white border border-[#DDD] text-[#555] text-[14px] font-semibold rounded-lg hover:bg-[#F5F5F5] transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
