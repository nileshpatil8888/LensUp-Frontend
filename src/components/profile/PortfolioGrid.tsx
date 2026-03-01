import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, ImageOff, X, ChevronLeft, ChevronRight, Camera } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import type { FeedResponse } from '@/types/feed.types';

/* ════════════════════════════════════════════════════════════════════════════
   Masonry Portfolio Grid — the visual core of a photographer profile
   ════════════════════════════════════════════════════════════════════════ */

interface PortfolioGridProps {
  posts: FeedResponse[] | undefined;
  isLoading: boolean;
  emptyMessage?: string;
}

export function PortfolioGrid({
  posts,
  isLoading,
  emptyMessage = 'No Work Uploaded Yet',
}: PortfolioGridProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const openLightbox = useCallback((i: number) => setLightboxIndex(i), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  if (isLoading) {
    return (
      <div className="columns-2 gap-3 sm:columns-3 lg:columns-4">
        {[280, 360, 220, 320, 260, 380, 240, 300, 340, 200, 310, 270].map(
          (h, i) => (
            <Skeleton
              key={i}
              className="mb-3 w-full rounded-lg"
              style={{ height: h }}
            />
          )
        )}
      </div>
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <EmptyState
        icon={<Camera className="h-12 w-12" />}
        title={emptyMessage}
        subtitle="Start uploading your best shots to build your portfolio."
      />
    );
  }

  return (
    <>
      {/* Masonry grid */}
      <motion.div
        className="columns-2 gap-3 sm:columns-3 lg:columns-4"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
      >
        {posts.map((post, idx) => (
          <PortfolioItem
            key={post.postId}
            post={post}
            onClick={() => openLightbox(idx)}
          />
        ))}
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && posts[lightboxIndex] && (
          <Lightbox
            posts={posts}
            currentIndex={lightboxIndex}
            onClose={closeLightbox}
            onPrev={() =>
              setLightboxIndex((p) =>
                p !== null && p > 0 ? p - 1 : posts.length - 1
              )
            }
            onNext={() =>
              setLightboxIndex((p) =>
                p !== null && p < posts.length - 1 ? p + 1 : 0
              )
            }
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* ── Single masonry item ── */

function PortfolioItem({
  post,
  onClick,
}: {
  post: FeedResponse;
  onClick: () => void;
}) {
  const [loaded, setLoaded] = useState(false);

  return (
    <motion.div
      className="group relative mb-3 cursor-pointer overflow-hidden rounded-lg bg-muted break-inside-avoid"
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: { opacity: 1, y: 0 },
      }}
      whileHover={{ scale: 1.015 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
    >
      {!loaded && (
        <Skeleton className="absolute inset-0 rounded-lg" />
      )}

      <img
        src={post.imageUrl}
        alt={post.caption || 'Portfolio work'}
        className={`w-full object-cover transition-all duration-700 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } group-hover:scale-110 group-hover:brightness-[0.85]`}
        loading="lazy"
        onLoad={() => setLoaded(true)}
      />

      {/* Hover overlay — premium feel */}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/60 via-black/10 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        {post.caption && (
          <p className="font-body text-xs text-white/90 line-clamp-2 mb-2">
            {post.caption}
          </p>
        )}
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1 text-white/90 text-xs font-body">
            <Heart className="h-3.5 w-3.5 fill-white/90" />
            {post.likes}
          </span>
          <span className="flex items-center gap-1 text-white/90 text-xs font-body">
            <MessageCircle className="h-3.5 w-3.5 fill-white/90" />
            {post.comments}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Fullscreen lightbox ── */

function Lightbox({
  posts,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}: {
  posts: FeedResponse[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const post = posts[currentIndex];

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    },
    [onClose, onPrev, onNext]
  );

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="dialog"
      aria-modal
    >
      {/* Close */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-4 top-4 z-10 text-white/80 hover:text-white hover:bg-white/10 h-10 w-10"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <X className="h-5 w-5" />
      </Button>

      {/* Prev */}
      {posts.length > 1 && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10 text-white/80 hover:text-white hover:bg-white/10 h-10 w-10 sm:left-4"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
      )}

      {/* Image */}
      <motion.img
        key={post.postId}
        src={post.imageUrl}
        alt={post.caption || 'Portfolio work'}
        className="max-h-[85vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.25 }}
        onClick={(e) => e.stopPropagation()}
      />

      {/* Next */}
      {posts.length > 1 && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 text-white/80 hover:text-white hover:bg-white/10 h-10 w-10 sm:right-4"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
      )}

      {/* Caption + counter */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        {post.caption && (
          <p className="max-w-md text-center font-body text-sm text-white/80 line-clamp-2 px-4">
            {post.caption}
          </p>
        )}
        <span className="font-body text-xs text-white/50">
          {currentIndex + 1} / {posts.length}
        </span>
      </div>
    </motion.div>
  );
}

/* ── Empty state ── */

function EmptyState({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-4 py-24 text-muted-foreground"
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/30">
        {icon}
      </div>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="font-body text-sm max-w-xs text-center">{subtitle}</p>
    </motion.div>
  );
}
