import { Skeleton } from '@/components/ui/skeleton';

export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero skeleton */}
      <div className="relative">
        {/* Cover */}
        <Skeleton className="h-48 w-full sm:h-64 md:h-72" />
        {/* Avatar */}
        <div className="container mx-auto max-w-5xl px-4">
          <div className="-mt-16 flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:gap-8">
            <Skeleton className="h-32 w-32 shrink-0 rounded-full ring-4 ring-background sm:h-36 sm:w-36" />
            <div className="flex-1 space-y-3 pb-4 text-center sm:text-left">
              <Skeleton className="mx-auto h-7 w-48 sm:mx-0" />
              <Skeleton className="mx-auto h-4 w-32 sm:mx-0" />
              <div className="flex justify-center gap-2 sm:justify-start">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
            </div>
            <div className="flex gap-3 pb-4">
              <Skeleton className="h-9 w-28 rounded-lg" />
              <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* Stats skeleton */}
      <div className="container mx-auto max-w-5xl px-4 pt-6">
        <div className="flex justify-center gap-10 border-b border-border pb-6 sm:justify-start">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <Skeleton className="h-6 w-12" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>

      {/* Bio skeleton */}
      <div className="container mx-auto max-w-5xl px-4 pt-6">
        <div className="max-w-xl space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>

      {/* Tabs skeleton */}
      <div className="container mx-auto max-w-5xl px-4 pt-8">
        <div className="flex gap-8 border-b border-border pb-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>

      {/* Grid skeleton — masonry-style variable heights */}
      <div className="container mx-auto max-w-5xl px-4 pt-4">
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {[260, 340, 200, 300, 240, 360, 280, 220, 320, 180, 300, 250].map((h, i) => (
            <Skeleton
              key={i}
              className="mb-3 w-full rounded-lg"
              style={{ height: h }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
