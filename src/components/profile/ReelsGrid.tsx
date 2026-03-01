import { useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Play, Eye } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ReelResponse } from '@/types/reel.types';

/* ════════════════════════════════════════════════════════════════════════════
   Reels / Videos Grid — cinematic vertical thumbnails
   ════════════════════════════════════════════════════════════════════════ */

interface ReelsGridProps {
  reels: ReelResponse[] | undefined;
  isLoading: boolean;
  emptyMessage?: string;
}

export function ReelsGrid({
  reels,
  isLoading,
  emptyMessage = 'No Reels Yet',
}: ReelsGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="aspect-[9/16] w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!reels || reels.length === 0) {
    return (
      <EmptyState
        icon={<Film className="h-12 w-12" />}
        title={emptyMessage}
        subtitle="Cinematic reels & videos will appear here."
      />
    );
  }

  return (
    <motion.div
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.04 } } }}
    >
      {reels.map((reel) => (
        <ReelItem key={reel.id} reel={reel} />
      ))}
    </motion.div>
  );
}

/* ── Single reel card ── */

function ReelItem({ reel }: { reel: ReelResponse }) {
  const [loaded, setLoaded] = useState(false);
  const isVideo = reel.mediaUrl?.match(/\.(mp4|webm|mov)$/i);

  return (
    <motion.div
      className="group relative aspect-[9/16] overflow-hidden rounded-lg bg-muted cursor-pointer"
      variants={{
        hidden: { opacity: 0, scale: 0.95 },
        visible: { opacity: 1, scale: 1 },
      }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.25 }}
    >
      {!loaded && <Skeleton className="absolute inset-0 rounded-lg" />}

      {isVideo ? (
        <video
          src={reel.mediaUrl}
          className={`h-full w-full object-cover transition-all duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } group-hover:brightness-[0.8]`}
          muted
          preload="metadata"
          onLoadedData={() => setLoaded(true)}
        />
      ) : (
        <img
          src={reel.mediaUrl}
          alt={reel.caption || 'Reel'}
          className={`h-full w-full object-cover transition-all duration-500 ${
            loaded ? 'opacity-100' : 'opacity-0'
          } group-hover:brightness-[0.8]`}
          loading="lazy"
          onLoad={() => setLoaded(true)}
        />
      )}

      {/* Play badge — bottom-left */}
      <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 text-white drop-shadow-lg">
        <Play className="h-3.5 w-3.5 fill-white" />
        <span className="font-body text-[11px] font-semibold">
          {formatViews(reel.viewCount)}
        </span>
      </div>

      {/* Hover overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <Play className="h-10 w-10 text-white/90 fill-white/90 drop-shadow-xl" />
        {reel.caption && (
          <p className="px-3 text-center font-body text-xs text-white/80 line-clamp-2">
            {reel.caption}
          </p>
        )}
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

/* ── Helpers ── */

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toString();
}
