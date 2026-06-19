'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import { Product, getDiscount } from '@/types/product';
import { useCartStore } from '@/store/cartStore';

interface ProductCardProps {
  product: Product;
  viewMode: 'grid' | 'list';
}

// ── Star Rating ───────────────────────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  const r = rating ?? 0;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => {
        const filled = i <= Math.floor(r);
        const half = !filled && i === Math.ceil(r) && r % 1 >= 0.3;
        return (
          <svg key={i} width="12" height="12" viewBox="0 0 24 24"
            fill={filled ? '#FF9F00' : half ? 'url(#half-pc)' : '#EEEEEE'}
          >
            {half && (
              <defs>
                <linearGradient id="half-pc">
                  <stop offset="50%" stopColor="#FF9F00" />
                  <stop offset="50%" stopColor="#EEEEEE" />
                </linearGradient>
              </defs>
            )}
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        );
      })}
    </div>
  );
}

// ── Wishlist hook ─────────────────────────────────────────────────────────────
const WISHLIST_KEY = 'supermart_wishlist';

function useWishlist(productId: string) {
  const [wishlisted, setWishlisted] = useState(false);
  useEffect(() => {
    const stored: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    setWishlisted(stored.includes(productId));
  }, [productId]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const stored: string[] = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    const next = stored.includes(productId)
      ? stored.filter(id => id !== productId)
      : [...stored, productId];
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    setWishlisted(prev => !prev);
  };
  return { wishlisted, toggle };
}

// ── Grid Card ─────────────────────────────────────────────────────────────────
function GridCard({ product }: { product: Product }) {
  const { wishlisted, toggle } = useWishlist(product.id);
  const addToCart = useCartStore(s => s.addToCart);

  // Safe fallbacks for legacy Firestore docs that predate the new schema
  const price = product.price ?? 0;
  const mrp = product.mrp ?? 0;
  const rating = product.rating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const stock = product.stock ?? 0;
  const discount = getDiscount(product);
  const coverImage = product.images?.[0] || '/images/placeholder.png';
  const outOfStock = stock === 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex flex-col bg-white border border-[#EEEEEE] rounded-lg overflow-hidden transition-all duration-200 hover:border-[#2E7D32] hover:shadow-[0_2px_12px_rgba(46,125,50,0.10)]"
    >
      {/* Image */}
      <div className="relative h-[220px] bg-white p-2 overflow-hidden flex-shrink-0">
        <Image
          src={coverImage}
          alt={product.name}
          fill
          className="object-contain transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {discount > 0 && (
          <span
            className="absolute top-0 left-0 font-mono text-[11px] font-semibold text-white px-2 py-1"
            style={{ background: '#FF6B00', borderRadius: '0 0 6px 0' }}
          >
            {discount}% off
          </span>
        )}
        <button
          onClick={toggle}
          className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-white shadow transition-transform duration-150 hover:scale-110"
          aria-label="Add to wishlist"
        >
          <Heart className="w-4 h-4" fill={wishlisted ? '#E53935' : 'none'} stroke={wishlisted ? '#E53935' : '#9E9E9E'} />
        </button>
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1">
        <p className="font-sans text-[11px] uppercase tracking-[0.06em] text-[#9E9E9E] mb-1">
          {product.brand || ''}
        </p>
        <p
          className="font-sans text-[14px] font-medium text-[#1A1A1A] mb-2 leading-snug"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {product.name}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <StarRating rating={rating} />
          <span className="font-sans text-[13px] font-semibold text-[#1A1A1A]">{rating.toFixed(1)}</span>
          <span className="font-sans text-[12px] text-[#9E9E9E]">({reviewCount.toLocaleString('en-IN')})</span>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 flex-wrap mb-1">
          <span className="font-sans text-[18px] font-extrabold text-[#1A1A1A]">
            ₹{price.toLocaleString('en-IN')}
          </span>
          {mrp > price && (
            <span className="font-sans text-[13px] text-[#9E9E9E] line-through">
              ₹{mrp.toLocaleString('en-IN')}
            </span>
          )}
          {discount > 0 && (
            <span className="font-sans text-[12px] font-semibold text-[#2E7D32]">{discount}% off</span>
          )}
        </div>

        {/* Delivery */}
        <p className="font-sans text-[11px] text-[#9E9E9E] mb-3">
          {price >= 499 ? 'Free delivery' : '₹49 delivery'}
        </p>

        {/* Add to Cart */}
        <button
          onClick={(e) => { e.preventDefault(); if (!outOfStock) addToCart(product, 1); }}
          disabled={outOfStock}
          className="mt-auto w-full h-9 font-sans text-[13px] font-bold rounded-md flex items-center justify-center gap-1.5 transition-colors"
          style={outOfStock
            ? { background: '#EEEEEE', color: '#9E9E9E', cursor: 'not-allowed' }
            : { background: '#2E7D32', color: '#fff' }}
        >
          {outOfStock ? 'Out of Stock' : (
            <><ShoppingCart className="w-3.5 h-3.5" /> Add to Cart</>
          )}
        </button>
      </div>
    </Link>
  );
}

// ── List Card ─────────────────────────────────────────────────────────────────
function ListCard({ product }: { product: Product }) {
  const { wishlisted, toggle } = useWishlist(product.id);
  const addToCart = useCartStore(s => s.addToCart);

  // Safe fallbacks for legacy Firestore docs that predate the new schema
  const price = product.price ?? 0;
  const mrp = product.mrp ?? 0;
  const rating = product.rating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const stock = product.stock ?? 0;
  const discount = getDiscount(product);
  const coverImage = product.images?.[0] || '/images/placeholder.png';
  const outOfStock = stock === 0;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group relative flex gap-5 bg-white border border-[#EEEEEE] rounded-lg p-4 overflow-hidden transition-all duration-200 hover:border-[#2E7D32] hover:shadow-[0_2px_12px_rgba(46,125,50,0.10)]"
    >
      {/* Image */}
      <div className="relative w-[180px] h-[180px] flex-shrink-0 bg-white rounded-md overflow-hidden">
        <Image
          src={coverImage}
          alt={product.name}
          fill
          className="object-contain transition-transform duration-300 group-hover:scale-105"
          sizes="180px"
        />
        {discount > 0 && (
          <span
            className="absolute top-0 left-0 font-mono text-[11px] font-semibold text-white px-2 py-1"
            style={{ background: '#FF6B00', borderRadius: '0 0 6px 0' }}
          >
            {discount}% off
          </span>
        )}
        <button
          onClick={toggle}
          className="absolute top-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-white shadow transition-transform duration-150 hover:scale-110"
        >
          <Heart className="w-4 h-4" fill={wishlisted ? '#E53935' : 'none'} stroke={wishlisted ? '#E53935' : '#9E9E9E'} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <p className="font-sans text-[11px] uppercase tracking-[0.06em] text-[#9E9E9E] mb-0.5">
          {product.brand || ''}
        </p>
        <p
          className="font-sans text-[15px] font-medium text-[#1A1A1A] mb-2 leading-snug"
          style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {product.name}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <StarRating rating={rating} />
          <span className="font-sans text-[13px] font-semibold text-[#1A1A1A]">{rating.toFixed(1)}</span>
          <span className="font-sans text-[12px] text-[#9E9E9E]">({reviewCount.toLocaleString('en-IN')})</span>
        </div>

        {/* Highlights */}
        {product.highlights?.slice(0, 3).map((h, i) => (
          <p key={i} className="font-sans text-[13px] text-[#757575] leading-relaxed before:content-['•'] before:text-[#2E7D32] before:mr-1.5">
            {h}
          </p>
        ))}

        {/* Price */}
        <div className="flex items-baseline gap-2 flex-wrap mt-2 mb-1">
          <span className="font-sans text-[18px] font-extrabold text-[#1A1A1A]">
            ₹{price.toLocaleString('en-IN')}
          </span>
          {mrp > price && (
            <span className="font-sans text-[13px] text-[#9E9E9E] line-through">
              ₹{mrp.toLocaleString('en-IN')}
            </span>
          )}
          {discount > 0 && (
            <span className="font-sans text-[12px] font-semibold text-[#2E7D32]">{discount}% off</span>
          )}
        </div>

        {/* Delivery */}
        <p className="font-sans text-[11px] text-[#9E9E9E] mb-4">
          {price >= 499 ? 'Free delivery' : '₹49 delivery'}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3 mt-auto">
          <button
            onClick={(e) => { e.preventDefault(); if (!outOfStock) addToCart(product, 1); }}
            disabled={outOfStock}
            className="h-10 px-6 font-sans text-[14px] font-bold rounded-lg flex items-center gap-2 transition-colors"
            style={outOfStock
              ? { background: '#EEEEEE', color: '#9E9E9E', cursor: 'not-allowed' }
              : { background: '#2E7D32', color: '#fff' }}
          >
            {outOfStock ? 'Out of Stock' : (
              <><ShoppingCart className="w-4 h-4" /> Add to Cart</>
            )}
          </button>
          <span
            onClick={(e) => e.stopPropagation()}
            className="font-sans text-[14px] font-semibold text-[#2E7D32] hover:underline cursor-pointer"
          >
            View Details →
          </span>
        </div>
      </div>
    </Link>
  );
}

// ── Main Export ───────────────────────────────────────────────────────────────
export default function ProductCard({ product, viewMode }: ProductCardProps) {
  return viewMode === 'grid'
    ? <GridCard product={product} />
    : <ListCard product={product} />;
}
