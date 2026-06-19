import { cookies } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import SuccessAnimations, { CopyButton } from './SuccessAnimations';

export const metadata: Metadata = {
  title: 'Order Confirmed | Super Mart',
  description: 'Your order has been placed successfully. Thank you for shopping with Super Mart.',
};

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const { orderId } = await searchParams;

  if (!orderId) redirect('/cart');

  // ── Verify user session ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) redirect('/auth/login');

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect('/auth/login');
  }

  // ── Fetch order ──
  const orderDoc = await adminDb.collection('orders').doc(orderId).get();
  if (!orderDoc.exists) notFound();

  const orderData = orderDoc.data()!;

  // ── IDOR prevention ──
  if (orderData.userId !== decoded.uid) notFound();

  // Sanitize data into plain serializable types (removes custom prototypes and Firestore Timestamps)
  const order = {
    id: orderData.id,
    userEmail: orderData.userEmail || '',
    userName: orderData.userName || '',
    totalAmount: orderData.totalAmount || 0,
    subtotal: orderData.subtotal || 0,
    totalSavings: orderData.totalSavings || 0,
    deliveryCharge: orderData.deliveryCharge || 0,
  };

  const items = (orderData.items || []).map((item: any) => ({
    productId: item.productId,
    name: item.name,
    quantity: item.quantity,
    price: item.price,
    image: item.image || '',
    deliveryDays: item.deliveryDays || 5,
  }));

  const addr = {
    name: orderData.deliveryAddress?.name || '',
    city: orderData.deliveryAddress?.city || '',
    state: orderData.deliveryAddress?.state || '',
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] pt-28 pb-16">
      <div className="max-w-[600px] mx-auto px-4 sm:px-6">

        {/* Animated Success Icon */}
        <SuccessAnimations />

        {/* Heading */}
        <h1 className="font-display text-[28px] font-extrabold text-[#1A1A1A] text-center mt-5">
          Order Placed Successfully!
        </h1>

        {/* Order ID */}
        <div className="mt-5 text-center">
          <p className="text-[11px] font-mono text-[#78786C] uppercase tracking-widest mb-2">
            Your Order ID
          </p>
          <div className="inline-flex items-center gap-3 bg-white border border-[#EEEEEE] rounded-lg px-5 py-3">
            <span className="font-mono text-[20px] font-semibold text-[#2E7D32]">
              {order.id}
            </span>
            <CopyButton orderId={order.id} />
          </div>
        </div>

        {/* Email notice */}
        <p className="text-[14px] text-[#78786C] text-center mt-3 font-sans">
          A confirmation email has been sent to <span className="font-medium text-[#555]">{order.userEmail}</span>
        </p>

        {/* Order Summary Card */}
        <div className="bg-white border border-[#EEEEEE] rounded-xl p-5 mt-6">
          <h2 className="text-[14px] font-semibold text-[#1A1A1A] mb-3 font-sans">
            Order Summary
          </h2>

          <div className="divide-y divide-[#F5F5F5]">
            {items.map((item: any) => (
              <div key={item.productId} className="flex items-center gap-3 py-3">
                <div className="relative w-10 h-10 bg-white border border-[#EEEEEE] rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-contain p-0.5"
                      sizes="40px"
                    />
                  ) : (
                    <div className="w-4 h-4 bg-[#EEEEEE] rounded" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-[#1A1A1A] line-clamp-2">{item.name}</p>
                  <p className="text-[11px] text-[#78786C]">Qty: {item.quantity}</p>
                </div>
                <span className="text-[14px] font-semibold text-[#1A1A1A] flex-shrink-0 font-display">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#EEEEEE] mt-2 pt-3 flex justify-between items-center">
            <span className="text-[14px] font-medium text-[#555]">Total Paid</span>
            <span className="font-display text-[18px] font-extrabold text-[#1A1A1A]">
              ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
            </span>
          </div>

          {/* Brief delivery address */}
          <div className="mt-3 pt-3 border-t border-[#F5F5F5]">
            <p className="text-[12px] text-[#78786C] font-sans">
              Delivering to: <span className="font-medium text-[#555]">{addr.name || order.userName}</span> &middot; {addr.city}, {addr.state}
            </p>
          </div>
        </div>

        {/* What Happens Next */}
        <div className="mt-6">
          <h3 className="text-[13px] font-semibold text-[#1A1A1A] mb-3 font-sans text-center">
            What Happens Next
          </h3>
          <div className="flex gap-3">
            {[
              { icon: '📦', title: 'Processing', desc: 'Preparing your order' },
              { icon: '🚚', title: 'Shipping', desc: "You'll get email when dispatched" },
              { icon: '📍', title: 'Track anytime', desc: 'Check status in My Orders' },
            ].map((step) => (
              <div
                key={step.title}
                className="flex-1 bg-white border border-[#EEEEEE] rounded-lg p-3.5 text-center"
              >
                <div className="text-[22px] mb-1.5">{step.icon}</div>
                <p className="text-[12px] font-semibold text-[#1A1A1A] mb-0.5">{step.title}</p>
                <p className="text-[11px] text-[#78786C] leading-snug">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="mt-7 space-y-2.5">
          <Link
            href="/products"
            className="block w-full h-[50px] bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[15px] font-bold rounded-lg transition-colors flex items-center justify-center shadow-md shadow-green-900/10"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
