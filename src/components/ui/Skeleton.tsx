// src/components/ui/Skeleton.tsx
import { cn } from '@/lib/utils';

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-8 bg-charcoal/5", className)}
      {...props}
    />
  );
}

export function PageSkeleton() {
  return (
    <div className="pt-[160px] pb-128 px-24 md:px-64 max-w-7xl mx-auto space-y-64">
      <div className="space-y-16">
        <Skeleton className="h-48 w-2/3" />
        <Skeleton className="h-24 w-1/2" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-32">
        <Skeleton className="h-300 md:h-400" />
        <Skeleton className="h-300 md:h-400" />
        <Skeleton className="h-300 md:h-400" />
      </div>
      <Skeleton className="h-200 w-full" />
    </div>
  );
}
