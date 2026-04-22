import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart, MessageCircle, Send, Bookmark, UserPlus, Play, Music,
  ChevronUp, ChevronDown, Calendar, Eye, Loader2, XCircle, Trash2,
  ImageOff, Film,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import { CreateReelModal } from "@/components/CreateReelModal";
import reelService from "@/services/reel.service";
import { notificationService } from "@/services/notification.service";
import { NotificationType } from "@/types/notification.types";
import { useMyProfile } from "@/hooks/useProfile";
import { ReelWithState, Comment } from "@/types/reel.types";

interface ReelCardProps {
  reel: ReelWithState;
  isActive: boolean;
  onLike: (reelId: string, liked: boolean) => Promise<void>;
  onSave: (reelId: string, saved: boolean) => Promise<void>;
  isAuthenticated: boolean;
  myProfileId?: string;
  myName?: string;
  myAvatar?: string;
}

const ReelCard = ({ reel, isActive, onLike, onSave, isAuthenticated, myProfileId, myName, myAvatar }: ReelCardProps) => {
  const [liked, setLiked] = useState(reel.isLiked || false);
  const [saved, setSaved] = useState(reel.isSaved || false);
  const [likes, setLikes] = useState(reel.likeCount);
  const [commentCount, setCommentCount] = useState(reel.commentCount);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [imgLoading, setImgLoading] = useState(true);
  const isVideo = /\.(mp4|mov|webm|ogg)$/i.test(reel.mediaUrl || '');
  const likeInFlight = useRef(false);
  const saveInFlight = useRef(false);
  const viewTracked = useRef(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Debounced view tracking — only fire once per reel activation
  useEffect(() => {
    if (isActive && !viewTracked.current) {
      viewTracked.current = true;
      const timer = setTimeout(() => {
        reelService.viewReel(reel.id).catch(console.error);
      }, 1000); // 1s debounce
      return () => clearTimeout(timer);
    }
    if (!isActive) {
      viewTracked.current = false;
    }
  }, [isActive, reel.id]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Sign in to like reels', variant: 'destructive' });
      navigate('/signin', { state: { from: '/reels' } });
      return;
    }
    if (likeInFlight.current) return;
    likeInFlight.current = true;
    const prevLiked = liked;
    const prevLikes = likes;
    const newLikedState = !liked;
    setLiked(newLikedState);
    setLikes(newLikedState ? prevLikes + 1 : Math.max(0, prevLikes - 1));
    try {
      await onLike(reel.id, newLikedState);
      // Fire-and-forget notification on like
      if (newLikedState && myProfileId && reel.photographerId) {
        notificationService.createNotification({
          recipientId: reel.photographerId,
          actorId: myProfileId,
          actorName: myName,
          actorAvatar: myAvatar,
          type: NotificationType.LIKE,
          referenceId: reel.id,
        });
      }
    } catch {
      // Rollback on failure
      setLiked(prevLiked);
      setLikes(prevLikes);
    } finally {
      likeInFlight.current = false;
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Sign in to save reels', variant: 'destructive' });
      navigate('/signin', { state: { from: '/reels' } });
      return;
    }
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    const prevSaved = saved;
    const newSavedState = !saved;
    setSaved(newSavedState);
    try {
      await onSave(reel.id, newSavedState);
      // Fire-and-forget notification on save
      if (newSavedState && myProfileId && reel.photographerId) {
        notificationService.createNotification({
          recipientId: reel.photographerId,
          actorId: myProfileId,
          actorName: myName,
          actorAvatar: myAvatar,
          type: NotificationType.SAVE,
          referenceId: reel.id,
        });
      }
    } catch {
      setSaved(prevSaved);
    } finally {
      setTimeout(() => { saveInFlight.current = false; }, 500);
    }
  };

  const handleShare = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      await reelService.shareReel(reel.id);
      toast({ title: 'Reel shared!' });
      // Fire-and-forget notification on share
      if (myProfileId && reel.photographerId) {
        notificationService.createNotification({
          recipientId: reel.photographerId,
          actorId: myProfileId,
          actorName: myName,
          actorAvatar: myAvatar,
          type: NotificationType.SHARE,
          referenceId: reel.id,
        });
      }
    } catch {
      toast({ title: 'Failed to share reel', variant: 'destructive' });
    } finally {
      setSharing(false);
    }
  };

  const toggleComments = async () => {
    if (showComments) {
      setShowComments(false);
      return;
    }
    setShowComments(true);
    setCommentsLoading(true);
    try {
      const data = await reelService.getComments(reel.id);
      setComments(data);
    } catch {
      setComments([]);
    } finally {
      setCommentsLoading(false);
    }
  };

  const formatCount = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toString();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative h-full w-full overflow-hidden rounded-2xl"
    >
      {/* Media */}
      {imgError ? (
        <div className="h-full w-full flex items-center justify-center bg-muted">
          <ImageOff className="h-12 w-12 text-muted-foreground/40" />
        </div>
      ) : (
        <>
          {imgLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          {isVideo ? (
            <video
              src={reel.mediaUrl}
              className="h-full w-full object-cover"
              autoPlay={isActive}
              loop
              muted
              playsInline
              onLoadedData={() => setImgLoading(false)}
              onError={() => { setImgError(true); setImgLoading(false); }}
            />
          ) : (
            <img
              src={reel.mediaUrl}
              alt={reel.caption}
              className="h-full w-full object-cover"
              onLoad={() => setImgLoading(false)}
              onError={() => { setImgError(true); setImgLoading(false); }}
            />
          )}
        </>
      )}

      {/* Play overlay */}
      {!isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/20">
          <div className="rounded-full bg-background/30 p-4 backdrop-blur-sm">
            <Play className="h-8 w-8 text-foreground fill-foreground" />
          </div>
        </div>
      )}

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

      {/* Right sidebar actions */}
      <div className="absolute right-3 bottom-32 flex flex-col items-center gap-5">
        <button onClick={handleLike} className="flex flex-col items-center gap-1">
          <div className={`rounded-full p-2 backdrop-blur-sm ${liked ? "bg-red-500/20" : "bg-background/20"}`}>
            <Heart className={`h-6 w-6 ${liked ? "fill-red-500 text-red-500" : "text-foreground"}`} />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{formatCount(likes)}</span>
        </button>
        <button onClick={toggleComments} className="flex flex-col items-center gap-1">
          <div className={`rounded-full p-2 backdrop-blur-sm ${showComments ? "bg-primary/20" : "bg-background/20"}`}>
            <MessageCircle className={`h-6 w-6 ${showComments ? "text-primary" : "text-foreground"}`} />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{formatCount(commentCount)}</span>
        </button>
        <button onClick={handleShare} disabled={sharing} className="flex flex-col items-center gap-1">
          <div className="rounded-full bg-background/20 p-2 backdrop-blur-sm">
            <Send className="h-6 w-6 text-foreground" />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{formatCount(reel.shareCount)}</span>
        </button>
        <button onClick={handleSave} className="flex flex-col items-center gap-1">
          <div className={`rounded-full p-2 backdrop-blur-sm ${saved ? "bg-primary/20" : "bg-background/20"}`}>
            <Bookmark className={`h-6 w-6 ${saved ? "fill-primary text-primary" : "text-foreground"}`} />
          </div>
        </button>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-4 left-4 right-16 space-y-3">
        {/* Photographer info */}
        <div className="flex items-center gap-3">
          <div>
            <img
              src={reel.photographerProfilePic || `https://ui-avatars.com/api/?name=${encodeURIComponent(reel.photographerName)}&background=random`}
              alt={reel.photographerName}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-foreground/30"
            />
          </div>
          <div className="flex-1">
            <p className="font-body text-sm font-semibold text-foreground">{reel.photographerName}</p>
          </div>
        </div>

        {/* Caption */}
        <p className="font-body text-sm text-foreground/90 leading-relaxed line-clamp-2">
          {reel.caption}
        </p>

        {/* Sound & Views */}
        <div className="flex items-center gap-2">
          {reel.audioName && (
            <>
              <Music className="h-3 w-3 text-foreground/60" />
              <span className="font-body text-xs text-foreground/60 truncate">{reel.audioName}</span>
            </>
          )}
          <span className="ml-auto flex items-center gap-1 font-body text-xs text-foreground/60">
            <Eye className="h-3 w-3" /> {formatCount(reel.viewCount)}
          </span>
        </div>
      </div>

      {/* Comments overlay */}
      {showComments && (
        <div className="absolute bottom-0 left-0 right-0 max-h-[50%] bg-background/95 backdrop-blur-md rounded-t-2xl border-t border-border flex flex-col z-20">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="font-body text-sm font-semibold text-foreground">Comments</span>
            <button onClick={() => setShowComments(false)} className="text-xs text-muted-foreground hover:text-foreground">Close</button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {commentsLoading ? (
              <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-primary" /></div>
            ) : comments.length === 0 ? (
              <p className="font-body text-xs text-muted-foreground text-center py-4">No comments yet. Be the first!</p>
            ) : (
              comments.map((c, idx) => (
                <div key={c.id || idx} className="flex gap-2 group">
                  <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-warm flex items-center justify-center text-[10px] text-white font-semibold">
                    {(c.username || 'U').charAt(0)}
                  </div>
                  <div className="flex-1">
                    <span className="font-body text-xs font-semibold text-foreground">{c.username || 'User'}</span>
                    <p className="font-body text-xs text-muted-foreground">{c.comment}</p>
                  </div>
                  {user && String(user.userId) === String(c.userId) && c.id && (
                    <button
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-red-500 shrink-0 self-center"
                      title="Delete comment"
                      onClick={async () => {
                        try {
                          await reelService.deleteComment(reel.id, c.id);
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
              ))
            )}
          </div>
          {isAuthenticated && (
            <form
              className="flex items-center gap-2 border-t border-border p-3"
              onSubmit={async (e) => {
                e.preventDefault();
                if (!commentText.trim() || submittingComment) return;
                setSubmittingComment(true);
                try {
                  const newComment = await reelService.addComment(reel.id, {
                    username: user ? `${user.firstName} ${user.lastName}`.trim() : 'You',
                    comment: commentText.trim(),
                  });
                  setComments(prev => [...prev, newComment]);
                  setCommentCount(prev => prev + 1);
                  setCommentText("");
                  // Fire-and-forget notification on comment
                  if (myProfileId && reel.photographerId) {
                    notificationService.createNotification({
                      recipientId: reel.photographerId,
                      actorId: myProfileId,
                      actorName: myName,
                      actorAvatar: myAvatar,
                      type: NotificationType.COMMENT,
                      referenceId: reel.id,
                      message: `${myName || 'Someone'} commented: "${commentText.trim().slice(0, 80)}"`,
                    });
                  }
                } catch {
                  toast({ title: 'Failed to post comment', variant: 'destructive' });
                } finally {
                  setSubmittingComment(false);
                }
              }}
            >
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value.slice(0, 300))}
                placeholder="Add a comment…"
                className="flex-1 bg-transparent border border-border rounded-full px-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                maxLength={300}
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submittingComment}
                className="text-primary disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </motion.div>
  );
};

const Reels = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reels, setReels] = useState<ReelWithState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { data: myProfile } = useMyProfile();

  useEffect(() => {
    fetchReels();
  }, []);

  const fetchReels = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await reelService.getReelsFeed();
      // Defensive: ensure data is an array (API may return paginated object or null)
      const reelsList = Array.isArray(data)
        ? data
        : Array.isArray((data as any)?.content)
          ? (data as any).content
          : [];
      setReels(reelsList);
    } catch (err: any) {
      console.error("Error fetching reels:", err);
      setError(err.response?.data?.message || err.message || "Failed to load reels");
      toast({
        title: "Error",
        description: "Failed to load reels. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (reelId: string, liked: boolean) => {
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to like reels', variant: 'destructive' });
      navigate('/signin', { state: { from: '/reels' } });
      throw new Error('Not authenticated');
    }
    try {
      if (liked) {
        await reelService.likeReel(reelId);
      } else {
        await reelService.unlikeReel(reelId);
      }
    } catch (err: any) {
      // Don't show toast for conflict (already liked/unliked) - just swallow
      if (err?.response?.status !== 409) {
        toast({
          title: "Error",
          description: "Failed to update like status",
          variant: "destructive"
        });
      }
      throw err; // Re-throw for rollback in ReelCard
    }
  };

  const handleSave = async (reelId: string, saved: boolean) => {
    if (!isAuthenticated || !user) {
      toast({ title: 'Please sign in to save reels', variant: 'destructive' });
      navigate('/signin', { state: { from: '/reels' } });
      throw new Error('Not authenticated');
    }
    try {
      if (saved) {
        await reelService.saveReel(reelId);
      } else {
        await reelService.unsaveReel(reelId);
      }
    } catch (err: any) {
      if (err?.response?.status !== 409) {
        toast({
          title: "Error",
          description: "Failed to save reel",
          variant: "destructive"
        });
      }
      throw err; // Re-throw for rollback in ReelCard
    }
  };

  const goNext = () => setActiveIndex((prev) => Math.min(prev + 1, reels.length - 1));
  const goPrev = () => setActiveIndex((prev) => Math.max(prev - 1, 0));

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || reels.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
          <div className="text-center">
            {error ? (
              <>
                <XCircle className="mx-auto h-10 w-10 text-red-500 mb-3" />
                <p className="font-body text-muted-foreground">{error}</p>
                <Button 
                  onClick={fetchReels}
                  className="mt-4 bg-gradient-warm font-body text-sm text-primary-foreground"
                >
                  Try Again
                </Button>
              </>
            ) : (
              <>
                <Film className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
                <p className="font-body font-medium text-foreground">No reels yet</p>
                <p className="font-body text-xs text-muted-foreground mt-1">Short cinematic reels from photographers will appear here.</p>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Reels" description="Watch short cinematic reels from top photographers." />
      <Navbar />

      <section className="pt-16">
        <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
          <div className="relative mx-auto h-full max-h-[780px] w-full max-w-[440px]">
            {/* Navigation arrows */}
            <button
              onClick={goPrev}
              disabled={activeIndex === 0}
              className="absolute -left-12 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-card border border-border p-2 text-muted-foreground hover:text-foreground disabled:opacity-30 lg:block"
            >
              <ChevronUp className="h-5 w-5" />
            </button>
            <button
              onClick={goNext}
              disabled={activeIndex === reels.length - 1}
              className="absolute -right-12 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-card border border-border p-2 text-muted-foreground hover:text-foreground disabled:opacity-30 lg:block"
            >
              <ChevronDown className="h-5 w-5" />
            </button>

            {/* Reel */}
            <AnimatePresence mode="wait">
              <ReelCard 
                key={reels[activeIndex].id} 
                reel={reels[activeIndex]} 
                isActive={true}
                onLike={handleLike}
                onSave={handleSave}
                isAuthenticated={isAuthenticated}
                myProfileId={myProfile?.id}
                myName={myProfile ? `${myProfile.firstName} ${myProfile.lastName}`.trim() : undefined}
                myAvatar={myProfile?.avatarUrl}
              />
            </AnimatePresence>

            {/* Dot indicators (capped at visible window) */}
            {reels.length <= 20 && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-1.5">
                {reels.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveIndex(i)}
                    className={`h-2 w-2 rounded-full transition-all ${
                      i === activeIndex ? "bg-primary h-4" : "bg-foreground/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thumbnails sidebar (desktop) */}
          <div className="hidden lg:flex flex-col gap-3 ml-8 max-h-[780px] overflow-y-auto">
            {reels.map((reel, i) => (
              <button
                key={reel.id}
                onClick={() => setActiveIndex(i)}
                className={`relative h-32 w-20 overflow-hidden rounded-lg border-2 transition-all ${
                  i === activeIndex ? "border-primary" : "border-border opacity-60 hover:opacity-100"
                }`}
              >
                {/\.(mp4|mov|webm|ogg)$/i.test(reel.mediaUrl || '') ? (
                  <video src={reel.mediaUrl} className="h-full w-full object-cover" muted playsInline />
                ) : (
                  <img src={reel.mediaUrl} alt="" className="h-full w-full object-cover" />
                )}
                <div className="absolute bottom-1 left-1 right-1 flex items-center gap-0.5">
                  <Eye className="h-2.5 w-2.5 text-foreground" />
                  <span className="font-body text-[9px] text-foreground font-medium">
                    {reel.viewCount >= 1000 ? `${(reel.viewCount / 1000).toFixed(1)}K` : reel.viewCount}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Floating create-reel button — only visible to photographers */}
      <CreateReelModal onReelCreated={fetchReels} />
    </div>
  );
};

export default Reels;