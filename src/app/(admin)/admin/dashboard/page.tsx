import { adminDb } from '@/lib/firebase-admin';
import Link from 'next/link';
import AdminHeader from '@/components/admin/AdminHeader';
import StatusBadge from '@/components/admin/StatusBadge';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  // ── Fetch all orders from Firestore via Admin SDK ─────────────────────────
  let allOrders: any[] = [];
  try {
    const snap = await adminDb.collection('orders').orderBy('createdAt', 'desc').get();
    allOrders = snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt ?? null,
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? data.updatedAt ?? null,
        paidAt: data.paidAt?.toDate?.()?.toISOString() ?? data.paidAt ?? null,
      };
    });
  } catch (error) {
    console.error('[Dashboard] Failed to fetch orders:', error);
  }

  // ── Compute stats ─────────────────────────────────────────────────────────
  const totalOrders = allOrders.length;

  // "New Today" — orders created after midnight today (IST / server tz)
  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);
  const newToday = allOrders.filter(o => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt);
    return d >= todayMidnight;
  }).length;

  // "Need Attention" — status is received OR confirmed (admin hasn't acted)
  const needAttention = allOrders.filter(o =>
    o.status === 'received' || o.status === 'confirmed'
  ).length;

  // Delivered count
  const deliveredCount = allOrders.filter(o => o.status === 'delivered').length;

  // Recent 10 for the table
  const recentOrders = allOrders.slice(0, 10);

  // ── Stat cards config ─────────────────────────────────────────────────────
  const stats = [
    { label: 'Total Orders',   value: totalOrders,   accent: 'border-forest'                     },
    { label: 'New Today',      value: newToday,       accent: 'border-moss'                       },
    { label: 'Need Attention', value: needAttention,  accent: 'border-[#C4A97B]', highlight: needAttention > 0 },
    { label: 'Delivered',      value: deliveredCount, accent: 'border-sage'                       },
  ];

  return (
    <>
      <AdminHeader title="Dashboard" />

      <div className="p-6 lg:p-10 space-y-10">
        {/* ── Greeting ── */}
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-[32px] font-extrabold text-ink tracking-tight">Welcome back, Admin</h2>
          <p className="font-body text-[15px] text-muted font-medium">Here's a quick overview of your store's performance today.</p>
        </div>

        {/* ── Metric cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map(stat => (
            <div
              key={stat.label}
              className={`bg-white border border-muted/10 border-l-[4px] ${stat.accent} rounded-2xl p-6 shadow-sm hover:shadow-md transition-all duration-300 ${
                (stat as any).highlight ? 'ring-1 ring-brand/10 bg-brand-pale/5' : ''
              }`}
            >
              <p className="font-display text-[12px] font-extrabold text-muted uppercase tracking-[0.1em] mb-4">{stat.label}</p>
              <p className="font-display text-[42px] font-extrabold text-ink leading-none tracking-tighter">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* ── Recent Orders ── */}
        <div className="space-y-6">
          <div className="flex justify-between items-end">
            <h3 className="font-display text-[24px] font-extrabold text-ink tracking-tight">Recent Orders</h3>
            <Link
              href="/admin/orders"
              className="font-body text-[14px] font-bold text-brand hover:underline transition-all"
            >
              View All Orders &rarr;
            </Link>
          </div>

          <div className="bg-white border border-muted/10 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-muted/5 bg-surface/30">
                    {['Order ID', 'Customer', 'Product', 'Qty', 'Status', 'Date', 'Action'].map(h => (
                      <th key={h} className={`px-5 py-4 font-display text-[11px] font-extrabold text-muted uppercase tracking-[0.12em] ${h === 'Product' || h === 'Date' ? 'hidden sm:table-cell' : ''} ${h === 'Action' ? 'text-right' : ''}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/5">
                  {recentOrders.length > 0 ? (
                    recentOrders.map((order: any) => {
                      const date = order.createdAt?.toDate
                        ? order.createdAt.toDate()
                        : new Date(order.createdAt);

                      return (
                        <tr key={order.id} className="hover:bg-brand-pale/10 transition-colors group">
                          <td className="px-5 py-4 font-mono text-[13px] text-ink font-bold">
                            {order.friendlyId || order.id}
                          </td>
                          <td className="px-5 py-4 font-body text-[14px] font-bold text-ink">
                            {order.deliveryAddress?.fullName || '—'}
                          </td>
                          <td className="px-5 py-4 font-body text-[14px] text-muted hidden sm:table-cell">
                            <span className="font-semibold text-ink/80">
                              {order.items?.map((i: any) => i.name).join(', ') || '—'}
                            </span>
                          </td>
                          <td className="px-5 py-4 font-body text-[14px] text-ink font-bold whitespace-nowrap">
                            {order.items?.reduce((acc: number, i: any) => acc + (i.quantity || 1), 0) || 0} <span className="text-[12px] opacity-60">items</span>
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="px-5 py-4 font-body text-[13px] text-muted hidden sm:table-cell whitespace-nowrap opacity-60">
                            {date.toLocaleString('en-IN', {
                              day: 'numeric', month: 'short',
                              hour: '2-digit', minute: '2-digit',
                            })}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="inline-flex items-center px-3 py-1 bg-surface text-brand text-[12px] font-bold rounded-lg border border-brand/5 hover:bg-brand hover:text-white transition-all shadow-sm"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="px-5 py-20 text-center">
                        <p className="font-body text-muted text-[15px] italic">No orders received yet. Once customers place orders, they will appear here.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
