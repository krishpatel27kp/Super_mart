import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Phone, Truck, ShieldCheck } from 'lucide-react';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { getSiteSettings } from '@/lib/firestore';
import StatusBar from '@/components/ui/StatusBar';
import CopyButton from '@/components/admin/orders/CopyButton';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

// Helper for timeAgo formatting
function timeAgo(dateString: string) {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  } catch {
    return 'Recently';
  }
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { orderId } = await params;

  // ── 1. AUTHENTICATE CUSTOMER SESSION ──
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('customer_session')?.value;
  if (!sessionCookie) {
    redirect(`/auth/login?redirect=/account/orders/${orderId}`);
  }

  let decoded: any;
  try {
    decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
  } catch {
    redirect(`/auth/login?redirect=/account/orders/${orderId}`);
  }

  // ── 2. FETCH ORDER FROM FIRESTORE ──
  const orderDoc = await adminDb.collection('orders').doc(orderId).get();
  if (!orderDoc.exists) {
    notFound();
  }

  const order = { ...orderDoc.data()!, id: orderDoc.id } as any;

  // ── 3. SECURITY CHECK: IDOR PREVENTION ──
  if (order.userId !== decoded.uid) {
    // Return 404 to not reveal that the order ID exists to unauthorized users
    notFound();
  }

  // ── 4. SERIALIZE TIMESTAMPS FOR CLIENT CONSUMPTION ──
  order.createdAt = order.createdAt?.toDate?.()?.toISOString() || new Date(order.createdAt || Date.now()).toISOString();
  order.updatedAt = order.updatedAt?.toDate?.()?.toISOString() || new Date(order.updatedAt || Date.now()).toISOString();
  if (order.paidAt) {
    order.paidAt = order.paidAt?.toDate?.()?.toISOString() || new Date(order.paidAt).toISOString();
  }

  // ── 5. FETCH SITE SETTINGS FOR CUSTOMER SUPPORT ──
  let settings: any = {};
  try {
    settings = await getSiteSettings();
  } catch (error) {
    console.error('[OrderDetailPage] Failed to fetch settings:', error);
  }

  const carePhone = settings.customerCarePhone || process.env.CUSTOMER_CARE_PHONE || '+91 98765 43210';

  // Date styling
  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = new Date(order.createdAt).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="space-y-6">
      
      {/* Breadcrumbs & Back Link */}
      <div className="flex items-center gap-1.5 font-sans text-[13px]">
        <Link href="/account/orders" className="text-[#2E7D32] hover:underline font-semibold flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to My Orders
        </Link>
        <span className="text-[#78786C]">›</span>
        <span className="text-[#78786C] font-mono">Order #{order.id}</span>
      </div>

      {/* Two-Column Responsive Grid */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        
        {/* LEFT COLUMN: Order Information (Items, Price details, Delivery address) */}
        <div className="flex-1 w-full order-2 lg:order-1 space-y-4">
          
          {/* SECTION 1: ITEMS ORDERED */}
          <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
            <h2 className="font-display text-[18px] font-bold text-[#1A1A1A] mb-4">
              Items Ordered
            </h2>
            
            <div className="divide-y divide-[#F5F5F5]">
              {order.items?.map((item: any, idx: number) => (
                <div key={`${item.productId}-${idx}`} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                  <div className="relative w-20 h-20 bg-white border border-[#EEEEEE] rounded-lg overflow-hidden flex items-center justify-center shrink-0">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-contain p-1"
                        sizes="80px"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-[#EEEEEE] rounded" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <span className="font-sans text-[11px] font-semibold text-[#78786C] uppercase tracking-wider block">
                      {item.brand || 'Generic'}
                    </span>
                    <Link
                      href={`/products/${item.slug || ''}`}
                      className="font-sans text-[15px] font-medium text-[#1A1A1A] hover:underline hover:text-[#2E7D32] transition-colors truncate block mt-0.5"
                    >
                      {item.name}
                    </Link>
                    <p className="font-sans text-[13px] text-[#78786C] mt-1">
                      Quantity: {item.quantity}
                    </p>
                    <p className="font-sans text-[13px] text-[#1A1A1A] mt-2">
                      ₹{item.price.toLocaleString('en-IN')} × {item.quantity} ={' '}
                      <span className="font-semibold">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 2: PRICE DETAILS */}
          <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
            <h2 className="font-display text-[16px] font-bold text-[#1A1A1A] mb-3">
              Price Details
            </h2>

            <div className="space-y-3 font-sans text-[14px]">
              <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                <span className="text-[#78786C]">Items total</span>
                <span className="text-[#1A1A1A]">₹{order.subtotal?.toLocaleString('en-IN')}</span>
              </div>
              
              {order.totalSavings > 0 && (
                <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                  <span className="text-[#78786C]">Discount</span>
                  <span className="text-[#2E7D32] font-semibold">-₹{order.totalSavings?.toLocaleString('en-IN')}</span>
                </div>
              )}
              
              <div className="flex justify-between py-1 border-b border-[#F5F5F5]">
                <span className="text-[#78786C]">Delivery</span>
                {order.deliveryCharge === 0 ? (
                  <span className="text-[#2E7D32] font-bold">FREE</span>
                ) : (
                  <span className="text-[#1A1A1A]">₹{order.deliveryCharge?.toLocaleString('en-IN')}</span>
                )}
              </div>

              <div className="flex justify-between items-center border-t-2 border-[#EEEEEE] pt-4 mt-2">
                <span className="font-display text-[16px] font-bold text-[#1A1A1A]">Total Paid</span>
                <span className="font-display text-[20px] font-extrabold text-[#1A1A1A]">
                  ₹{order.totalAmount?.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="pt-2">
                <div className="flex items-center gap-1.5 text-[12px] text-[#78786C]">
                  <ShieldCheck className="w-4 h-4 text-[#2E7D32]" />
                  <span>Payment via Razorpay ✓</span>
                </div>
                {order.razorpayPaymentId && (
                  <span className="block font-mono text-[11px] text-[#78786C] mt-1 pl-5.5">
                    Payment ID: {order.razorpayPaymentId}
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* SECTION 3: DELIVERY ADDRESS */}
          <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
            <h2 className="font-display text-[16px] font-bold text-[#1A1A1A] mb-3">
              Delivery Address
            </h2>
            
            <div className="bg-[#F9F9F9] border border-[#EEEEEE] rounded-lg p-4">
              <p className="font-sans text-[14px] font-semibold text-[#1A1A1A] mb-1">
                {order.deliveryAddress?.name}
              </p>
              <p className="font-sans text-[13px] text-[#78786C] leading-relaxed">
                {order.deliveryAddress?.addressLine1}
                {order.deliveryAddress?.addressLine2 && <span className="block">{order.deliveryAddress.addressLine2}</span>}
                <span className="block">
                  {order.deliveryAddress?.city}, {order.deliveryAddress?.state} — {order.deliveryAddress?.pincode}
                </span>
              </p>
              <p className="font-sans text-[13px] text-[#78786C] mt-2">
                Phone: {order.deliveryAddress?.phone}
              </p>
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: Order Status + Shipping + Help Widget */}
        <div className="w-full lg:w-[340px] shrink-0 sticky top-24 order-1 lg:order-2 space-y-4">
          
          {/* STATUS CARD */}
          <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
            <h2 className="font-display text-[16px] font-bold text-[#1A1A1A] mb-2">
              Order Status
            </h2>
            <p className="font-sans text-[12px] text-[#78786C] mb-4">
              Placed on {formattedDate} at {formattedTime}
            </p>

            {/* Special status banners */}
            {order.status === 'payment_pending' && (
              <div className="bg-[#FFF8E1] border-l-4 border-[#FF9F00] rounded-r-lg p-3.5 space-y-1">
                <span className="font-sans text-[14px] font-semibold text-[#E65100] block">
                  ⏳ Payment pending
                </span>
                <span className="font-sans text-[13px] text-[#78786C] block leading-normal">
                  Complete your payment to confirm this order.
                </span>
              </div>
            )}

            {order.status === 'cancellation_requested' && (
              <div className="bg-[#FFF3E0] border-l-4 border-[#FF9F00] rounded-r-lg p-3.5 space-y-1">
                <span className="font-sans text-[14px] font-semibold text-[#E65100] block">
                  📋 Cancellation Requested
                </span>
                <span className="font-sans text-[13px] text-[#78786C] block leading-normal">
                  Your cancellation request is being reviewed.
                </span>
              </div>
            )}

            {order.status === 'cancelled' && (
              <div className="bg-[#FCEBEB] border-l-4 border-[#C62828] rounded-r-lg p-3.5 space-y-1">
                <span className="font-sans text-[14px] font-bold text-[#C62828] block">
                  ❌ Order Cancelled
                </span>
                <span className="font-sans text-[13px] text-[#78786C] block leading-normal">
                  This order has been cancelled.
                </span>
              </div>
            )}

            {/* Render default status bar for valid stages */}
            {['confirmed', 'in_production', 'shipped', 'delivered'].includes(order.status) && (
              <div className="py-2">
                <StatusBar status={order.status} />
              </div>
            )}

            <div className="border-t border-[#F5F5F5] pt-3 mt-4 text-center">
              <span className="font-sans text-[11px] text-[#78786C]">
                Last updated: {timeAgo(order.updatedAt)}
              </span>
            </div>
          </section>

          {/* SHIPPING DETAILS CARD (Visible only when Shipped or Delivered) */}
          {(order.status === 'shipped' || order.status === 'delivered') && (order.courierName || order.trackingNumber) && (
            <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-2 pb-2.5 border-b border-[#F5F5F5] mb-3">
                <Truck className="w-5 h-5 text-[#2E7D32]" />
                <h2 className="font-display text-[15px] font-bold text-[#1A1A1A]">
                  Shipping Details
                </h2>
              </div>

              {order.courierName && (
                <div className="mb-3">
                  <span className="block font-sans text-[12px] text-[#78786C]">Shipped via</span>
                  <span className="font-sans text-[14px] font-semibold text-[#1A1A1A] block mt-0.5">
                    {order.courierName}
                  </span>
                </div>
              )}

              {order.trackingNumber && (
                <div>
                  <span className="block font-sans text-[12px] text-[#78786C]">Tracking No.</span>
                  <div className="flex items-center justify-between gap-2 bg-[#F9F9F9] border border-[#EEEEEE] rounded-lg px-3 py-2 mt-1">
                    <span className="font-mono text-[13px] font-bold text-[#2E7D32]">
                      {order.trackingNumber}
                    </span>
                    <CopyButton text={order.trackingNumber} />
                  </div>
                </div>
              )}
            </section>
          )}

          {/* NEED HELP CARD */}
          <section className="bg-white border border-[#EEEEEE] rounded-xl p-5 shadow-sm">
            <h2 className="font-display text-[15px] font-bold text-[#1A1A1A] mb-3">
              Need Help?
            </h2>

            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#E8F5E9] flex items-center justify-center">
                <Phone className="w-4 h-4 text-[#2E7D32]" />
              </div>
              <div>
                <a
                  href={`tel:${carePhone.replace(/\s+/g, '')}`}
                  className="font-sans text-[14px] font-bold text-[#2E7D32] hover:underline block"
                >
                  {carePhone}
                </a>
                <span className="block font-sans text-[11px] text-[#78786C] mt-0.5">
                  Mon–Sat, 9 AM – 6 PM
                </span>
              </div>
            </div>

            <div className="h-[1px] bg-[#EEEEEE] my-4" />

            <div>
              <span className="block font-sans text-[11px] text-[#78786C] mb-1">
                Order ID for reference
              </span>
              <div className="flex items-center justify-between gap-2 bg-[#F9F9F9] border border-[#EEEEEE] rounded-lg px-3 py-2">
                <span className="font-mono text-[11px] text-[#78786C] truncate max-w-[180px]">
                  {order.id}
                </span>
                <CopyButton text={order.id} />
              </div>
            </div>
          </section>

        </div>

      </div>

    </div>
  );
}
