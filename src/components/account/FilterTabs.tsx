'use client';

import { FilterType } from './OrdersClient';

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts: Record<FilterType, number>;
}

export default function FilterTabs({ activeFilter, onFilterChange, counts }: FilterTabsProps) {
  const tabs: FilterType[] = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

  return (
    <div className="w-full bg-white border-b border-[#EEEEEE] flex overflow-x-auto scrollbar-none">
      <div className="flex gap-2 min-w-full sm:min-w-0 px-2 sm:px-0">
        {tabs.map((tab) => {
          const isActive = activeFilter === tab;
          const count = counts[tab] ?? 0;

          return (
            <button
              key={tab}
              onClick={() => onFilterChange(tab)}
              className={`flex items-center gap-1.5 px-4 py-3 font-sans text-[13px] border-b-2 transition-all whitespace-nowrap focus:outline-none ${
                isActive
                  ? 'text-[#2E7D32] border-[#2E7D32] font-semibold'
                  : 'text-[#78786C] border-transparent font-medium hover:text-[#1A1A1A]'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`text-[11px] px-1.5 py-[1px] rounded-full transition-colors ${
                  isActive
                    ? 'bg-[#E8F5E9] text-[#2E7D32]'
                    : 'bg-[#F5F5F5] text-[#888888]'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
