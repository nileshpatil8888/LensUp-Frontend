import { useState, useRef, useCallback, useEffect, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Heart,
  Bookmark,
  MessageCircle,
  Eye,
  Play,
  X,
  ChevronLeft,
  ChevronRight,
  User,
  ExternalLink,
  IndianRupee,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import feedService from '@/services/feed.service';
import reelService from '@/services/reel.service';
import type { FeedItem } from '@/hooks/useHomeFeed';
import type { FeedResponse } from '@/types/feed.types';
import type { ReelResponse } from '@/types/reel.types';

/* ────────────────────────────────────────────────────────────────────────── */
/*  Feed Card — single masonry item with hover overlay                       */
/* ────────────────────────────────────────────────────────────────────────── */

interface FeedCardProps {
  item: FeedItem;
  onOpenLightbox: (item: FeedItem) => void;
}

/* Deterministic pseudo-random aspect ratio based on item id so layout is stable */
const ASPECT_RATIOS = ['aspect-[3/4]', 'aspect-[4/5]', 'aspect-[1/1]', 'aspect-[4/3]', 'aspect-[3/4]', 'aspect-[5/6]'];
function pickAspect(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = ((hash << 5) - hash + id.charCodeAt(i)) | 0;
  return ASPECT_RATIOS[Math.abs(hash) % ASPECT_RATIOS.length];
}

export const FeedCard = memo(function FeedCard({ item, onOpenLightbox }: FeedCardProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [loaded, setLoaded] = useState(false);
  const [liked, setLiked] = useState(item.isLiked ?? false);
  const [saved, setSaved] = useState(item.isSaved ?? false);
  const [likes, setLikes] = useState(item.likes);
  const likeInFlight = useRef(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const aspect = pickAspect(item.id);

  const initials = (item.authorName || 'P')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'P';

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/profile/${item.authorId}`);
  };

  const toggleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to like posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    if (likeInFlight.current) return;
    likeInFlight.current = true;

    const prevLiked = liked;
    const prevLikes = likes;
    const newLiked = !liked;
    setLiked(newLiked);
    setLikes(newLiked ? prevLikes + 1 : Math.max(0, prevLikes - 1));

    try {
      if (item.type === 'post') {
        const postId = (item._raw as FeedResponse).postId;
        if (newLiked) await feedService.likePost(postId);
        else await feedService.unlikePost(postId);
      } else {
        const reelId = (item._raw as ReelResponse).id;
        if (newLiked) await reelService.likeReel(reelId);
        else await reelService.unlikeReel(reelId);
      }
    } catch {
      setLiked(prevLiked);
      setLikes(prevLikes);
    } finally {
      setTimeout(() => { likeInFlight.current = false; }, 500);
    }
  };

  const toggleSave = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to save posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }

    const prevSaved = saved;
    const newSaved = !saved;
    setSaved(newSaved);

    try {
      if (item.type === 'post') {
        const postId = (item._raw as FeedResponse).postId;
        if (newSaved) await feedService.bookmarkPost(postId);
        else await feedService.unbookmarkPost(postId);
      } else {
        const reelId = (item._raw as ReelResponse).id;
        if (newSaved) await reelService.saveReel(reelId);
        else await reelService.unsaveReel(reelId);
      }
      toast({ title: newSaved ? 'Saved!' : 'Removed from saved' });
    } catch (err: any) {
      if (err?.response?.status !== 409) {
        setSaved(prevSaved);
        toast({ title: 'Failed to update', variant: 'destructive' });
      }
    }
  };

  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return n.toString();
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mb-4 break-inside-avoid"
    >
      <div
        className="group relative cursor-pointer overflow-hidden rounded-xl bg-card border border-border/40 transition-shadow duration-300 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30"
        onClick={() => onOpenLightbox(item)}
      >
        {/* ── Media ── */}
        <div className={cn('relative overflow-hidden', aspect)}>
          {/* Placeholder shimmer */}
          {!loaded && (
            <div className="absolute inset-0 animate-pulse bg-muted" />
          )}

          <img
            ref={imgRef}
            src={item.mediaUrl}
            alt={item.caption || 'Photography'}
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setLoaded(true)}
            className={cn(
              'absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out',
              'group-hover:scale-[1.03] group-hover:brightness-[1.05]',
              loaded ? 'opacity-100' : 'opacity-0'
            )}
          />

          {/* Reel badge */}
          {item.type === 'reel' && (
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur-sm">
              <Play className="h-3 w-3 fill-white text-white" />
              <span className="font-body text-[10px] font-semibold text-white">REEL</span>
            </div>
          )}

          {/* Price badge */}
          {item.price != null && item.price > 0 && (
            <div className="absolute top-3 left-3 flex items-center gap-0.5 rounded-full bg-black/60 px-2.5 py-1 backdrop-blur-sm">
              <IndianRupee className="h-3 w-3 text-white" />
              <span className="font-body text-[10px] font-semibold text-white">
                {item.price >= 1000 ? `${(item.price / 1000).toFixed(item.price % 1000 === 0 ? 0 : 1)}K` : item.price}
              </span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            {/* Quick stats */}
            <div className="flex items-center gap-4 p-4">
              <button
                onClick={toggleLike}
                className="flex items-center gap-1 text-white/90 hover:text-white transition-colors"
              >
                <Heart
                  className={cn(
                    'h-5 w-5 transition-all',
                    liked && 'fill-red-500 text-red-500'
                  )}
                />
                <span className="font-body text-xs font-medium">{formatCount(likes)}</span>
              </button>

              <div className="flex items-center gap-1 text-white/90">
                <MessageCircle className="h-4.5 w-4.5" />
                <span className="font-body text-xs font-medium">{formatCount(item.comments)}</span>
              </div>

              {item.views != null && item.views > 0 && (
                <div className="flex items-center gap-1 text-white/90">
                  <Eye className="h-4.5 w-4.5" />
                  <span className="font-body text-xs font-medium">{formatCount(item.views)}</span>
                </div>
              )}

              <button
                onClick={toggleSave}
                className="ml-auto text-white/90 hover:text-white transition-colors"
              >
                <Bookmark
                  className={cn(
                    'h-5 w-5 transition-all',
                    saved && 'fill-white'
                  )}
                />
              </button>
            </div>
          </div>
        </div>

        {/* ── Author strip ── */}
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <button onClick={handleProfileClick} className="shrink-0">
            <Avatar className="h-7 w-7 ring-1 ring-border">
              <AvatarImage
                src={item.authorAvatar}
                alt={item.authorName}
                className="object-cover"
              />
              <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
          <button
            onClick={handleProfileClick}
            className="min-w-0 flex-1 text-left"
          >
            <p className="truncate font-body text-xs font-semibold text-foreground hover:underline">
              {item.authorName}
            </p>
          </button>
        </div>
      </div>
    </motion.div>
  );
});

/* ────────────────────────────────────────────────────────────────────────── */
/*  Fullscreen Lightbox                                                      */
/* ────────────────────────────────────────────────────────────────────────── */

interface LightboxProps {
  item: FeedItem | null;
  items: FeedItem[];
  onClose: () => void;
  onNavigate: (item: FeedItem) => void;
}

export function Lightbox({ item, items, onClose, onNavigate }: LightboxProps) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(0);
  const likeInFlight = useRef(false);

  const currentIndex = item ? items.findIndex((i) => i.id === item.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < items.length - 1;

  // Reset state when item changes
  useEffect(() => {
    if (item) {
      setLiked(item.isLiked ?? false);
      setSaved(item.isSaved ?? false);
      setLikes(item.likes);
    }
  }, [item]);

  const handleLightboxLike = async () => {
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to like posts', variant: 'destructive' });
      onClose();
      navigate('/signin');
      return;
    }
    if (!item || likeInFlight.current) return;
    likeInFlight.current = true;

    const prevLiked = liked;
    const prevLikes = likes;
    const newLiked = !liked;
    setLiked(newLiked);
    setLikes(newLiked ? prevLikes + 1 : Math.max(0, prevLikes - 1));

    try {
      if (item.type === 'post') {
        const postId = (item._raw as FeedResponse).postId;
        if (newLiked) await feedService.likePost(postId);
        else await feedService.unlikePost(postId);
      } else {
        const reelId = (item._raw as ReelResponse).id;
        if (newLiked) await reelService.likeReel(reelId);
        else await reelService.unlikeReel(reelId);
      }
    } catch {
      setLiked(prevLiked);
      setLikes(prevLikes);
    } finally {
      setTimeout(() => { likeInFlight.current = false; }, 500);
    }
  };

  const handleLightboxSave = async () => {
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to save posts', variant: 'destructive' });
      onClose();
      navigate('/signin');
      return;
    }
    if (!item) return;

    const prevSaved = saved;
    const newSaved = !saved;
    setSaved(newSaved);

    try {
      if (item.type === 'post') {
        const postId = (item._raw as FeedResponse).postId;
        if (newSaved) await feedService.bookmarkPost(postId);
        else await feedService.unbookmarkPost(postId);
      } else {
        const reelId = (item._raw as ReelResponse).id;
        if (newSaved) await reelService.saveReel(reelId);
        else await reelService.unsaveReel(reelId);
      }
      toast({ title: newSaved ? 'Saved!' : 'Removed from saved' });
    } catch (err: any) {
      if (err?.response?.status !== 409) {
        setSaved(prevSaved);
        toast({ title: 'Failed to update', variant: 'destructive' });
      }
    }
  };

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onNavigate(items[currentIndex - 1]);
      if (e.key === 'ArrowRight' && hasNext) onNavigate(items[currentIndex + 1]);
    },
    [onClose, onNavigate, items, currentIndex, hasPrev, hasNext]
  );

  useEffect(() => {
    if (!item) return;                       // Only lock scroll when lightbox is open
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [item, handleKeyDown]);

  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
    return n.toString();
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md"
          onClick={onClose}
        >
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 rounded-full bg-white/10 p-2 text-white/80 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 font-body text-xs text-white/60">
            {currentIndex + 1} / {items.length}
          </div>

          {/* Prev */}
          {hasPrev && (
            <button
              onClick={(e) => { e.stopPropagation(); onNavigate(items[currentIndex - 1]); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-2 text-white/70 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Next */}
          {hasNext && (
            <button
              onClick={(e) => { e.stopPropagation(); onNavigate(items[currentIndex + 1]); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 rounded-full bg-white/10 p-2 text-white/70 backdrop-blur-sm transition-colors hover:bg-white/20 hover:text-white"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          {/* Image + sidebar on larger screens */}
          <motion.div
            key={item.id}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="relative flex max-h-[92vh] max-w-[92vw] gap-0 overflow-hidden rounded-xl bg-card shadow-2xl lg:max-w-6xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Media */}
            <div className="relative flex flex-1 items-center justify-center bg-black">
              <img
                src={item.mediaUrl}
                alt={item.caption || 'Photography'}
                className="max-h-[92vh] max-w-full object-contain"
              />
              {item.type === 'reel' && (
                <div className="absolute top-4 left-4 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
                  <Play className="h-3.5 w-3.5 fill-white text-white" />
                  <span className="font-body text-xs font-semibold text-white">REEL</span>
                </div>
              )}
            </div>

            {/* Sidebar — hidden on small screens */}
            <div className="hidden w-80 flex-col border-l border-border bg-card lg:flex">
              {/* Author */}
              <div className="flex items-center gap-3 border-b border-border p-4">
                <Avatar className="h-10 w-10 ring-2 ring-border">
                  <AvatarImage src={item.authorAvatar} alt={item.authorName || 'Photographer'} className="object-cover" />
                  <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                    {(item.authorName || 'P').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-body text-sm font-semibold text-foreground">
                    {item.authorName}
                  </p>
                  <button
                    onClick={() => { onClose(); navigate(`/profile/${item.authorId}`); }}
                    className="inline-flex items-center gap-1 font-body text-xs text-primary hover:underline"
                  >
                    <ExternalLink className="h-3 w-3" />
                    View Profile
                  </button>
                </div>
              </div>

              {/* Caption */}
              <div className="flex-1 overflow-y-auto p-4">
                {item.caption && (
                  <p className="font-body text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                    {item.caption}
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="border-t border-border p-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleLightboxLike}
                    className="flex items-center gap-1.5 text-foreground/70 hover:text-foreground transition-colors"
                  >
                    <Heart
                      className={cn(
                        'h-5 w-5 transition-all',
                        liked && 'fill-red-500 text-red-500'
                      )}
                    />
                    <span className="font-body text-sm">{formatCount(likes)}</span>
                  </button>

                  <div className="flex items-center gap-1.5 text-foreground/70">
                    <MessageCircle className="h-5 w-5" />
                    <span className="font-body text-sm">{formatCount(item.comments)}</span>
                  </div>

                  {item.views != null && item.views > 0 && (
                    <div className="flex items-center gap-1.5 text-foreground/70">
                      <Eye className="h-5 w-5" />
                      <span className="font-body text-sm">{formatCount(item.views)}</span>
                    </div>
                  )}

                  <button
                    onClick={handleLightboxSave}
                    className="ml-auto text-foreground/70 hover:text-foreground transition-colors"
                  >
                    <Bookmark className={cn('h-5 w-5 transition-all', saved && 'fill-foreground')} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
