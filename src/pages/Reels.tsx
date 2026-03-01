import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Heart, MessageCircle, Send, Bookmark, UserPlus, Play, Music,
  ChevronUp, ChevronDown, Calendar, Eye, Loader2, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import { CreateReelModal } from "@/components/CreateReelModal";
import reelService from "@/services/reel.service";
import { ReelWithState } from "@/types/reel.types";

interface ReelCardProps {
  reel: ReelWithState;
  isActive: boolean;
  onLike: (reelId: string, liked: boolean) => void;
  onSave: (reelId: string, saved: boolean) => void;
}

const ReelCard = ({ reel, isActive, onLike, onSave }: ReelCardProps) => {
  const [liked, setLiked] = useState(reel.isLiked || false);
  const [saved, setSaved] = useState(reel.isSaved || false);
  const [likes, setLikes] = useState(reel.likeCount);

  useEffect(() => {
    if (isActive) {
      // Track view when reel becomes active
      reelService.viewReel(reel.id).catch(console.error);
    }
  }, [isActive, reel.id]);

  const handleLike = () => {
    const newLikedState = !liked;
    setLiked(newLikedState);
    setLikes((prev) => (newLikedState ? prev + 1 : prev - 1));
    onLike(reel.id, newLikedState);
  };

  const handleSave = () => {
    const newSavedState = !saved;
    setSaved(newSavedState);
    onSave(reel.id, newSavedState);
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
      <img
        src={reel.mediaUrl}
        alt={reel.caption}
        className="h-full w-full object-cover"
      />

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
        <button className="flex flex-col items-center gap-1">
          <div className="rounded-full bg-background/20 p-2 backdrop-blur-sm">
            <MessageCircle className="h-6 w-6 text-foreground" />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{formatCount(reel.commentCount)}</span>
        </button>
        <button onClick={() => reelService.shareReel(reel.id)} className="flex flex-col items-center gap-1">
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
    </motion.div>
  );
};

const Reels = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [reels, setReels] = useState<ReelWithState[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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
    try {
      // Mock userId - in real app, get from auth context
      const userId = "mock-user-id";
      if (liked) {
        await reelService.likeReel(reelId, userId);
      } else {
        await reelService.unlikeReel(reelId, userId);
      }
    } catch (err: any) {
      console.error("Error toggling like:", err);
      toast({
        title: "Error",
        description: "Failed to update like status",
        variant: "destructive"
      });
    }
  };

  const handleSave = async (reelId: string, saved: boolean) => {
    try {
      const userId = "mock-user-id";
      if (saved) {
        await reelService.saveReel(reelId, userId);
        toast({
          title: "Saved",
          description: "Reel saved to your collection"
        });
      } else {
        await reelService.unsaveReel(reelId, userId);
      }
    } catch (err: any) {
      console.error("Error toggling save:", err);
      toast({
        title: "Error",
        description: "Failed to save reel",
        variant: "destructive"
      });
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
                <p className="font-body text-muted-foreground">No reels available</p>
                <p className="font-body text-xs text-muted-foreground mt-2">Check back later!</p>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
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
              />
            </AnimatePresence>

            {/* Dot indicators */}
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
                <img src={reel.mediaUrl} alt="" className="h-full w-full object-cover" />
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