'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';
import { useToastStore } from '@/store/toastStore';

interface OrderCardProps {
  order: any;
  onCancelSuccess: (orderId: string) => void;
}

// ── Local Status Badge Component tailored to E-Commerce states ──
function AccountStatusBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; text: string; label: string }> = {
    payment_pending: { bg: 'bg-gray-100 border-gray-200', text: 'text-gray-700', label: 'Awaiting Payment' },
    confirmed: { bg: 'bg-[#E3F2FD] border-[#BBDEFB]', text: 'text-[#1565C0]', label: 'Order Confirmed' },
    in_production: { bg: 'bg-[#EEEDFE] border-[#D1C4E9]', text: 'text-[#534AB7]', label: 'Processing' },
    shipped: { bg: 'bg-[#E8F5E9] border-[#C8E6C9]', text: 'text-[#2E7D32]', label: 'Shipped' },
    delivered: { bg: 'bg-[#EAF3DE] border-[#C8E6C9]', text: 'text-[#1B5E20]', label: 'Delivered' },
    cancellation_requested: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', label: 'Cancellation Requested' },
    cancelled: { bg: 'bg-[#FCEBEB] border-[#FFCDD2]', text: 'text-[#C62828]', label: 'Cancelled' },
  };

  const current = styles[status] || { bg: 'bg-gray-100 border-gray-200', text: 'text-gray-700', label: status.replace(/_/g, ' ') };

  return (
    <span className={`inline-flex items-center px-2.5 py-[3px] rounded-full text-[12px] font-semibold border ${current.bg} ${current.text} capitalize whitespace-nowrap font-sans`}>
      {current.label}
    </span>
  );
}

export default function OrderCard({ order, onCancelSuccess }: OrderCardProps) {
  const router = useRouter();
  const addToCart = useCartStore((s) => s.addToCart);
  const showToast = useToastStore((s) => s.showToast);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleBuyAgain = () => {
    try {
      const items = order.items || [];
      if (items.length === 0) return;

      items.forEach((item: any) => {
        // Construct mock Product shape to fit useCartStore.addToCart signature
        const mockProduct = {
          id: item.productId,
          name: item.name,
          brand: item.brand || 'Generic',
          images: [item.image || ''],
          price: item.price,
          mrp: item.mrp || item.price,
          stock: 10, // assume enough stock for re-add
          slug: item.slug || '',
        };
        addToCart(mockProduct as any, item.quantity);
      });

      showToast('Items added to cart!', 'success');
    } catch (err) {
      console.error('Failed to execute Buy Again:', err);
      showToast('Could not re-add items to cart.', 'error');
    }
  };

  const isCancellable = ['confirmed', 'in_production'].includes(order.status);
  const firstItem = order.items?.[0] || {};
  const visibleThumbnails = order.items?.slice(0, 3) || [];
  const extraItemsCount = (order.items?.length || 0) - 3;

  return (
    <>
      <div className="bg-white border border-[#EEEEEE] rounded-xl p-5 hover:border-[#CCCCCC] hover:shadow-sm hover:shadow-black/5 transition-all duration-200">
        
        {/* ROW 1: Meta header */}
        <div className="flex justify-between items-center pb-3 border-b border-[#F5F5F5] mb-4">
          <div>
            <span className="font-mono text-[13px] font-bold text-[#2E7D32]">
              Order #{order.id}
            </span>
          </div>
          <div className="font-sans text-[12px] text-[#78786C]">
            {formattedDate}
          </div>
        </div>

        {/* ROW 2: Items Preview */}
        <div className="flex flex-row items-center gap-4 mb-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            {visibleThumbnails.map((item: any, idx: number) => (
              <div
                key={`${item.productId}-${idx}`}
                className="relative w-12 h-12 bg-white border border-[#EEEEEE] rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0"
              >
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-contain p-0.5"
                    sizes="48px"
                  />
                ) : (
                  <div className="w-5 h-5 bg-[#EEEEEE] rounded" />
                )}
              </div>
            ))}
            
            {extraItemsCount > 0 && (
              <span className="inline-flex items-center justify-center bg-[#F5F5F5] text-[#78786C] font-sans text-[11px] font-bold rounded-full px-2.5 py-1 border border-[#EEEEEE]">
                +{extraItemsCount} more
              </span>
            )}
          </div>

          <div className="ml-auto min-w-0 max-w-[240px] text-right sm:text-left sm:ml-4">
            <p className="font-sans text-[13px] font-medium text-[#1A1A1A] truncate">
              {firstItem.name || 'Product'}
              {order.items?.length > 1 ? ` and ${order.items.length - 1} more` : ''}
            </p>
          </div>
        </div>

        {/* ROW 3: Status + Total */}
        <div className="flex justify-between items-center pb-3 border-b border-[#F5F5F5] mb-3.5">
          <AccountStatusBadge status={order.status} />
          <span className="font-display text-[16px] font-extrabold text-[#1A1A1A]">
            ₹{order.totalAmount?.toLocaleString('en-IN')}
          </span>
        </div>

        {/* ROW 4: Action Links */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push(`/account/orders/${order.id}`)}
            className="font-sans text-[13px] font-semibold text-[#2E7D32] hover:underline"
          >
            View Details
          </button>
          
          {order.status === 'delivered' && (
            <button
              onClick={handleBuyAgain}
              className="font-sans text-[13px] font-semibold text-[#2E7D32] hover:underline"
            >
              Buy Again
            </button>
          )}

          {isCancellable && (
            <button
              onClick={() => setShowCancelModal(true)}
              className="font-sans text-[13px] font-semibold text-[#C62828] hover:underline"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Cancel Order Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <CancelOrderModal
            orderId={order.id}
            onClose={() => setShowCancelModal(false)}
            onCancelSuccess={onCancelSuccess}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ── Cancel Order Modal Component ──
interface CancelOrderModalProps {
  orderId: string;
  onClose: () => void;
  onCancelSuccess: (orderId: string) => void;
}

function CancelOrderModal({ orderId, onClose, onCancelSuccess }: CancelOrderModalProps) {
  const showToast = useToastStore((s) => s.showToast);
  const [reason, setReason] = useState('Changed my mind');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmCancel = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/account/orders/cancel', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, reason }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        onCancelSuccess(orderId);
        showToast('Cancellation request submitted. Admin will process it shortly.', 'success');
        onClose();
      } else {
        showToast(data.error || 'Failed to cancel the order. Please try again.', 'error');
      }
    } catch (err) {
      console.error('Cancellation request failed:', err);
      showToast('Something went wrong. Please check your internet connection.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      {/* Modal Dialog */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', duration: 0.35 }}
        className="relative w-full max-w-[400px] bg-white border border-[#EEEEEE] rounded-xl p-7 shadow-xl z-10 flex flex-col font-sans"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-7 h-7 flex items-center justify-center rounded-full text-[#78786C] hover:bg-gray-100 hover:text-black transition-colors"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="font-display text-[18px] font-bold text-[#1A1A1A] mb-2">
          Cancel Order?
        </h3>
        
        <p className="text-[13px] text-[#78786C] leading-relaxed mb-5">
          Are you sure you want to cancel order <span className="font-mono font-bold text-[#2E7D32]">{orderId}</span>? This action cannot be undone.
        </p>

        {/* Reason Dropdown Selector */}
        <div className="space-y-1.5 mb-6">
          <label htmlFor="cancel-reason" className="block text-[11px] font-mono uppercase tracking-wider text-[#78786C]">
            Reason for cancellation
          </label>
          <select
            id="cancel-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isSubmitting}
            className="w-full h-11 px-3.5 bg-white border border-[#EEEEEE] rounded-lg text-[13px] text-[#1A1A1A] focus:outline-none focus:border-[#2E7D32] disabled:opacity-55 transition-colors cursor-pointer"
          >
            <option value="Changed my mind">Changed my mind</option>
            <option value="Found better price">Found better price</option>
            <option value="Ordered by mistake">Ordered by mistake</option>
            <option value="Delivery takes too long">Delivery takes too long</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Action Buttons Row */}
        <div className="flex gap-3 mt-1">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 h-11 border border-[#2E7D32] text-[#2E7D32] hover:bg-[#F4FAF4] font-display text-[13px] font-bold rounded-lg transition-colors disabled:opacity-50"
          >
            Keep Order
          </button>
          
          <button
            onClick={handleConfirmCancel}
            disabled={isSubmitting}
            className="flex-1 h-11 bg-[#C62828] hover:bg-[#A82020] text-white font-display text-[13px] font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Cancelling...
              </>
            ) : (
              'Cancel Order'
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
