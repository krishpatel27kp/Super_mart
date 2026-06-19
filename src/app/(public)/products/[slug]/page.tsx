import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { getProductBySlug, getAllProducts } from '@/lib/firestore';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import ProductClientSidePanel from '@/components/product/ProductClientSidePanel';

export const dynamic = 'force-static';
export const revalidate = 600; // Revalidate static generation cache every 10 mins

export async function generateStaticParams() {
  // Pre-generate routes for all visible products at build time
  const products = await getAllProducts();
  return products.map(p => ({ slug: p.slug }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  
  if (!product || !product.isVisible) {
    return { title: 'Product Not Found | Super Mart' };
  }

  const firstImage = product.images?.[0] || '';

  return {
    title: `${product.name} — Buy Online | Super Mart`,
    description: product.description ? product.description.slice(0, 160) : '',
    openGraph: {
      images: firstImage ? [firstImage] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  // Fetch product from Firestore
  const product = await getProductBySlug(slug);
  
  if (!product || !product.isVisible) {
    notFound();
  }

  return (
    <div className="bg-white min-h-screen pb-24 pt-28">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6">
        
        {/* Main 2-Column Desktop layout */}
        <div className="grid grid-cols-1 md:grid-cols-[45%_55%] gap-10 items-start">
          
          {/* LEFT: Image Gallery (Sticky on Desktop) */}
          <div className="w-full md:sticky md:top-[100px]">
            <ProductImageGallery images={product.images || []} productName={product.name} />
          </div>

          {/* RIGHT: Product Info */}
          <div className="w-full">
            <ProductClientSidePanel product={product} />
          </div>

        </div>

      </div>
    </div>
  );
}
