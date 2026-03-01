import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

/* ════════════════════════════════════════════════════════════════════════════
   ProfileSkeletonNew — Photography-themed skeleton loader
   with smooth reveal animation
   ════════════════════════════════════════════════════════════════════════ */

export function ProfileSkeletonNew() {
  return (
    <motion.div
      className="min-h-screen bg-background"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Cover skeleton */}
      <div className="relative">
        <Skeleton className="h-56 w-full sm:h-72 md:h-80 rounded-none" />
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Avatar + identity */}
      <div className="container mx-auto max-w-5xl px-4">
        <div className="-mt-20 flex flex-col items-center gap-5 sm:-mt-24 sm:flex-row sm:items-end sm:gap-8">
          {/* Avatar pulse */}
          <div className="relative z-10">
            <Skeleton className="h-40 w-40 rounded-full ring-4 ring-background" />
            <div className="absolute inset-0 rounded-full animate-pulse bg-gradient-to-br from-amber-500/10 to-transparent" />
          </div>

          <div className="flex-1 space-y-3 pb-4 text-center sm:text-left">
            <Skeleton className="mx-auto h-8 w-52 sm:mx-0 rounded-lg" />
            <Skeleton className="mx-auto h-4 w-32 sm:mx-0 rounded-md" />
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

      {/* Stats skeleton */}
      <div className="container mx-auto max-w-5xl px-4 pt-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton
              key={i}
              className="h-20 rounded-xl"
              style={{ animationDelay: `${i * 100}ms` }}
            />
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="container mx-auto max-w-5xl px-4 py-6">
        <Skeleton className="h-px w-full" />
      </div>

      {/* Tabs skeleton */}
      <div className="container mx-auto max-w-5xl px-4">
        <div className="flex gap-8 border-b border-border pb-3">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>

      {/* Grid skeleton — masonry-style */}
      <div className="container mx-auto max-w-5xl px-4 pt-6">
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
          {[260, 340, 200, 300, 240, 360, 280, 220, 320, 180, 300, 250].map((h, i) => (
            <Skeleton
              key={i}
              className="mb-3 w-full rounded-lg"
              style={{ height: h, animationDelay: `${i * 50}ms` }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
