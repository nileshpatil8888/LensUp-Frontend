import { useInfiniteQuery } from '@tanstack/react-query';
import feedService from '@/services/feed.service';
import reelService from '@/services/reel.service';
import type { FeedResponse } from '@/types/feed.types';
import type { ReelResponse } from '@/types/reel.types';

/* ────────────────────────────────────────────────────────────────────────── */
/*  Unified feed item — normalises posts & reels into one browsable stream  */
/* ────────────────────────────────────────────────────────────────────────── */

export type FeedItemType = 'post' | 'reel';

export interface FeedItem {
  /** Unique key across both content types */
  id: string;
  type: FeedItemType;
  mediaUrl: string;
  caption?: string;
  /** Photographer / poster identity */
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  likes: number;
  comments: number;
  views?: number;
  createdAt: string;
  isLiked?: boolean;
  isSaved?: boolean;
  /** Original raw objects for downstream interactions */
  _raw: FeedResponse | ReelResponse;
}

/* ── Normalisers ── */

/** Ensure Unsplash URLs include a reasonable size param */
function sizedUrl(url: string): string {
  if (!url) return url;
  if (url.includes('unsplash.com') && !url.includes('w=')) {
    const sep = url.includes('?') ? '&' : '?';
    return `${url}${sep}w=800&q=80`;
  }
  return url;
}

function normalisePost(p: FeedResponse): FeedItem {
  return {
    id: `post-${p.postId}`,
    type: 'post',
    mediaUrl: sizedUrl(p.imageUrl),
    caption: p.caption,
    authorId: String(p.user.id),
    authorName: p.user.name || `Photographer ${p.user.id}`,
    authorAvatar: p.user.profileImage,
    likes: p.likes,
    comments: p.comments,
    createdAt: p.createdAt,
    isLiked: p.isLiked,
    isSaved: p.isBookmarked,
    _raw: p,
  };
}

function normaliseReel(r: ReelResponse): FeedItem {
  return {
    id: `reel-${r.id}`,
    type: 'reel',
    mediaUrl: sizedUrl(r.mediaUrl),
    caption: r.caption,
    authorId: r.photographerId,
    authorName: r.photographerName || 'Photographer',
    authorAvatar: r.photographerProfilePic,
    likes: r.likeCount,
    comments: r.commentCount,
    views: r.viewCount,
    createdAt: '',
    isLiked: false,
    isSaved: false,
    _raw: r,
  };
}

/* ── Shuffle (Fisher-Yates) ── */

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ── Constants ── */

const PAGE_SIZE = 40;

/* ── Hook ── */

// Module-level cache so shuffle stays stable across paginated calls
let _cachedItems: FeedItem[] | null = null;
let _cacheTimestamp = 0;
const CACHE_TTL = 2 * 60 * 1000; // 2 min

async function fetchAllItems(): Promise<FeedItem[]> {
  const now = Date.now();
  if (_cachedItems && now - _cacheTimestamp < CACHE_TTL) return _cachedItems;

  const [posts, reels] = await Promise.all([
    feedService.getFeed().catch(() => [] as FeedResponse[]),
    reelService.getReelsFeed().catch(() => [] as ReelResponse[]),
  ]);

  const normalisedPosts = posts.map(normalisePost);
  const normalisedReels = reels.map(normaliseReel);

  _cachedItems = shuffle([...normalisedPosts, ...normalisedReels]);
  _cacheTimestamp = now;
  return _cachedItems;
}

export function useHomeFeed() {
  return useInfiniteQuery({
    queryKey: ['home-discovery-feed'],
    queryFn: async ({ pageParam = 0 }) => {
      const all = await fetchAllItems();

      const start = pageParam * PAGE_SIZE;
      const page = all.slice(start, start + PAGE_SIZE);
      const hasMore = start + PAGE_SIZE < all.length;

      return {
        items: page,
        nextPage: hasMore ? pageParam + 1 : undefined,
        totalItems: all.length,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
  });
}
