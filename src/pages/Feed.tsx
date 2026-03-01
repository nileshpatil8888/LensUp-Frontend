import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart, MessageCircle, Bookmark, Send, MapPin, MoreHorizontal,
  Calendar, UserPlus, TrendingUp, Film, Sparkles, Loader2, XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import { CreatePostModal } from "@/components/CreatePostModal";
import feedService from "@/services/feed.service";
import { FeedResponse } from "@/types/feed.types";

interface FeedPostCardProps {
  post: FeedResponse;
  onLikeToggle: (postId: string, currentlyLiked: boolean) => void;
  isAuthenticated: boolean;
}

const FeedPostCard = React.forwardRef<HTMLDivElement, FeedPostCardProps>(
  ({ post, onLikeToggle, isAuthenticated }, ref) => {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const navigate = useNavigate();
  const { toast } = useToast();

  const photographerName = post.user.name || 'Unknown Photographer';

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Please sign in to like posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    const newLikedState = !liked;
    setLiked(newLikedState);
    setLikes((prev) => (newLikedState ? prev + 1 : prev - 1));
    onLikeToggle(post.postId, !newLikedState);
  };

  const handleSave = () => {
    if (!isAuthenticated) {
      toast({ title: 'Please sign in to bookmark posts', variant: 'destructive' });
      navigate('/signin');
      return;
    }
    setSaved(!saved);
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
        <button className="text-muted-foreground hover:text-foreground">
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={post.imageUrl}
          alt={post.caption}
          className="h-full w-full object-cover"
          loading="lazy"
          onDoubleClick={handleLike}
        />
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
            <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
              <MessageCircle className="h-5 w-5" />
              <span className="font-body text-sm">{post.comments}</span>
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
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
        {post.comments > 0 && (
          <button className="mt-2 font-body text-xs text-muted-foreground hover:text-foreground">
            View all {post.comments} comments
          </button>
        )}
      </div>
    </motion.div>
  );
  }
);
FeedPostCard.displayName = 'FeedPostCard';

const Feed = () => {
  const [posts, setPosts] = useState<FeedResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await feedService.getFeed();
      setPosts(data);
    } catch (err: any) {
      console.error("Error fetching feed:", err);
      setError(err.response?.data?.message || "Failed to load feed");
      toast({
        title: "Error",
        description: "Failed to load feed. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLikeToggle = async (postId: string, currentlyLiked: boolean) => {
    try {
      if (!currentlyLiked) {
        await feedService.likePost(postId);
      }
      // If unlike API exists, use it here
    } catch (err: any) {
      console.error("Error toggling like:", err);
      toast({
        title: "Error",
        description: "Failed to update like status",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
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
                onClick={fetchFeed} 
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
                  <FeedPostCard key={post.postId} post={post} onLikeToggle={handleLikeToggle} isAuthenticated={isAuthenticated} />
                ))}
              </AnimatePresence>
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="py-20 text-center">
              <p className="font-body text-muted-foreground">No posts available yet.</p>
              <p className="font-body text-xs text-muted-foreground mt-2">Check back later for updates from photographers!</p>
            </div>
          )}
        </div>
      </section>

      {/* Floating create-post button — only visible to photographers */}
      <CreatePostModal onPostCreated={fetchFeed} />
    </div>
  );
};

export default Feed;
