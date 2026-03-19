import { useRef, useCallback, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHomeFeed, type FeedItem } from '@/hooks/useHomeFeed';
import { FeedCard, Lightbox } from './FeedCard';
import { FeedSkeleton } from './FeedSkeleton';

/* ────────────────────────────────────────────────────────────────────────── */
/*  Discovery Feed — masonry grid with infinite scroll + lightbox           */
/* ────────────────────────────────────────────────────────────────────────── */

export function DiscoveryFeed({ category, search }: { category?: string; search?: string }) {
  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useHomeFeed(category, search);

  const [lightboxItem, setLightboxItem] = useState<FeedItem | null>(null);

  // Flatten all pages into a single list
  const allItems: FeedItem[] = data?.pages.flatMap((p) => p.items) ?? [];

  /* ── Intersection observer for infinite scroll ── */
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasNextPage) {
            fetchNextPage();
          }
        },
        { rootMargin: '400px' }
      );

      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  /* ── Lightbox navigation ── */
  const openLightbox = (item: FeedItem) => setLightboxItem(item);
  const closeLightbox = () => setLightboxItem(null);
  const navigateLightbox = (item: FeedItem) => setLightboxItem(item);

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <section className="container mx-auto max-w-7xl px-4 py-6">
        <FeedSkeleton count={12} />
      </section>
    );
  }

  /* ── Error state ── */
  if (isError) {
    return (
      <section className="container mx-auto max-w-7xl px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <Camera className="h-12 w-12 text-muted-foreground/40" />
          <p className="font-body text-lg text-muted-foreground">
            Something went wrong loading the feed
          </p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="gap-2 font-body"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </Button>
        </div>
      </section>
    );
  }

  /* ── Empty state ── */
  if (allItems.length === 0) {
    return (
      <section className="container mx-auto max-w-7xl px-4 py-16">
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="rounded-full bg-muted p-6">
            <Camera className="h-10 w-10 text-muted-foreground/60" />
          </div>
          <h3 className="font-display text-xl font-semibold text-foreground">
            No Content Yet
          </h3>
          <p className="max-w-sm font-body text-sm text-muted-foreground">
            Photographers haven't uploaded any work yet. Check back soon for
            stunning photography and cinematic reels.
          </p>
        </div>
      </section>
    );
  }

  /* ── Feed grid ── */
  return (
    <>
      <section className="container mx-auto max-w-7xl px-4 py-6">
        {/* Masonry */}
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
          {allItems.map((item) => (
            <FeedCard
              key={item.id}
              item={item}
              onOpenLightbox={openLightbox}
            />
          ))}
        </div>

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} className="mt-4" />

        {/* Loading more indicator */}
        {isFetchingNextPage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center py-8"
          >
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </motion.div>
        )}

        {/* End of feed */}
        {!hasNextPage && allItems.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-10 text-center font-body text-xs uppercase tracking-widest text-muted-foreground/50"
          >
            You've seen it all
          </motion.p>
        )}
      </section>

      {/* Lightbox */}
      <Lightbox
        item={lightboxItem}
        items={allItems}
        onClose={closeLightbox}
        onNavigate={navigateLightbox}
      />
    </>
  );
}
