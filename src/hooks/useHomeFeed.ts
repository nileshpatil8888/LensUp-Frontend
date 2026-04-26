import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import feedService from '@/services/feed.service';
import reelService from '@/services/reel.service';
import { useAuth } from '@/contexts/AuthContext';
import type { FeedResponse, PaginatedFeedResponse } from '@/types/feed.types';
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
  category?: string;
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
  /** Price for photography services (posts only) */
  price?: number;
  /** Original raw objects for downstream interactions */
  _raw: FeedResponse | ReelResponse;
}

/* ── Normalisers ── */

/** Ensure Unsplash URLs include a reasonable size param; replace dead placeholder domains */
function sizedUrl(url: string): string {
  if (!url) return url;
  // Replace dead via.placeholder.com with working placehold.co
  if (url.includes('via.placeholder.com')) {
    const match = url.match(/(\d+)x(\d+)/);
    if (match) return `https://placehold.co/${match[1]}x${match[2]}/1a1a2e/ffffff?text=Photo`;
    return 'https://placehold.co/800x600/1a1a2e/ffffff?text=Photo';
  }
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
    category: p.category,
    authorId: String(p.user.id),
    authorName: p.user.name || `Photographer ${p.user.id}`,
    authorAvatar: p.user.profileImage,
    likes: p.likes,
    comments: p.comments,
    createdAt: p.createdAt,
    isLiked: p.isLiked,
    isSaved: p.isBookmarked,
    price: p.price ?? undefined,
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
    createdAt: r.createdAt || '',
    isLiked: r.isLiked ?? false,
    isSaved: r.isSaved ?? false,
    _raw: r,
  };
}

/* ── Stable deterministic shuffle (seeded by item id) ── */

function stableSort(items: FeedItem[]): FeedItem[] {
  return [...items].sort((a, b) => {
    let ha = 0, hb = 0;
    for (let i = 0; i < a.id.length; i++) ha = ((ha << 5) - ha + a.id.charCodeAt(i)) | 0;
    for (let i = 0; i < b.id.length; i++) hb = ((hb << 5) - hb + b.id.charCodeAt(i)) | 0;
    return ha - hb;
  });
}

/* ── Constants ── */

const POSTS_PER_PAGE = 30;  // server-side page size for posts
const REELS_PER_PAGE = 10;  // how many reels to mix into each page
const PAGE_SIZE = POSTS_PER_PAGE + REELS_PER_PAGE; // combined items per virtual page

/* ── Hook ── */

export function useHomeFeed(category?: string, search?: string) {
  const { user } = useAuth();

  // Pre-fetch first page of reels (paginated, no full table dump)
  const { data: allReels } = useQuery({
    queryKey: ['reels-all'],
    queryFn: () => reelService.getReelsFeed(0, 20).catch(() => [] as ReelResponse[]),
    staleTime: 3 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const normalisedReels = (allReels || []).map(normaliseReel);

  return useInfiniteQuery({
    queryKey: ['home-discovery-feed', user?.userId, category, search],
    queryFn: async ({ pageParam = 0 }) => {
      // Fetch a page of posts from the server (true pagination)
      const postPage: PaginatedFeedResponse = await feedService
        .getFeedPage(pageParam, POSTS_PER_PAGE, category, search)
        .catch(() => ({
          content: [],
          page: pageParam,
          size: POSTS_PER_PAGE,
          totalElements: 0,
          totalPages: 0,
          last: true,
          first: pageParam === 0,
        }));

      // Normalise posts
      const normalisedPosts = postPage.content.map(normalisePost);

      // Pick a slice of reels to interleave into this page (skip when filtering by category or searching)
      const reelStart = pageParam * REELS_PER_PAGE;
      const reelSlice = (category || search) ? [] : normalisedReels.slice(reelStart, reelStart + REELS_PER_PAGE);

      // Combine and sort for natural mixing
      const combined = stableSort([...normalisedPosts, ...reelSlice]);

      // Deduplicate by id (safety net)
      const seen = new Set<string>();
      const items: FeedItem[] = [];
      for (const item of combined) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          items.push(item);
        }
      }

      const hasMorePosts = !postPage.last;
      const hasMoreReels = reelStart + REELS_PER_PAGE < normalisedReels.length;

      return {
        items,
        nextPage: (hasMorePosts || hasMoreReels) ? pageParam + 1 : undefined,
        totalItems: postPage.totalElements + normalisedReels.length,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 0,
    staleTime: 2 * 60 * 1000,
    refetchOnWindowFocus: false,
    enabled: true, // load posts in parallel with reels
  });
}
