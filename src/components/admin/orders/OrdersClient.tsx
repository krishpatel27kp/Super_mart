'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Download, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import StatusBadge, { PaymentStatusBadge } from '@/components/admin/StatusBadge';

const STATUS_FILTERS = [
  { key: 'all',                    label: 'All'                     },
  { key: 'need_attention',         label: 'Need Attention'          },
  { key: 'cancellation_requested', label: 'Cancellation Requested'  },
  { key: 'in_production',          label: 'In Production'           },
  { key: 'shipped',                label: 'Shipped'                 },
  { key: 'delivered',              label: 'Delivered'               },
  { key: 'cancelled',              label: 'Cancelled'               },
];

const VALID_STATUSES = ['received', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancelled'];
const PER_PAGE = 20;

interface OrdersClientProps {
  orders: any[];
}

export default function OrdersClient({ orders: initialOrders }: OrdersClientProps) {
  const [orders, setOrders]         = useState(initialOrders);
  const [filter, setFilter]         = useState('all');
  const [search, setSearch]         = useState('');
  const [page, setPage]             = useState(1);


  // ── Filter + Search ──────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return orders.filter(o => {
      // Status filter
      if (filter === 'need_attention') {
        if (o.status !== 'received' && o.status !== 'confirmed') return false;
      } else if (filter !== 'all') {
        if (o.status !== filter) return false;
      }
      // Search
      if (search) {
        const q = search.toLowerCase();
        const matchName = o.deliveryAddress?.fullName?.toLowerCase().includes(q) || o.customerName?.toLowerCase().includes(q);
        const matchId   = (o.friendlyId || o.id)?.toLowerCase().includes(q);
        const matchPhone = o.deliveryAddress?.phone?.includes(q) || o.phone?.includes(q);
        if (!matchName && !matchId && !matchPhone) return false;
      }
      return true;
    });
  }, [orders, filter, search]);

  // ── Pagination ───────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safeP      = Math.min(page, totalPages);
  const paged      = filtered.slice((safeP - 1) * PER_PAGE, safeP * PER_PAGE);
  const showFrom   = filtered.length === 0 ? 0 : (safeP - 1) * PER_PAGE + 1;
  const showTo     = Math.min(safeP * PER_PAGE, filtered.length);



  // ── CSV Export ───────────────────────────────────────────────────────────
  const exportCSV = () => {
    const cols = ['Order ID','Name','Phone','Email','Address','City','State','Pincode','Products','Qty','Total Amount','Status','Payment Status','Courier','Tracking No','Date'];
    const escape = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = orders.map(o => {
      const itemsStr = o.items?.map((i: any) => `${i.quantity}x ${i.name}`).join(' | ') || o.productName || '';
      const totalQty = o.items?.reduce((acc: number, i: any) => acc + (i.quantity || 1), 0) || o.quantity || 0;
      return [
        o.friendlyId || o.id, o.deliveryAddress?.fullName || o.customerName, o.deliveryAddress?.phone || o.phone, 
        o.userEmail || o.email, `${o.deliveryAddress?.addressLine1 || o.addressLine} ${o.deliveryAddress?.addressLine2 || ''}`.trim(), 
        o.deliveryAddress?.city || o.city, o.deliveryAddress?.state || o.state, o.deliveryAddress?.pincode || o.pincode, 
        itemsStr, totalQty, o.totalAmount, o.status, o.paymentStatus || 'pending',
        o.courierName, o.trackingNumber, o.createdAt,
      ].map(escape).join(',')
    });
    const csv = [cols.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ewb-orders-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* ── Top bar ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="font-body text-[14px] text-muted">{filtered.length} orders found</p>
        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 border border-muted/30 rounded-xl font-body text-[13px] font-bold text-muted hover:bg-brand-pale/30 hover:text-brand transition-all"
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* ── Filter bar ── */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex flex-wrap gap-2 flex-1">
          {STATUS_FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => { setFilter(f.key); setPage(1); }}
              className={`px-4 py-1.5 rounded-full font-body text-[13px] font-bold transition-all ${
                filter === f.key
                   ? 'bg-brand text-white shadow-md shadow-brand/20'
                   : 'bg-white border border-muted/20 text-muted hover:text-brand hover:border-brand'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted w-4 h-4" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search orders..."
            className="w-full h-10 pl-10 pr-4 bg-white border border-muted/20 rounded-xl font-body text-[14px] text-ink focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all placeholder:text-muted/60"
          />
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white border border-muted/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[1000px]">
            <thead>
              <tr className="border-b border-muted/10 bg-surface/30">
                {['Order ID','Customer','Phone','Products','Qty','Total','Status','Payment','Date','Actions'].map(h => (
                  <th key={h} className={`px-5 py-4 font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em] ${h === 'Date' ? 'hidden md:table-cell' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-muted/10">
              {paged.length > 0 ? paged.map(order => {
                const date = order.createdAt ? new Date(order.createdAt) : null;

                return (
                  <tr key={order.id} className="group hover:bg-brand-pale/10 transition-colors">
                    <td className="px-5 py-4 font-mono text-[13px] font-bold text-ink whitespace-nowrap">
                      {order.friendlyId || order.id}
                    </td>
                    <td className="px-5 py-4 font-body text-[14px] font-bold text-ink">{order.deliveryAddress?.fullName || order.customerName || '—'}</td>
                    <td className="px-5 py-4">
                      <a href={`tel:${order.deliveryAddress?.phone || order.phone}`} className="font-mono text-[13px] text-brand hover:underline transition-all">
                        {order.deliveryAddress?.phone || order.phone || '—'}
                      </a>
                    </td>
                    <td className="px-5 py-4 font-body text-[14px] text-ink max-w-[200px] truncate" title={order.items?.map((i: any) => i.name).join(', ')}>
                      <span className="font-semibold">{order.items?.map((i: any) => i.name).join(', ') || order.productName || '—'}</span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[14px] text-ink font-bold">
                      {order.items?.reduce((acc: number, i: any) => acc + (i.quantity || 1), 0) || order.quantity || 0}
                    </td>
                    <td className="px-5 py-4 font-mono text-[14px] text-ink font-bold">
                      ₹{order.totalAmount?.toLocaleString('en-IN') || '0'}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4">
                      <PaymentStatusBadge status={order.paymentStatus || 'pending'} />
                    </td>
                    <td className="px-5 py-4 font-body text-[13px] text-muted hidden md:table-cell whitespace-nowrap">
                      {date?.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-4 relative">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3 py-1.5 bg-surface text-brand text-[12px] font-bold rounded-lg border border-brand/10 hover:bg-brand hover:text-white transition-all shadow-sm"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={10} className="px-5 py-24 text-center font-body text-muted italic text-[15px]">
                    No orders match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="font-body text-[13px] text-muted italic">
            Showing {showFrom} to {showTo} of {filtered.length} entries
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={safeP === 1}
              className="inline-flex items-center gap-1 px-4 py-2 bg-white border border-muted/20 rounded-xl font-body text-[13px] font-bold text-muted disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-pale/20 hover:text-brand transition-all shadow-sm"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={safeP === totalPages}
              className="inline-flex items-center gap-1 px-4 py-2 bg-white border border-muted/20 rounded-xl font-body text-[13px] font-bold text-muted disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-pale/20 hover:text-brand transition-all shadow-sm"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
