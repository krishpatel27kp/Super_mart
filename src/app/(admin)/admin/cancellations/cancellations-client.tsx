'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, Download, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react';
import StatusBadge, { PaymentStatusBadge } from '@/components/admin/StatusBadge';

const PER_PAGE = 20;

export default function CancellationsClient({ orders: initialOrders }: { orders: any[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState('all'); // 'all', 'cancellation_requested', 'cancelled'
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Modal State
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [adminMessage, setAdminMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleProcess = async (action: 'accept' | 'decline') => {
    if (!selectedOrder) return;
    setIsProcessing(true);
    try {
      const res = await fetch('/api/admin/orders/process-cancellation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          action,
          adminMessage,
        })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      // Update local state
      setOrders(prev => prev.map(o => o.id === selectedOrder.id ? { ...o, status: data.newStatus, adminCancellationNote: adminMessage } : o));
      setSelectedOrder(null);
      setAdminMessage('');
    } catch (err: any) {
      alert(err.message || 'Failed to process cancellation');
    } finally {
      setIsProcessing(false);
    }
  };

  const filtered = useMemo(() => {
    return orders.filter(o => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        const matchName = o.deliveryAddress?.fullName?.toLowerCase().includes(q) || o.customerName?.toLowerCase().includes(q);
        const matchId = (o.friendlyId || o.id)?.toLowerCase().includes(q);
        if (!matchName && !matchId) return false;
      }
      return true;
    });
  }, [orders, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safeP = Math.min(page, totalPages);
  const paged = filtered.slice((safeP - 1) * PER_PAGE, safeP * PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="font-body text-[14px] text-muted">{filtered.length} cancellation records found</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex gap-2 flex-1">
          {[{key:'all', label:'All'}, {key:'cancellation_requested', label:'Pending Requests'}, {key:'cancelled', label:'Approved'}].map(f => (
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
            placeholder="Search cancellations..."
            className="w-full h-10 pl-10 pr-4 bg-white border border-muted/20 rounded-xl font-body text-[14px] text-ink focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all placeholder:text-muted/60"
          />
        </div>
      </div>

      <div className="bg-white border border-muted/20 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left min-w-[1000px]">
            <thead>
              <tr className="border-b border-muted/10 bg-surface/30">
                {['Order ID','Customer','Products','Amount','Status','Payment','Date','Actions'].map(h => (
                  <th key={h} className="px-5 py-4 font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em]">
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
                    <td className="px-5 py-4 font-body text-[14px] font-bold text-ink">
                      {order.deliveryAddress?.fullName || order.customerName || '—'}
                    </td>
                    <td className="px-5 py-4 font-body text-[14px] text-ink max-w-[200px] truncate">
                      <span className="font-semibold">{order.items?.map((i: any) => i.name).join(', ') || order.productName || '—'}</span>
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
                    <td className="px-5 py-4 font-body text-[13px] text-muted whitespace-nowrap">
                      {date?.toLocaleString('en-IN', { day: 'numeric', month: 'short' })}
                    </td>
                    <td className="px-5 py-4 relative">
                      {order.status === 'cancellation_requested' ? (
                        <button
                          onClick={() => { setSelectedOrder(order); setAdminMessage(''); }}
                          className="px-3 py-1.5 bg-brand text-white text-[12px] font-bold rounded-lg hover:bg-brand-dark transition-all shadow-sm"
                        >
                          Process
                        </button>
                      ) : (
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="px-3 py-1.5 bg-surface text-brand text-[12px] font-bold rounded-lg border border-brand/10 hover:bg-brand hover:text-white transition-all shadow-sm"
                        >
                          View Order
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={8} className="px-5 py-24 text-center font-body text-muted italic text-[15px]">
                    No cancellation requests found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Processing Modal ── */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-muted/10 flex justify-between items-center bg-surface/30">
              <div>
                <h3 className="font-display text-[18px] font-bold text-ink">Process Cancellation</h3>
                <p className="font-mono text-[12px] text-muted mt-1">Order {selectedOrder.friendlyId || selectedOrder.id}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-2 text-muted hover:text-ink hover:bg-surface rounded-lg transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div className="bg-brand-pale/10 border border-brand/10 p-4 rounded-xl">
                <p className="font-body text-[13px] text-muted uppercase font-bold tracking-wider mb-1">Customer Reason</p>
                <p className="font-body text-[15px] text-ink">"{selectedOrder.cancellationReason || 'No reason provided.'}"</p>
              </div>
              
              <div>
                <label className="block font-body text-[13px] text-muted uppercase font-bold tracking-wider mb-2">
                  Message to Customer (Sent via Email)
                </label>
                <textarea
                  value={adminMessage}
                  onChange={e => setAdminMessage(e.target.value)}
                  placeholder="e.g. Your order has been cancelled and refunded successfully."
                  className="w-full h-24 p-3 bg-surface border border-muted/20 rounded-xl font-body text-[14px] text-ink focus:border-brand focus:ring-4 focus:ring-brand-pale/50 outline-none transition-all resize-none"
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-muted/10 bg-surface/30 flex gap-3 justify-end">
              <button
                onClick={() => handleProcess('decline')}
                disabled={isProcessing}
                className="px-5 py-2.5 bg-white border border-muted/20 text-ink text-[14px] font-bold rounded-xl hover:bg-surface hover:text-red-600 hover:border-red-200 transition-all disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Decline Request'}
              </button>
              <button
                onClick={() => handleProcess('accept')}
                disabled={isProcessing}
                className="px-5 py-2.5 bg-red-600 text-white text-[14px] font-bold rounded-xl hover:bg-red-700 transition-all disabled:opacity-50"
              >
                {isProcessing ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : 'Approve & Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
