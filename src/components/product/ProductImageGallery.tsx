'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';

interface ProductImageGalleryProps {
  images: string[];
  productName: string;
}

export default function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [coords, setCoords] = useState({ xPct: 0, yPct: 0 });
  const touchStartX = useRef<number | null>(null);

  // Provide fallback if no images exist
  const displayImages = images?.length > 0 ? images : ['/images/hero-bottle.png'];
  const selectedImage = displayImages[selectedIndex];

  // Mouse move handler for hover zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const xPct = Math.max(0, Math.min(1, x / rect.width));
    const yPct = Math.max(0, Math.min(1, y / rect.height));
    setCoords({ xPct, yPct });
  };

  // Touch handlers for mobile swipe events
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchStartX.current - touchEndX;

    // Swipe threshold: 50px
    if (diffX > 50) {
      // Swipe left -> Next image
      setSelectedIndex(prev => Math.min(displayImages.length - 1, prev + 1));
    } else if (diffX < -50) {
      // Swipe right -> Previous image
      setSelectedIndex(prev => Math.max(0, prev - 1));
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col w-full relative select-none">
      
      {/* Main image wrapper */}
      <div className="relative">
        <div
          className="relative w-full h-[400px] bg-white border border-[#EEEEEE] rounded-lg overflow-hidden cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <Image
            src={selectedImage}
            alt={`${productName} view ${selectedIndex + 1}`}
            fill
            className="object-contain p-4"
            sizes="(max-width: 768px) 100vw, 400px"
            priority
          />
        </div>

        {/* Hover Zoom Lens (Desktop only) */}
        {isHovering && (
          <div
            className="absolute top-0 w-[200px] h-[200px] border border-[#EEEEEE] rounded-lg shadow-xl bg-white pointer-events-none hidden md:block bg-no-repeat"
            style={{
              left: 'calc(100% + 20px)',
              backgroundImage: `url(${selectedImage})`,
              backgroundSize: '200%',
              backgroundPosition: `${coords.xPct * 100}% ${coords.yPct * 100}%`,
              zIndex: 50,
            }}
          />
        )}
      </div>

      {/* Thumbnails strip */}
      {displayImages.length > 1 && (
        <div className="flex items-center gap-2 mt-3 overflow-x-auto scrollbar-hide py-1">
          {displayImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedIndex(i)}
              className={`relative flex-shrink-0 w-[60px] h-[60px] rounded-md overflow-hidden border transition-all ${
                selectedIndex === i
                  ? 'border-2 border-[#2E7D32]'
                  : 'border border-[#EEEEEE] hover:border-muted'
              }`}
            >
              <div className="absolute inset-0 bg-white" />
              <Image
                src={img}
                alt={`Thumbnail ${i + 1}`}
                fill
                className="object-contain p-1"
                sizes="60px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
