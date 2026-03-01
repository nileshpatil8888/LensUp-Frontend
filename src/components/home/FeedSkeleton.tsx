import { Skeleton } from '@/components/ui/skeleton';

const heights = [280, 360, 320, 400, 300, 340, 380, 260, 350, 310, 290, 370];

export function FeedSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="mb-4 break-inside-avoid">
          <div className="overflow-hidden rounded-xl bg-card border border-border/50">
            <Skeleton
              className="w-full"
              style={{ height: heights[i % heights.length] }}
            />
            <div className="p-3 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-7 w-7 rounded-full" />
                <Skeleton className="h-3.5 w-24 rounded" />
              </div>
              <Skeleton className="h-3 w-full rounded" />
              <Skeleton className="h-3 w-2/3 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
