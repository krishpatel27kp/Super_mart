import { NextResponse } from 'next/server';
import { getAllProducts } from '@/lib/firestore';

export async function GET() {
  try {
    const products = await getAllProducts();

    // Return fields needed by the storefront
    const safeProducts = products.map(p => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      rating: p.rating,
      reviewCount: p.reviewCount,
      images: p.images,
      highlights: p.highlights,
    }));

    return NextResponse.json(safeProducts, {
      status: 200,
      headers: {
        // Cache 5 min in browser + CDN, serve stale for 1 min while revalidating
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    console.error('GET /api/products failed:', error);
    return NextResponse.json(
      { error: 'Failed to load products. Please try again.' },
      { status: 500 }
    );
  }
}
