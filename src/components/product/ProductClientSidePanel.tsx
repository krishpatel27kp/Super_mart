'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCartStore, useBuyNowStore } from '@/store/cartStore';
import StarRating from './StarRating';
import type { Product } from '@/types/product';

interface ProductClientSidePanelProps {
  product: Product;
}

export default function ProductClientSidePanel({ product }: ProductClientSidePanelProps) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  const addToCart = useCartStore(s => s.addToCart);
  const openDrawer = useCartStore(s => s.openDrawer);
  const setBuyNowItem = useBuyNowStore(s => s.setBuyNowItem);

  const price = product.price ?? 0;
  const mrp = product.mrp ?? price;
  const stock = product.stock ?? 0;
  const rating = product.rating ?? 0;
  const reviewCount = product.reviewCount ?? 0;
  const returnDays = product.returnDays ?? 7;
  const deliveryDays = product.deliveryDays ?? 5;

  const maxQty = Math.min(stock, 10);
  const discountAmount = mrp - price;
  const discountPercent = mrp > price ? Math.round((discountAmount / mrp) * 100) : 0;

  // Calculate estimated delivery date
  const estDate = new Date();
  estDate.setDate(estDate.getDate() + deliveryDays);
  const formattedDate = estDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const handleAddToCart = () => {
    if (stock > 0) {
      addToCart(product, qty);
      openDrawer();
    }
  };

  const handleBuyNow = () => {
    if (stock > 0) {
      setBuyNowItem(product, qty);
      router.push('/checkout?buynow=true');
    }
  };

  // Truncated Description helper
  const descriptionText = product.description || '';
  const shouldTruncate = descriptionText.length > 300;
  const displayedDescription = shouldTruncate && !isDescExpanded
    ? `${descriptionText.slice(0, 300)}...`
    : descriptionText;

  return (
    <div className="flex flex-col font-sans text-[#2C2C24] pb-24 md:pb-0 select-none">
      
      {/* ── BREADCRUMB ── */}
      <nav className="flex items-center gap-1 text-[12px] text-muted-foreground font-medium">
        <span>Home</span>
        <span>&gt;</span>
        <span>{product.category || 'General'}</span>
        <span>&gt;</span>
        <span className="font-semibold">{product.brand || 'Generic'}</span>
      </nav>

      {/* ── PRODUCT NAME ── */}
      <h1 className="font-display text-[22px] font-bold text-[#1A1A1A] mt-2 leading-tight">
        {product.name}
      </h1>

      {/* ── RATING & STOCK ROW ── */}
      <div className="flex items-center gap-3 mt-2.5 flex-wrap">
        <div className="flex items-center gap-1.5">
          <span className="text-[14px] font-semibold text-[#1A1A1A]">{rating.toFixed(1)}</span>
          <StarRating rating={rating} size={14} />
          <span className="text-[14px] text-muted-foreground">({reviewCount} ratings)</span>
        </div>
        
        <span className="text-muted-foreground/30">|</span>

        {/* Stock status indicator */}
        {stock > 10 ? (
          <span className="text-[14px] font-semibold text-[#2E7D32]">In Stock</span>
        ) : stock >= 1 ? (
          <span className="text-[14px] font-semibold text-[#FF6B00]">Only {stock} left!</span>
        ) : (
          <span className="text-[14px] font-semibold text-[#C62828]">Currently Unavailable</span>
        )}
      </div>

      <div className="h-[1px] bg-[#EEEEEE] my-3.5" />

      {/* ── PRICE SECTION ── */}
      <div className="space-y-1">
        {mrp > price && (
          <div className="flex items-center gap-1 text-[12px] text-muted-foreground font-medium">
            <span>M.R.P:</span>
            <span className="line-through">₹{mrp.toLocaleString('en-IN')}</span>
          </div>
        )}
        
        <div className="font-display text-[32px] font-extrabold text-[#1A1A1A] leading-none">
          ₹{price.toLocaleString('en-IN')}
        </div>

        {mrp > price && (
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[14px] font-semibold text-[#2E7D32]">
              Save ₹{discountAmount.toLocaleString('en-IN')} ({discountPercent}% off)
            </span>
          </div>
        )}

        <p className="text-[11px] text-muted-foreground font-medium mt-1">Inclusive of all taxes</p>
      </div>

      {/* ── DELIVERY INFO CARD ── */}
      <div className="bg-[#F5F5F5] rounded-lg p-3.5 mt-4 space-y-2 border border-muted/5">
        <div className="text-[13px] font-semibold text-[#1A1A1A]">
          🚚 {price >= 499 ? 'FREE Delivery' : '₹49 Delivery Charge'}
        </div>
        <div className="text-[13px] text-muted-foreground font-medium">
          Estimated delivery by <span className="font-bold text-[#1A1A1A]">{formattedDate}</span>
        </div>
        <div className="text-[13px] text-muted-foreground font-medium">
          Return within <span className="font-bold text-[#1A1A1A]">{returnDays} days</span>
        </div>
      </div>

      {/* ── QUANTITY SELECTOR ── */}
      {stock > 0 && (
        <div className="mt-4">
          <label className="block text-[13px] font-semibold text-[#1A1A1A] mb-1.5">Quantity</label>
          <div className="inline-flex items-center border border-[#EEEEEE] rounded-lg overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-10 h-10 flex items-center justify-center bg-[#F5F5F5] border-r border-[#EEEEEE] hover:bg-[#EAEAEA] active:bg-[#DFDFDF] transition-colors text-lg font-bold"
            >
              −
            </button>
            <span className="w-10 text-center font-display text-[15px] font-bold text-[#1A1A1A]">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty(Math.min(maxQty, qty + 1))}
              className="w-10 h-10 flex items-center justify-center bg-[#F5F5F5] border-l border-[#EEEEEE] hover:bg-[#EAEAEA] active:bg-[#DFDFDF] transition-colors text-lg font-bold"
            >
              +
            </button>
          </div>

          {stock <= 5 && (
            <p className="text-[12px] text-[#FF6B00] font-semibold mt-1.5">
              ⚠ Only {stock} units left in stock
            </p>
          )}
        </div>
      )}

      {/* ── ACTION BUTTONS (INLINE ON DESKTOP) ── */}
      <div className="hidden md:block mt-5">
        {stock > 0 ? (
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className="w-full h-[52px] bg-[#2E7D32] text-white font-display text-[16px] font-bold rounded-lg hover:bg-[#1B5E20] active:scale-[0.99] transition-all shadow-md shadow-green-900/10"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="w-full h-[52px] bg-[#FF9F00] text-white font-display text-[16px] font-bold rounded-lg hover:bg-[#F57C00] active:scale-[0.99] transition-all shadow-md shadow-orange-950/10"
            >
              Buy Now
            </button>
          </div>
        ) : (
          <button
            disabled
            type="button"
            className="w-full h-[52px] bg-[#EEEEEE] text-[#9E9E9E] font-display text-[16px] font-bold rounded-lg cursor-not-allowed"
          >
            Currently Unavailable
          </button>
        )}
      </div>

      <div className="text-[12px] text-muted-foreground font-medium mt-3">
        Sold by: <span className="text-[#1A1A1A] font-semibold">Super Mart</span>
      </div>
      <div className="text-[12px] text-[#2E7D32] font-semibold mt-1">
        {returnDays}-day easy return policy
      </div>

      {/* ── PRODUCT HIGHLIGHTS ── */}
      {product.highlights?.length > 0 && (
        <div className="mt-6 border-t border-[#EEEEEE] pt-5">
          <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-3">About this item</h3>
          <ul className="space-y-2.5">
            {product.highlights.map((h, i) => (
              <li key={i} className="flex gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D32] flex-shrink-0 mt-2" />
                <span className="text-[14px] text-[#424242] font-medium leading-relaxed">{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── SPECIFICATIONS TABLE ── */}
      {product.specifications?.length > 0 && (
        <div className="mt-6 border-t border-[#EEEEEE] pt-5">
          <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-3">Product details</h3>
          <table className="w-full border-collapse border border-[#EEEEEE] mt-2.5">
            <tbody>
              {product.specifications.map((spec) => (
                <tr key={spec.key} className="border-b border-[#EEEEEE] last:border-b-0">
                  <td className="w-[40%] bg-[#F5F5F5] p-2 px-3.5 text-[13px] text-muted-foreground font-semibold border-r border-[#EEEEEE]">
                    {spec.key}
                  </td>
                  <td className="bg-white p-2 px-3.5 text-[13px] text-[#1A1A1A] font-semibold">
                    {spec.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── PRODUCT DESCRIPTION ── */}
      {descriptionText && (
        <div className="mt-6 border-t border-[#EEEEEE] pt-5">
          <h3 className="text-[15px] font-bold text-[#1A1A1A] mb-2">Product description</h3>
          <p className="text-[14px] text-[#424242] leading-relaxed font-medium">
            {displayedDescription}
          </p>
          
          {shouldTruncate && (
            <button
              type="button"
              onClick={() => setIsDescExpanded(!isDescExpanded)}
              className="text-[#2E7D32] hover:text-[#1B5E20] font-bold text-[13px] mt-1.5 cursor-pointer underline transition-colors"
            >
              {isDescExpanded ? 'Read less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      {/* ── MOBILE STICKY BOTTOM BAR ── */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#EEEEEE] shadow-[0_-2px_8px_rgba(0,0,0,0.08)] p-2.5 px-4 z-40 flex items-center gap-2.5 safe-bottom">
        {stock > 0 ? (
          <>
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 h-12 bg-[#2E7D32] text-white font-display text-[14px] font-bold rounded-lg hover:bg-[#1B5E20] active:scale-[0.98] transition-colors"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 h-12 bg-[#FF9F00] text-white font-display text-[14px] font-bold rounded-lg hover:bg-[#F57C00] active:scale-[0.98] transition-colors"
            >
              Buy Now
            </button>
          </>
        ) : (
          <button
            disabled
            type="button"
            className="w-full h-12 bg-[#EEEEEE] text-[#9E9E9E] font-display text-[14px] font-bold rounded-lg cursor-not-allowed"
          >
            Currently Unavailable
          </button>
        )}
      </div>
    </div>
  );
}
