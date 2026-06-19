'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, List, ChevronLeft, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { Product, getDiscount } from '@/types/product';
import FilterSidebar, { FilterState } from './FilterSidebar';
import ProductCard from './ProductCard';

const PAGE_SIZE = 24;

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

type ViewMode = 'grid' | 'list';
type SortMode = 'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'newest';

interface ProductGridProps {
  products: Product[];
  searchQuery?: string;
}

export default function ProductGrid({ products, searchQuery = '' }: ProductGridProps) {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    brands: [],
    minPrice: 0,
    maxPrice: 0,
    minRating: 0,
    minDiscount: 0,
  });
  const [sort, setSort] = useState<SortMode>('relevance');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const handleFilterChange = useCallback((f: FilterState) => {
    setFilters(f);
    setPage(1);
  }, []);

  // ── Filter ────────────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    let result = [...products];
    if (filters.categories.length > 0)
      result = result.filter(p => filters.categories.includes(p.category));
    if (filters.brands.length > 0)
      result = result.filter(p => filters.brands.includes(p.brand));
    if (filters.minPrice > 0)
      result = result.filter(p => p.price >= filters.minPrice);
    if (filters.maxPrice > 0)
      result = result.filter(p => p.price <= filters.maxPrice);
    if (filters.minRating > 0)
      result = result.filter(p => p.rating >= filters.minRating);
    if (filters.minDiscount > 0)
      result = result.filter(p => getDiscount(p) >= filters.minDiscount);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return result;
  }, [products, filters, searchQuery]);

  // ── Sort ─────────────────────────────────────────────────────────────────
  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sort) {
      case 'price_asc': return arr.sort((a, b) => a.price - b.price);
      case 'price_desc': return arr.sort((a, b) => b.price - a.price);
      case 'rating': return arr.sort((a, b) => b.rating - a.rating);
      case 'newest': return arr.sort((a, b) => {
        const aT = a.createdAt?.seconds ?? 0;
        const bT = b.createdAt?.seconds ?? 0;
        return bT - aT;
      });
      default: return arr;
    }
  }, [filtered, sort]);

  // ── Pagination ────────────────────────────────────────────────────────────
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const goToPage = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 200, behavior: 'smooth' });
  };

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.minPrice > 0 ||
    filters.maxPrice > 0 ||
    filters.minRating > 0 ||
    filters.minDiscount > 0;

  // ── Mobile bottom-sheet filter sidebar ───────────────────────────────────
  const MobileFilterSheet = (
    <AnimatePresence>
      {showMobileFilters && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowMobileFilters(false)}
            className="fixed inset-0 z-[90] bg-black/40"
          />
          {/* Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[100] bg-white"
            style={{ borderRadius: '16px 16px 0 0', maxHeight: '85vh', overflowY: 'auto' }}
          >
            {/* Sheet header */}
            <div className="sticky top-0 bg-white flex items-center justify-between px-5 py-4 border-b border-[#EEEEEE]">
              <span className="font-sans text-[16px] font-bold text-[#1A1A1A]">Filters</span>
              <button onClick={() => setShowMobileFilters(false)}>
                <X className="w-5 h-5 text-[#9E9E9E]" />
              </button>
            </div>
            <div className="px-5 pb-28">
              <FilterSidebar
                products={products}
                onFilterChange={(f) => { handleFilterChange(f); }}
              />
            </div>
            {/* Sticky footer */}
            <div className="sticky bottom-0 bg-white border-t border-[#EEEEEE] flex gap-3 px-5 py-4">
              <button
                onClick={() => setShowMobileFilters(false)}
                className="flex-1 h-12 bg-[#2E7D32] text-white font-sans font-bold text-[15px] rounded-lg"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <div className="flex gap-0" style={{ alignItems: 'flex-start' }}>

      {/* ── Desktop Sidebar ───────────────────────────────────────────────── */}
      <div className="hidden md:block">
        <FilterSidebar products={products} onFilterChange={handleFilterChange} />
      </div>

      {/* ── Main Area ─────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 pl-0 md:pl-6">

        {/* Mobile filter button */}
        <div className="md:hidden mb-4">
          <button
            onClick={() => setShowMobileFilters(true)}
            className="w-full h-11 flex items-center justify-center gap-2 border-[1.5px] border-[#2E7D32] text-[#2E7D32] font-sans text-[14px] font-semibold rounded-lg"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {hasActiveFilters && `(Active)`}
          </button>
        </div>

        {/* Top bar */}
        <div
          className="sticky z-30 bg-white flex items-center justify-between py-3 mb-5 border-b border-[#EEEEEE]"
          style={{ top: '64px' }}
        >
          <div>
            {searchQuery ? (
              <p className="font-sans text-[14px] text-[#757575]">
                Results for <span className="font-semibold text-[#1A1A1A]">"{searchQuery}"</span>
                {' '}({sorted.length})
              </p>
            ) : (
              <p className="font-sans text-[14px] text-[#757575]">
                <span className="font-semibold text-[#1A1A1A]">{sorted.length}</span> results
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              value={sort}
              onChange={e => { setSort(e.target.value as SortMode); setPage(1); }}
              className="font-sans text-[13px] border border-[#EEEEEE] rounded-md px-3 py-1.5 text-[#1A1A1A] focus:outline-none focus:border-[#2E7D32]"
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            {/* View toggle */}
            <div className="hidden sm:flex items-center border border-[#EEEEEE] rounded-md overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className="p-1.5 transition-colors"
                style={{ background: viewMode === 'grid' ? '#2E7D32' : '#fff', color: viewMode === 'grid' ? '#fff' : '#9E9E9E' }}
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className="p-1.5 transition-colors"
                style={{ background: viewMode === 'list' ? '#2E7D32' : '#fff', color: viewMode === 'list' ? '#fff' : '#9E9E9E' }}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Grid / List */}
        <AnimatePresence mode="wait">
          {paged.length > 0 ? (
            <motion.div
              key={`${sort}-${page}-${viewMode}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {paged.map(product => (
                    <ProductCard key={product.id} product={product} viewMode="grid" />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {paged.map(product => (
                    <ProductCard key={product.id} product={product} viewMode="list" />
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <svg className="w-12 h-12 text-[#CCCCCC] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2}
                  d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <p className="font-sans text-[18px] font-bold text-[#1A1A1A] mb-2">No products found</p>
              <p className="font-sans text-[14px] text-[#757575] mb-6">Try adjusting your filters or search terms</p>
              <button
                onClick={() => handleFilterChange({ categories: [], brands: [], minPrice: 0, maxPrice: 0, minRating: 0, minDiscount: 0 })}
                className="font-sans text-[14px] font-semibold text-[#2E7D32] border border-[#2E7D32] px-5 py-2 rounded-lg hover:bg-green-50 transition-colors"
              >
                Clear all filters
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10 flex-wrap">
            <button
              onClick={() => goToPage(page - 1)}
              disabled={page === 1}
              className="flex items-center gap-1 font-sans text-[13px] px-3 py-2 rounded-lg border border-[#EEEEEE] text-[#1A1A1A] disabled:opacity-30 hover:border-[#2E7D32] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
              .reduce((acc: (number | '...')[], p, idx, arr) => {
                if (idx > 0 && typeof arr[idx - 1] === 'number' && (p as number) - (arr[idx - 1] as number) > 1)
                  acc.push('...');
                acc.push(p);
                return acc;
              }, [])
              .map((p, i) =>
                p === '...' ? (
                  <span key={`dots-${i}`} className="font-sans text-[13px] text-[#9E9E9E] px-2">…</span>
                ) : (
                  <button
                    key={p}
                    onClick={() => goToPage(p as number)}
                    className="w-9 h-9 font-sans text-[13px] rounded-lg border transition-colors"
                    style={p === page
                      ? { background: '#2E7D32', color: '#fff', borderColor: '#2E7D32' }
                      : { background: '#fff', color: '#1A1A1A', borderColor: '#EEEEEE' }}
                  >
                    {p}
                  </button>
                )
              )}
            <button
              onClick={() => goToPage(page + 1)}
              disabled={page === totalPages}
              className="flex items-center gap-1 font-sans text-[13px] px-3 py-2 rounded-lg border border-[#EEEEEE] text-[#1A1A1A] disabled:opacity-30 hover:border-[#2E7D32] transition-colors"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile filter sheet */}
      {MobileFilterSheet}
    </div>
  );
}
