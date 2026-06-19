import { adminDb } from '@/lib/firebase-admin';
import { notFound } from 'next/navigation';
import AdminHeader from '@/components/admin/AdminHeader';
import Link from 'next/link';
import { ArrowLeft, Phone, Mail } from 'lucide-react';
import StatusBadge, { PaymentStatusBadge } from '@/components/admin/StatusBadge';
import OrderDetailActions from '@/components/admin/orders/OrderDetailActions';
import CopyButton from '@/components/admin/orders/CopyButton';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ orderId: string }>;
}

export default async function OrderDetailPage({ params }: PageProps) {
  const { orderId } = await params;

  const docSnap = await adminDb.collection('orders').doc(orderId).get();
  if (!docSnap.exists) {
    notFound();
  }

  const rawData = docSnap.data()!;
  const order = {
    id: docSnap.id,
    ...rawData,
    createdAt: rawData.createdAt?.toDate?.()?.toISOString() ?? rawData.createdAt ?? null,
    updatedAt: rawData.updatedAt?.toDate?.()?.toISOString() ?? rawData.updatedAt ?? null,
    paidAt: rawData.paidAt?.toDate?.()?.toISOString() ?? rawData.paidAt ?? null,
  } as any;

  const createdDate = order.createdAt ? new Date(order.createdAt) : null;
  const addr = order.deliveryAddress || {};
  const fullAddress = `${addr.addressLine1 || order.addressLine || ''} ${addr.addressLine2 || ''}, ${addr.city || order.city || ''}, ${addr.state || order.state || ''} — ${addr.pincode || order.pincode || ''}`.replace(/,\s*,/g, ',').replace(/^\s*,\s*/, '').trim();

  return (
    <>
      <AdminHeader title={`Order ${order.friendlyId || order.id}`} />

      <div className="p-6 lg:p-8 space-y-6">

        {/* ── Back link + Quick actions ── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 font-sans text-[13px] text-moss hover:text-forest transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> All Orders
          </Link>

          <div className="flex gap-2">
            <a
              href={`tel:${order.phone}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-full font-sans text-[13px] hover:bg-leaf transition-colors shadow-sm"
            >
              <Phone className="w-3.5 h-3.5" /> Call Customer
            </a>
            <a
              href={`mailto:${order.email}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-forest text-white rounded-full font-sans text-[13px] hover:bg-leaf transition-colors shadow-sm"
            >
              <Mail className="w-3.5 h-3.5" /> Email Customer
            </a>
          </div>
        </div>

        {/* ── Two-column layout ── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* ──── LEFT COLUMN: Order info (3/5) ──── */}
          <div className="lg:col-span-3 space-y-6">

            {/* Customer Details */}
            <section className="bg-white border border-sage/30 rounded-xl p-5 space-y-3">
              <h3 className="font-serif text-[18px] text-ink mb-2">Customer Details</h3>
              <InfoRow label="Name" value={order.deliveryAddress?.fullName || order.customerName || '—'} />
              <InfoRow label="Phone" value={order.deliveryAddress?.phone || order.phone || '—'} link={`tel:${order.deliveryAddress?.phone || order.phone}`} />
              <InfoRow label="Email" value={order.userEmail || order.email || '—'} />
            </section>

            {/* Delivery Address */}
            <section className="bg-white border border-sage/30 rounded-xl p-5">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-serif text-[18px] text-ink">Delivery Address</h3>
                <CopyButton text={fullAddress} />
              </div>
              <p className="font-sans text-[13px] text-ink leading-relaxed">
                {addr.addressLine1 || order.addressLine}<br />
                {addr.addressLine2 && <>{addr.addressLine2}<br /></>}
                {addr.city || order.city}, {addr.state || order.state} — {addr.pincode || order.pincode}
              </p>
            </section>

            {/* Items Summary */}
            <section className="bg-white border border-sage/30 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-sage/30 flex justify-between items-center">
                <h3 className="font-serif text-[18px] text-ink">Items Summary</h3>
                <span className="text-[13px] text-muted">
                  Ordered on {createdDate?.toLocaleString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit',
                  }) || '—'}
                </span>
              </div>
              <div className="divide-y divide-sage/20">
                {order.items?.length > 0 ? order.items.map((item: any, i: number) => (
                  <div key={i} className="p-4 flex gap-4 items-center hover:bg-surface/30 transition-colors">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-lg border border-sage/30" />
                    ) : (
                      <div className="w-16 h-16 bg-surface rounded-lg border border-sage/30 flex items-center justify-center text-muted text-xs">No img</div>
                    )}
                    <div className="flex-1">
                      <p className="font-sans text-[14px] font-bold text-ink">{item.name}</p>
                      <p className="font-sans text-[12px] text-muted">{item.category || 'Product'}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-sans text-[14px] text-ink font-bold">₹{item.price?.toLocaleString('en-IN')} × {item.quantity}</p>
                      <p className="font-sans text-[13px] text-forest font-bold mt-0.5">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN')}</p>
                    </div>
                  </div>
                )) : (
                  <div className="p-5 text-center text-muted font-sans text-sm italic">
                    Legacy order data (Product: {order.productName || 'Unknown'}, Qty: {order.quantity || 0})
                  </div>
                )}
              </div>
              <div className="p-5 bg-surface/30 border-t border-sage/30 space-y-2">
                <div className="flex justify-between text-sm text-ink/80">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal?.toLocaleString('en-IN') || order.totalAmount?.toLocaleString('en-IN') || '0'}</span>
                </div>
                <div className="flex justify-between text-sm text-ink/80">
                  <span>Delivery Charge</span>
                  <span>{order.deliveryCharge === 0 ? 'Free' : `₹${order.deliveryCharge?.toLocaleString('en-IN') || '0'}`}</span>
                </div>
                {order.totalSavings > 0 && (
                  <div className="flex justify-between text-sm text-forest font-semibold">
                    <span>Savings</span>
                    <span>-₹{order.totalSavings?.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-sage/30 flex justify-between font-bold text-ink text-[16px]">
                  <span>Total Amount</span>
                  <span>₹{order.totalAmount?.toLocaleString('en-IN') || '0'}</span>
                </div>
              </div>
            </section>
          </div>

          {/* ──── RIGHT COLUMN: Admin actions (2/5) ──── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Details Card */}
            <section className="bg-white border border-sage/30 rounded-xl p-5 space-y-4">
              <h3 className="font-sans text-[16px] font-bold text-ink mb-2">Payment Details</h3>
              <div className="divide-y divide-[#F5F5F5] text-[13px] font-sans">
                <div className="flex justify-between items-center py-2">
                  <span className="text-[#888880]">Payment Status</span>
                  <PaymentStatusBadge status={order.paymentStatus || 'pending'} />
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[#888880]">Amount Paid</span>
                  <span className="font-sans text-[15px] font-bold text-[#2E7D32]">
                    ₹{order.totalAmount?.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[#888880]">Payment ID</span>
                  <div className="flex items-center gap-1.5">
                    {order.razorpayPaymentId ? (
                      <>
                        <span className="font-mono text-[12px] text-ink">{order.razorpayPaymentId}</span>
                        <CopyButton text={order.razorpayPaymentId} />
                      </>
                    ) : (
                      <span className="text-[#888880]">—</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-[#888880]">Payment Method</span>
                  <span className="text-ink">Razorpay (UPI / Card / Net Banking)</span>
                </div>
              </div>
            </section>
 
            <OrderDetailActions order={order} />
          </div>

        </div>
      </div>
    </>
  );
}

// ── Simple helper — no interactivity, purely presentational ─────────────────
function InfoRow({ label, value, link, bold }: { label: string; value: string; link?: string; bold?: boolean }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-4">
      <span className="font-mono text-[11px] text-mist uppercase tracking-wider shrink-0 w-24">{label}</span>
      {link ? (
        <a
          href={link}
          target={link.startsWith('http') ? '_blank' : undefined}
          rel="noopener noreferrer"
          className={`font-sans text-[13px] text-moss hover:text-forest transition-colors ${bold ? 'font-bold' : ''}`}
        >
          {value}
        </a>
      ) : (
        <span className={`font-sans text-[13px] text-ink ${bold ? 'font-bold text-forest' : ''}`}>{value}</span>
      )}
    </div>
  );
}
