'use client';

import React from 'react';

interface StarRatingProps {
  rating: number;
  size?: number;
}

export default function StarRating({ rating, size = 14 }: StarRatingProps) {
  const r = rating ?? 0;
  // Generate a unique ID for the gradient definition to prevent page conflicts
  const gradientId = `star-grad-${Math.random().toString(36).substring(2, 9)}`;

  return (
    <div className="flex items-center gap-0.5" style={{ height: size }}>
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="50%" stopColor="#FF9F00" />
            <stop offset="50%" stopColor="#EEEEEE" />
          </linearGradient>
        </defs>
      </svg>

      {[1, 2, 3, 4, 5].map(i => {
        const isFilled = i <= Math.floor(r);
        const isHalf = !isFilled && i === Math.ceil(r) && r % 1 >= 0.5;

        return (
          <svg
            key={i}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={isFilled ? '#FF9F00' : isHalf ? `url(#${gradientId})` : '#EEEEEE'}
            className="flex-shrink-0"
          >
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        );
      })}
    </div>
  );
}
