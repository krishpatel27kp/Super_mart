'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { Product, getDiscount } from '@/types/product';

export type FilterState = {
  categories: string[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
  minRating: number;
  minDiscount: number;
};

const DEFAULT_FILTERS: FilterState = {
  categories: [],
  brands: [],
  minPrice: 0,
  maxPrice: 0,
  minRating: 0,
  minDiscount: 0,
};

interface FilterSidebarProps {
  products: Product[];
  onFilterChange: (filters: FilterState) => void;
}

// ── Collapsible Section ───────────────────────────────────────────────────────
function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-[#EEEEEE] py-4">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between mb-3"
      >
        <span className="font-sans text-[14px] text-[#1A1A1A]" style={{ fontWeight: 700 }}>{title}</span>
        <ChevronDown
          className="w-4 h-4 text-[#9E9E9E] transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Star Display ──────────────────────────────────────────────────────────────
function Stars({ filled }: { filled: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i <= filled ? '#FF9F00' : '#EEEEEE'}>
          <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </span>
  );
}

export default function FilterSidebar({ products, onFilterChange }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const onFilterChangeRef = useRef(onFilterChange);
  onFilterChangeRef.current = onFilterChange;

  // ── Derived data from products ─────────────────────────────────────────────
  const allPrices = products.map(p => p.price ?? 0).filter(v => isFinite(v) && v > 0);
  const computedMax = allPrices.length > 0 ? Math.max(...allPrices) : 10000;

  const distinctCategories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  const distinctBrands = Array.from(new Set(products.map(p => p.brand).filter(Boolean)));
  const categoryCount = (cat: string) => products.filter(p => p.category === cat).length;
  const brandCount = (brand: string) => products.filter(p => p.brand === brand).length;

  const parseList = (param: string | null) => param ? param.split(',').filter(Boolean) : [];

  // ── Filter state ───────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<FilterState>({
    categories: parseList(searchParams.get('categories')),
    brands: parseList(searchParams.get('brands')),
    minPrice: Number(searchParams.get('minPrice') || 0),
    maxPrice: Number(searchParams.get('maxPrice') || 0),
    minRating: Number(searchParams.get('minRating') || 0),
    minDiscount: Number(searchParams.get('minDiscount') || 0),
  });

  // ── Notify parent via effect (never inside setState updater) ───────────────
  useEffect(() => {
    onFilterChangeRef.current(filters);
  }, [filters]);

  // ── URL sync ───────────────────────────────────────────────────────────────
  const pushUrl = useCallback((f: FilterState) => {
    const params = new URLSearchParams(searchParams.toString());
    if (f.categories.length) params.set('categories', f.categories.join(','));
    else params.delete('categories');
    if (f.brands.length) params.set('brands', f.brands.join(','));
    else params.delete('brands');
    if (f.minPrice) params.set('minPrice', String(f.minPrice));
    else params.delete('minPrice');
    if (f.maxPrice) params.set('maxPrice', String(f.maxPrice));
    else params.delete('maxPrice');
    if (f.minRating) params.set('minRating', String(f.minRating));
    else params.delete('minRating');
    if (f.minDiscount) params.set('minDiscount', String(f.minDiscount));
    else params.delete('minDiscount');
    router.replace('/products?' + params.toString(), { scroll: false });
  }, [router, searchParams]);

  // ── Update handler — setState only, no side-effects inside updater ─────────
  const update = useCallback((next: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...next }));
    // URL sync in a separate tick so it never runs inside the setState updater
    setFilters(prev => {
      const merged = { ...prev, ...next };
      setTimeout(() => pushUrl(merged), 0);
      return merged;
    });
  }, [pushUrl]);

  const clearAll = () => {
    const reset = { ...DEFAULT_FILTERS };
    setFilters(reset);
    const params = new URLSearchParams(searchParams.toString());
    ['categories', 'brands', 'minPrice', 'maxPrice', 'minRating', 'minDiscount'].forEach(k => params.delete(k));
    router.replace('/products?' + params.toString(), { scroll: false });
  };

  const toggleList = (key: 'categories' | 'brands', val: string) => {
    const cur = filters[key];
    const next = cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val];
    setFilters(prev => ({ ...prev, [key]: next }));
    setTimeout(() => pushUrl({ ...filters, [key]: next }), 0);
  };

  // ── Display values (NaN-safe) ──────────────────────────────────────────────
  const safeMax = isFinite(computedMax) && computedMax > 0 ? computedMax : 10000;
  const effectiveMin = isFinite(filters.minPrice) ? filters.minPrice : 0;
  const effectiveMax = isFinite(filters.maxPrice) && filters.maxPrice > 0 ? filters.maxPrice : safeMax;

  const PRICE_PRESETS = [
    { label: 'Under ₹500', min: 0, max: 500 },
    { label: '₹500–₹1,000', min: 500, max: 1000 },
    { label: '₹1,000–₹5,000', min: 1000, max: 5000 },
    { label: '₹5,000+', min: 5000, max: 0 },
  ];

  const isPresetActive = (p: typeof PRICE_PRESETS[0]) =>
    filters.minPrice === p.min && filters.maxPrice === p.max;

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.minPrice > 0 ||
    filters.maxPrice > 0 ||
    filters.minRating > 0 ||
    filters.minDiscount > 0;

  return (
    <div
      className="w-[240px] flex-shrink-0 pr-5"
      style={{
        position: 'sticky',
        top: '80px',
        maxHeight: 'calc(100vh - 96px)',
        overflowY: 'auto',
        borderRight: '1px solid #EEEEEE',
        scrollbarWidth: 'none',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#EEEEEE]">
        <span className="font-sans text-[16px]" style={{ fontWeight: 700, color: '#1A1A1A' }}>Filters</span>
        {hasActiveFilters && (
          <button onClick={clearAll} className="font-sans text-[12px] text-[#2E7D32] hover:underline">
            Clear All
          </button>
        )}
      </div>

      {/* Section 1 — Category */}
      {distinctCategories.length > 0 && (
        <FilterSection title="Category">
          <div className="space-y-2.5">
            {distinctCategories.map(cat => (
              <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(cat)}
                  onChange={() => toggleList('categories', cat)}
                  className="w-4 h-4 rounded accent-[#2E7D32] cursor-pointer"
                />
                <span className="font-sans text-[13px] text-[#1A1A1A] flex-1">{cat}</span>
                <span className="font-sans text-[11px] text-[#9E9E9E] bg-[#F5F5F5] px-1.5 py-0.5 rounded">
                  {categoryCount(cat)}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Section 2 — Price Range */}
      <FilterSection title="Price Range">
        <div className="space-y-3">
          <p className="font-mono text-[13px] text-[#1A1A1A]">
            ₹{effectiveMin.toLocaleString('en-IN')} — ₹{effectiveMax.toLocaleString('en-IN')}
          </p>
          {/* Min slider */}
          <div className="space-y-1">
            <label className="font-sans text-[11px] text-[#9E9E9E]">Min Price</label>
            <input
              type="range"
              min={0}
              max={safeMax}
              step={50}
              value={effectiveMin}
              onChange={e => {
                const val = Number(e.target.value);
                setFilters(prev => ({ ...prev, minPrice: val }));
                setTimeout(() => pushUrl({ ...filters, minPrice: val }), 0);
              }}
              className="w-full accent-[#2E7D32]"
            />
          </div>
          {/* Max slider */}
          <div className="space-y-1">
            <label className="font-sans text-[11px] text-[#9E9E9E]">Max Price</label>
            <input
              type="range"
              min={0}
              max={safeMax}
              step={50}
              value={effectiveMax}
              onChange={e => {
                const val = Number(e.target.value);
                setFilters(prev => ({ ...prev, maxPrice: val }));
                setTimeout(() => pushUrl({ ...filters, maxPrice: val }), 0);
              }}
              className="w-full accent-[#2E7D32]"
            />
          </div>
          {/* Preset Pills */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {PRICE_PRESETS.map(preset => (
              <button
                key={preset.label}
                onClick={() => {
                  setFilters(prev => ({ ...prev, minPrice: preset.min, maxPrice: preset.max }));
                  setTimeout(() => pushUrl({ ...filters, minPrice: preset.min, maxPrice: preset.max }), 0);
                }}
                className="font-sans text-[11px] px-2.5 py-1 rounded-full border transition-colors"
                style={isPresetActive(preset)
                  ? { background: '#2E7D32', color: '#fff', borderColor: '#2E7D32' }
                  : { background: '#fff', color: '#1A1A1A', borderColor: '#E0E0E0' }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </FilterSection>

      {/* Section 3 — Brand */}
      {distinctBrands.length > 0 && (
        <FilterSection title="Brand">
          <div className="space-y-2.5">
            {distinctBrands.map(brand => (
              <label key={brand} className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand)}
                  onChange={() => toggleList('brands', brand)}
                  className="w-4 h-4 rounded accent-[#2E7D32] cursor-pointer"
                />
                <span className="font-sans text-[13px] text-[#1A1A1A] flex-1">{brand}</span>
                <span className="font-sans text-[11px] text-[#9E9E9E] bg-[#F5F5F5] px-1.5 py-0.5 rounded">
                  {brandCount(brand)}
                </span>
              </label>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Section 4 — Customer Rating */}
      <FilterSection title="Customer Rating">
        <div className="space-y-2.5">
          {[4, 3, 2].map(star => (
            <label key={star} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="rating-filter"
                checked={filters.minRating === star}
                onChange={() => {
                  const val = filters.minRating === star ? 0 : star;
                  setFilters(prev => ({ ...prev, minRating: val }));
                  setTimeout(() => pushUrl({ ...filters, minRating: val }), 0);
                }}
                className="accent-[#2E7D32]"
              />
              <Stars filled={star} />
              <span className="font-sans text-[12px] text-[#757575]">&amp; above</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Section 5 — Discount */}
      <FilterSection title="Discount">
        <div className="space-y-2.5">
          {[10, 25, 50].map(pct => (
            <label key={pct} className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={filters.minDiscount === pct}
                onChange={() => {
                  const val = filters.minDiscount === pct ? 0 : pct;
                  setFilters(prev => ({ ...prev, minDiscount: val }));
                  setTimeout(() => pushUrl({ ...filters, minDiscount: val }), 0);
                }}
                className="w-4 h-4 rounded accent-[#2E7D32] cursor-pointer"
              />
              <span className="font-sans text-[13px] text-[#1A1A1A]">{pct}% or more</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );
}
