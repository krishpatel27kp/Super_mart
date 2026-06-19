'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ShoppingBag } from 'lucide-react';
import FilterTabs from './FilterTabs';
import OrderCard from './OrderCard';

interface OrdersClientProps {
  initialOrders: any[];
}

export type FilterType = 'All' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [orders, setOrders] = useState<any[]>(initialOrders);
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Local handler to update status to cancellation_requested when cancelled
  const handleCancelSuccess = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? { ...order, status: 'cancellation_requested' }
          : order
      )
    );
  };

  // Compute status counts dynamically across all orders
  const counts = useMemo(() => {
    return {
      All: orders.length,
      Processing: orders.filter((o) =>
        ['payment_pending', 'confirmed', 'in_production'].includes(o.status)
      ).length,
      Shipped: orders.filter((o) => o.status === 'shipped').length,
      Delivered: orders.filter((o) => o.status === 'delivered').length,
      Cancelled: orders.filter((o) =>
        ['cancelled', 'cancellation_requested'].includes(o.status)
      ).length,
    };
  }, [orders]);

  // 1. Filter by Status Tab
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      switch (activeFilter) {
        case 'Processing':
          return ['payment_pending', 'confirmed', 'in_production'].includes(order.status);
        case 'Shipped':
          return order.status === 'shipped';
        case 'Delivered':
          return order.status === 'delivered';
        case 'Cancelled':
          return ['cancelled', 'cancellation_requested'].includes(order.status);
        case 'All':
        default:
          return true;
      }
    });
  }, [orders, activeFilter]);

  // 2. Filter by Search Query (Order ID or product name)
  const displayOrders = useMemo(() => {
    if (!searchQuery.trim()) return filteredOrders;
    
    const query = searchQuery.toLowerCase();
    return filteredOrders.filter((order) => {
      const matchId = order.id.toLowerCase().includes(query);
      const matchProduct = (order.items || []).some((item: any) =>
        item.name.toLowerCase().includes(query)
      );
      return matchId || matchProduct;
    });
  }, [filteredOrders, searchQuery]);

  const handleClearFilters = () => {
    setActiveFilter('All');
    setSearchQuery('');
  };

  return (
    <div className="space-y-5">
      {/* Filter Tabs strip */}
      <FilterTabs
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        counts={counts}
      />

      {/* Search Input bar */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
          <Search className="w-4 h-4 text-[#78786C]" />
        </span>
        <input
          type="text"
          placeholder="Search by Order ID or product name"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-10 pl-10 pr-4 bg-white border border-[#EEEEEE] rounded-lg font-sans text-[13px] text-[#1A1A1A] placeholder-[#999999] focus:outline-none focus:border-[#2E7D32] transition-colors"
        />
      </div>

      {/* Orders List Display */}
      {displayOrders.length > 0 ? (
        <div className="space-y-3">
          {displayOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onCancelSuccess={handleCancelSuccess}
            />
          ))}
        </div>
      ) : (
        /* Empty States */
        <div className="bg-white border border-[#EEEEEE] rounded-xl p-10 flex flex-col items-center justify-center text-center shadow-sm">
          {orders.length === 0 ? (
            /* Case: User has never placed an order */
            <div className="space-y-4 max-w-sm">
              <div className="mx-auto w-14 h-14 bg-[#F5F5F5] rounded-full flex items-center justify-center text-[#BDBDBD]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-display text-[20px] font-bold text-[#1A1A1A]">
                  You haven't placed any orders yet!
                </h3>
                <p className="font-sans text-[14px] text-[#78786C]">
                  When you place your first order, it will appear here.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex h-11 items-center justify-center bg-[#2E7D32] hover:bg-[#1B5E20] text-white font-display text-[14px] font-bold px-8 rounded-lg transition-colors shadow-sm"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            /* Case: Search/Filters yield no results */
            <div className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-[18px] font-bold text-[#1A1A1A]">
                  No orders found
                </h3>
                <p className="font-sans text-[14px] text-[#78786C]">
                  Try a different filter or search term
                </p>
              </div>
              <button
                onClick={handleClearFilters}
                className="font-sans text-[13px] font-semibold text-[#2E7D32] hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
