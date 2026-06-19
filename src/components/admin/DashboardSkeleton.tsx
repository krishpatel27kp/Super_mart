// src/components/admin/DashboardSkeleton.tsx
import React from 'react';

export default function DashboardSkeleton() {
  return (
    <div className="space-y-10 animate-pulse">
      {/* Header Skeleton */}
      <div className="space-y-3">
        <div className="h-10 bg-muted/20 rounded-lg"></div>
        <div className="h-4 bg-muted/10 rounded-md"></div>
      </div>

      {/* Stats Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 bg-white border border-muted/20 rounded-2xl p-6">
            <div className="h-4 bg-muted/10 rounded-xl mb-4"></div>
            <div className="h-3 bg-muted/10 rounded mb-2"></div>
            <div className="h-8 bg-muted/10 rounded"></div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="h-96 bg-white border border-muted/20 rounded-2xl">
          <div className="p-6 bg-muted/10">
            <div className="h-6 bg-muted/10 rounded"></div>
          </div>
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted/10"></div>
                  <div className="space-y-2">
                    <div className="h-4 w-24 bg-muted/10 rounded"></div>
                    <div className="h-3 w-16 bg-muted/10 rounded"></div>
                  </div>
                </div>
                <div className="h-6 w-12 bg-muted/10 rounded-full"></div>
              </div>
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div className="h-48 bg-brand/10 rounded-2xl"></div>
          <div className="h-40 bg-white border border-muted/20 rounded-2xl"></div>
        </div>
      </div>
    </div>
  );
}
