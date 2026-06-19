import { Suspense } from 'react';
import { getAllProducts } from '@/lib/firestore';
import { unstable_cache } from 'next/cache';
import ProductGrid from '@/components/product/ProductGrid';
import { Loader2 } from 'lucide-react';

export const metadata = {
  title: 'Products — Super Mart',
  description: 'Browse thousands of quality products across Electronics, Clothing, Home & Kitchen and more.',
};

const getCachedProducts = unstable_cache(
  async () => getAllProducts(),
  ['products-list'],
  { revalidate: 300 }
);

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ProductsPage({ searchParams }: Props) {
  const resolvedParams = await searchParams;
  const searchQuery = typeof resolvedParams.search === 'string' ? resolvedParams.search : '';

  const products = await getCachedProducts().catch(() => []);

  return (
    <div className="bg-[#F8F8F8] min-h-screen">
      {/* Page header */}
      <div className="bg-white border-b border-[#EEEEEE] pt-24 pb-6">
        <div className="max-w-[1300px] mx-auto px-4 md:px-6">
          <h1 className="font-sans text-[22px] font-bold text-[#1A1A1A] mb-0.5">
            {searchQuery ? `Results for "${searchQuery}"` : 'All Products'}
          </h1>
          <p className="font-sans text-[13px] text-[#9E9E9E]">
            {searchQuery
              ? `Showing products matching your search`
              : 'Quality products, delivered to your door.'}
          </p>
        </div>
      </div>

      {/* Main layout */}
      <div className="max-w-[1300px] mx-auto px-4 md:px-6 py-6">
        <Suspense fallback={
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-[#2E7D32]" />
          </div>
        }>
          <ProductGrid products={products} searchQuery={searchQuery} />
        </Suspense>
      </div>
    </div>
  );
}
