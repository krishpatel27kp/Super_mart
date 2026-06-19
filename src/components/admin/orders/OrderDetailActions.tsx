'use client';

import { useState } from 'react';
import { Loader2, Check, Truck, FileText } from 'lucide-react';
import StatusBadge from '@/components/admin/StatusBadge';

const VALID_STATUSES = ['received', 'confirmed', 'in_production', 'shipped', 'delivered', 'cancellation_requested', 'cancelled'];

interface OrderDetailActionsProps {
  order: any;
}

export default function OrderDetailActions({ order }: OrderDetailActionsProps) {
  const [status, setStatus]             = useState(order.status);
  const [courierName, setCourierName]   = useState(order.courierName || '');
  const [trackingNo, setTrackingNo]     = useState(order.trackingNumber || '');
  const [adminNotes, setAdminNotes]     = useState(order.adminNotes || '');

  const [saving, setSaving]   = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const patchOrder = async (fields: Record<string, any>, key: string) => {
    setSaving(key);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, ...fields }),
      });
      if (!res.ok) throw new Error();
      setSuccess(key);
      setTimeout(() => setSuccess(null), 2500);
    } catch {
      alert('Update failed. Please try again.');
    } finally {
      setSaving(null);
    }
  };

  const inputCls = 'w-full h-10 px-3 border border-muted/40 rounded-lg font-sans text-ink bg-white focus:border-brand outline-none transition-colors';
  const btnCls = (variant: 'solid' | 'outline') =>
    `w-full h-10 rounded-lg font-sans text-[13px] font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
      variant === 'solid'
        ? 'bg-brand text-white hover:bg-brand-dark'
        : 'border border-brand/30 text-brand hover:bg-brand-pale/30'
    }`;

  return (
    <div className="space-y-5">

      {/* ── Card 1: Update Status ── */}
      <div className="bg-white border border-muted/30 rounded-xl p-5 space-y-4">
        <h4 className="font-serif text-ink flex items-center gap-2">
          <Check className="text-brand" /> Update Order Status
        </h4>
        <div className="flex items-center gap-2">
          <span className="font-mono text-muted uppercase">Current:</span>
          <StatusBadge status={status} />
        </div>
        <select
          value={status}
          onChange={e => setStatus(e.target.value)}
          className={inputCls + ' capitalize'}
        >
          {VALID_STATUSES.map(s => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <button
          onClick={() => patchOrder({ status }, 'status')}
          disabled={saving === 'status' || status === order.status}
          className={btnCls('solid')}
        >
          {saving === 'status' ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {success === 'status' ? '✓ Status Updated' : 'Update Status'}
        </button>
      </div>

      {/* ── Card 2: Shipping Details ── */}
      <div className={`bg-white border border-muted/30 rounded-xl p-5 space-y-4 ${
        status !== 'shipped' && status !== 'delivered' ? 'opacity-50 pointer-events-none' : ''
      }`}>
        <h4 className="font-serif text-ink flex items-center gap-2">
          <Truck className="text-brand" /> Shipping Details
        </h4>
        {status !== 'shipped' && status !== 'delivered' ? (
          <p className="font-sans text-muted italic">Available when order is marked as Shipped.</p>
        ) : (
          <>
            <div>
              <label className="block font-mono text-muted uppercase mb-1">Courier Name</label>
              <input
                type="text"
                value={courierName}
                onChange={e => setCourierName(e.target.value)}
                placeholder="e.g. Blue Dart, DTDC, Delhivery"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block font-mono text-muted uppercase mb-1">Tracking Number</label>
              <input
                type="text"
                value={trackingNo}
                onChange={e => setTrackingNo(e.target.value)}
                placeholder="Enter tracking number"
                className={inputCls}
              />
            </div>
            <button
              onClick={() => patchOrder({ courierName, trackingNumber: trackingNo }, 'shipping')}
              disabled={saving === 'shipping'}
              className={btnCls('outline')}
            >
              {saving === 'shipping' ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {success === 'shipping' ? '✓ Saved' : 'Save Shipping Info'}
            </button>
          </>
        )}
      </div>



      {/* ── Card 4: Admin Notes ── */}
      <div className="bg-white border border-muted/30 rounded-xl p-5 space-y-4">
        <h4 className="font-serif text-ink flex items-center gap-2">
          <FileText className="text-brand" /> Admin Notes
        </h4>
        <textarea
          value={adminNotes}
          onChange={e => setAdminNotes(e.target.value)}
          rows={4}
          placeholder="Add notes about this order — e.g. customer requested specific colour"
          className={inputCls + ' h-auto py-2.5 resize-none'}
        />
        <button
          onClick={() => patchOrder({ adminNotes }, 'notes')}
          disabled={saving === 'notes'}
          className={btnCls('outline')}
        >
          {saving === 'notes' ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {success === 'notes' ? '✓ Saved' : 'Save Notes'}
        </button>
      </div>

    </div>
  );
}
