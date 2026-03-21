import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart, MessageCircle, Bookmark, Send, MapPin, MoreHorizontal,
  Calendar, UserPlus, TrendingUp, Film, Sparkles, Loader2, XCircle,
  ImageOff, Trash2, Flag, EyeOff, Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import { CreatePostModal } from "@/components/CreatePostModal";
import feedService from "@/services/feed.service";
import { notificationService } from "@/services/notification.service";
import { NotificationType } from "@/types/notification.types";
import { useMyProfile } from "@/hooks/useProfile";
import { FeedResponse, CommentResponse } from "@/types/feed.types";

interface FeedPostCardProps {
  post: FeedResponse;
  onLikeToggle: (postId: number, currentlyLiked: boolean) => Promise<void>;
  onHidePost: (postId: number) => void;
  isAuthenticated: boolean;
  currentUserId?: number;
  myProfileId?: string;
  myName?: string;
  myAvatar?: string;
  myEmail?: string;
}

const FeedPostCard = React.forwardRef<HTMLDivElement, FeedPostCardProps>(
  ({ post, onLikeToggle, onHidePost, isAuthenticated, currentUserId, myProfileId, myName, myAvatar, myEmail }, ref) => {
  const [liked, setLiked] = useState(post.isLiked || false);
  const [saved, setSaved] = useState(post.isBookmarked || false);
  const [likes, setLikes] = useState(post.likes);
  const [imgError, setImgError] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentCount, setCommentCount] = useState(post.comments);
  const [submittingComment, setSubmittingComment] = useState(false);
  const likeInFlight = useRef(false);
  const shareInFlight = useRef(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const photographerName = post.user.name || 'Unknown Photographer';

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please sign in to like posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    // Prevent race condition from rapid double-click
    if (likeInFlight.current) return;
    likeInFlight.current = true;
    
    const prevLiked = liked;
    const prevLikes = likes;
    const newLikedState = !liked;
    setLiked(newLikedState);
    setLikes(newLikedState ? prevLikes + 1 : Math.max(0, prevLikes - 1));
    
    try {
      await onLikeToggle(post.postId, prevLiked);
      // Fire-and-forget notification on like (only when liking, not unliking)
      if (newLikedState && post.user.email) {
        notificationService.createNotification({
          recipientEmail: post.user.email,
          actorId: myProfileId,
          actorEmail: myEmail,
          actorName: myName,
          actorAvatar: myAvatar,
          type: NotificationType.LIKE,
        });
      }
    } catch {
      // Rollback on failure
      setLiked(prevLiked);
      setLikes(prevLikes);
    } finally {
      setTimeout(() => { likeInFlight.current = false; }, 500);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated || !currentUserId) {
      toast({ title: 'Please sign in to bookmark posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    const prevSaved = saved;
    const newSaved = !saved;
    setSaved(newSaved);
    try {
      if (newSaved) {
        await feedService.bookmarkPost(post.postId);
      } else {
        await feedService.unbookmarkPost(post.postId);
      }
      toast({ title: newSaved ? 'Post bookmarked' : 'Bookmark removed' });
    } catch (err: any) {
      // Rollback on failure (ignore 409 conflict)
      if (err?.response?.status !== 409) {
        setSaved(prevSaved);
        toast({ title: 'Failed to update bookmark', variant: 'destructive' });
      }
    }
  };

  const handleShare = async () => {
    if (!isAuthenticated || !currentUserId) {
      toast({ title: 'Please sign in to share posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    if (shareInFlight.current) return;
    shareInFlight.current = true;
    try {
      const numericPostId = typeof post.postId === 'number' ? post.postId : parseInt(String(post.postId));
      await feedService.sharePost(numericPostId);
      toast({ title: 'Post shared!' });
      // Fire-and-forget notification on share
      if (post.user.email) {
        notificationService.createNotification({
          recipientEmail: post.user.email,
          actorId: myProfileId,
          actorEmail: myEmail,
          actorName: myName,
          actorAvatar: myAvatar,
          type: NotificationType.SHARE,
        });
      }
    } catch {
      toast({ title: 'Failed to share post', variant: 'destructive' });
    } finally {
      setTimeout(() => { shareInFlight.current = false; }, 1000);
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={post.user.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(photographerName)}&background=random`}
              alt={photographerName}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/30"
            />
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-green-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-body text-sm font-semibold text-foreground">{photographerName}</span>
              <Badge variant="secondary" className="font-body text-[10px] px-1.5 py-0">Photography</Badge>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span className="font-body text-xs">{formatTimeAgo(post.createdAt)}</span>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="text-muted-foreground hover:text-foreground">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            {currentUserId && post.user.id === currentUserId ? (
              <DropdownMenuItem
                className="text-destructive focus:text-destructive cursor-pointer"
                onClick={async () => {
                  try {
                    await feedService.deletePost(post.postId);
                    onHidePost(post.postId);
                    toast({ title: 'Post deleted' });
                  } catch {
                    toast({ title: 'Failed to delete post', variant: 'destructive' });
                  }
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            ) : (
              <>
                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => {
                    onHidePost(post.postId);
                    toast({ title: 'Post hidden from your feed' });
                  }}
                >
                  <EyeOff className="mr-2 h-4 w-4" />
                  Hide post
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive cursor-pointer"
                  onClick={async () => {
                    if (!isAuthenticated) {
                      toast({ title: 'Please sign in to report posts', variant: 'destructive' });
                      return;
                    }
                    try {
                      await feedService.reportPost(post.postId, 'inappropriate');
                      onHidePost(post.postId);
                      toast({ title: 'Post reported and hidden' });
                    } catch {
                      toast({ title: 'Already reported or failed', variant: 'destructive' });
                    }
                  }}
                >
                  <Flag className="mr-2 h-4 w-4" />
                  Report
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {imgError ? (
          <div className="h-full w-full flex items-center justify-center bg-muted">
            <ImageOff className="h-12 w-12 text-muted-foreground/40" />
          </div>
        ) : (
          <img
            src={post.imageUrl}
            alt={post.caption || 'Photo post'}
            className="h-full w-full object-cover"
            loading="lazy"
            onDoubleClick={handleLike}
            onError={() => setImgError(true)}
          />
        )}
        {/* Quick Book overlay */}
        {post.price && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-body text-xs text-muted-foreground">Starting from</p>
                <p className="font-display text-lg font-bold text-foreground">₹{post.price.toLocaleString()}</p>
              </div>
              <Link to={`/book/${post.user.id}`}>
                <Button size="sm" className="bg-gradient-warm font-body text-xs font-medium text-primary-foreground hover:opacity-90">
                  <Calendar className="mr-1.5 h-3 w-3" /> Quick Book
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className="flex items-center gap-1.5 transition-colors">
              <Heart className={`h-5 w-5 transition-all ${liked ? "fill-red-500 text-red-500 scale-110" : "text-muted-foreground hover:text-foreground"}`} />
              <span className="font-body text-sm text-muted-foreground">{likes}</span>
            </button>
            <button
              onClick={async () => {
                if (!showComments) {
                  setShowComments(true);
                  setCommentsLoading(true);
                  try {
                    const data = await feedService.getComments(post.postId);
                    setComments(data);
                  } catch { setComments([]); }
                  finally { setCommentsLoading(false); }
                } else {
                  setShowComments(false);
                }
              }}
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageCircle className="h-5 w-5" />
              <span className="font-body text-sm">{commentCount}</span>
            </button>
            <button onClick={handleShare} className="text-muted-foreground hover:text-foreground transition-colors">
              <Send className="h-5 w-5" />
            </button>
          </div>
          <button onClick={handleSave} className="transition-colors">
            <Bookmark className={`h-5 w-5 ${saved ? "fill-primary text-primary" : "text-muted-foreground hover:text-foreground"}`} />
          </button>
        </div>

        {/* Caption */}
        <p className="mt-3 font-body text-sm text-foreground leading-relaxed">
          <span className="font-semibold">{photographerName}</span>{" "}
          {post.caption}
        </p>

        {/* View comments */}
        {commentCount > 0 && !showComments && (
          <button 
            className="mt-2 font-body text-xs text-muted-foreground hover:text-foreground"
            onClick={async () => {
              setShowComments(true);
              setCommentsLoading(true);
              try {
                const data = await feedService.getComments(post.postId);
                setComments(data);
              } catch { setComments([]); }
              finally { setCommentsLoading(false); }
            }}
          >
            View all {commentCount} comments
          </button>
        )}

        {/* Expanded comments */}
        {showComments && (
          <div className="mt-3 space-y-2 border-t border-border pt-3">
            {commentsLoading ? (
              <div className="flex justify-center py-2"><Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /></div>
            ) : comments.length === 0 ? (
              <p className="font-body text-xs text-muted-foreground">No comments yet. Be the first!</p>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-2 group">
                    <div className="h-6 w-6 shrink-0 rounded-full bg-gradient-warm flex items-center justify-center text-[9px] text-white font-semibold">
                      {(c.user?.name || 'U').charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-body text-xs">
                        <span className="font-semibold text-foreground">{c.user?.name || 'User'}</span>{' '}
                        <span className="text-muted-foreground">{c.text}</span>
                      </p>
                    </div>
                    {currentUserId && (c.userId === currentUserId || c.user?.id === currentUserId) && (
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 shrink-0"
                        title="Delete comment"
                        onClick={async () => {
                          try {
                            await feedService.deleteComment(post.postId, c.id);
                            setComments(prev => prev.filter(comment => comment.id !== c.id));
                            setCommentCount(prev => Math.max(0, prev - 1));
                          } catch {
                            toast({ title: 'Failed to delete comment', variant: 'destructive' });
                          }
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            <button 
              className="font-body text-xs text-muted-foreground hover:text-foreground"
              onClick={() => setShowComments(false)}
            >
              Hide comments
            </button>
          </div>
        )}

        {/* Comment input */}
        {isAuthenticated && (
          <form
            className="mt-3 flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!commentText.trim() || submittingComment || !currentUserId) return;
              setSubmittingComment(true);
              try {
                const newComment = await feedService.addComment(post.postId, {
                  text: commentText.trim(),
                });
                setComments(prev => [...prev, newComment]);
                setCommentCount(prev => prev + 1);
                setCommentText("");
                if (!showComments) setShowComments(true);
                // Fire-and-forget notification on comment
                if (post.user.email) {
                  notificationService.createNotification({
                    recipientEmail: post.user.email,
                    actorId: myProfileId,
                    actorEmail: myEmail,
                    actorName: myName,
                    actorAvatar: myAvatar,
                    type: NotificationType.COMMENT,
                    message: `${myName || 'Someone'} commented: "${commentText.trim().slice(0, 80)}"`,
                  });
                }
              } catch {
                toast({ title: 'Error', description: 'Failed to post comment', variant: 'destructive' });
              } finally {
                setSubmittingComment(false);
              }
            }}
          >
            <Input
              value={commentText}
              onChange={(e) => setCommentText(e.target.value.slice(0, 500))}
              placeholder="Add a comment…"
              className="h-8 text-xs bg-background border-border"
              maxLength={500}
            />
            <Button
              type="submit"
              size="sm"
              variant="ghost"
              disabled={!commentText.trim() || submittingComment}
              className="h-8 px-2 text-primary"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        )}
      </div>
    </motion.div>
  );
  }
);
FeedPostCard.displayName = 'FeedPostCard';

const FEED_PAGE_SIZE = 20;

const Feed = () => {
  const [error, setError] = useState<string | null>(null);
  const [hiddenPostIds, setHiddenPostIds] = useState<Set<number>>(new Set());
  const sentinelRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const { data: myProfile } = useMyProfile();

  // ─── True server-side paginated infinite scroll ────────────────────
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
  } = useInfiniteQuery({
    queryKey: ['feed-paginated', user?.userId],
    queryFn: async ({ pageParam = 0 }) => {
      const result = await feedService.getFeedPage(pageParam, FEED_PAGE_SIZE);
      return result;
    },
    getNextPageParam: (lastPage) => lastPage.last ? undefined : lastPage.page + 1,
    initialPageParam: 0,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  // Flatten all pages into a single post list (deduplicated by postId)
  const posts = React.useMemo(() => {
    if (!data?.pages) return [];
    const seen = new Set<number>();
    const result: FeedResponse[] = [];
    for (const page of data.pages) {
      for (const post of page.content) {
        if (!seen.has(post.postId) && !hiddenPostIds.has(post.postId)) {
          seen.add(post.postId);
          result.push(post);
        }
      }
    }
    return result;
  }, [data, hiddenPostIds]);

  const loading = isLoading;

  // Handle query error
  useEffect(() => {
    if (isError) {
      setError("Failed to load feed");
      toast({
        title: "Error",
        description: "Failed to load feed. Please try again.",
        variant: "destructive"
      });
    } else {
      setError(null);
    }
  }, [isError]);

  // Infinite scroll observer — triggers server-side next page fetch
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleRefresh = () => {
    refetch();
  };

  const handleLikeToggle = async (postId: string | number, currentlyLiked: boolean) => {
    if (!user) return;
    try {
      const numericPostId = typeof postId === 'number' ? postId : parseInt(String(postId));
      if (!currentlyLiked) {
        await feedService.likePost(numericPostId);
      } else {
        await feedService.unlikePost(numericPostId);
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: "Failed to update like. Please try again.",
        variant: "destructive"
      });
      throw err; // Re-throw so FeedPostCard can rollback
    }
  };

  const handleHidePost = useCallback((postId: number) => {
    setHiddenPostIds(prev => new Set(prev).add(postId));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Feed" description="Explore posts from photographers across India." />
      <Navbar />

      <section className="pt-20 pb-16">
        <div className="container max-w-2xl">
          {/* Stories / Highlights bar */}
          <div className="flex items-center gap-4 overflow-x-auto py-4 scrollbar-hide">
            <Link to="/reels" className="flex flex-col items-center gap-1.5 min-w-[70px]">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-warm">
                <Film className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-body text-xs text-foreground">Reels</span>
            </Link>
          </div>

          {/* Trending tag */}
          <div className="my-4 flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/10 p-3">
            <TrendingUp className="h-4 w-4 text-primary" />
            <p className="font-body text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Trending:</span> Spring wedding bookings are up 40% this week
            </p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="py-16 text-center">
              <XCircle className="mx-auto h-10 w-10 text-red-500" />
              <p className="mt-3 font-body text-muted-foreground">{error}</p>
              <Button 
                onClick={handleRefresh} 
                className="mt-4 bg-gradient-warm font-body text-sm text-primary-foreground"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Feed posts */}
          {!loading && !error && (
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {posts.map((post) => (
                  <FeedPostCard key={post.postId} post={post} onLikeToggle={handleLikeToggle} onHidePost={handleHidePost} isAuthenticated={isAuthenticated} currentUserId={user?.userId} myProfileId={myProfile?.id} myName={myProfile ? `${myProfile.firstName} ${myProfile.lastName}`.trim() : undefined} myAvatar={myProfile?.avatarUrl} myEmail={user?.email} />
                ))}
              </AnimatePresence>

              {/* Infinite scroll sentinel */}
              <div ref={sentinelRef} className="h-1" />

              {/* Loading more indicator */}
              {isFetchingNextPage && (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              )}

              {/* End of feed indicator */}
              {!hasNextPage && posts.length > 0 && (
                <div className="py-8 text-center">
                  <p className="font-body text-sm text-muted-foreground">You've seen all {posts.length} posts</p>
                </div>
              )}
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="py-20 text-center">
              <Camera className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="font-body font-medium text-foreground">No posts yet</p>
              <p className="font-body text-xs text-muted-foreground mt-1">Follow photographers to see their latest work here.</p>
            </div>
          )}
        </div>
      </section>

      {/* Floating create-post button — only visible to photographers */}
      <CreatePostModal onPostCreated={handleRefresh} />
    </div>
  );
};

export default Feed;
