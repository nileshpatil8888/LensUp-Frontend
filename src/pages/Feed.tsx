import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Heart, MessageCircle, Bookmark, Send, MapPin, MoreHorizontal,
  Calendar, UserPlus, TrendingUp, Film, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { feedPosts, suggestedUsers, type FeedPost, type SuggestedUser } from "@/data/feed-data";

const FeedPostCard = ({ post }: { post: FeedPost }) => {
  const [liked, setLiked] = useState(post.isLiked);
  const [saved, setSaved] = useState(post.isBookmarked);
  const [likes, setLikes] = useState(post.likes);
  const [following, setFollowing] = useState(post.photographer.isFollowing);

  const handleLike = () => {
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Link to={`/photographer/${post.photographer.id}`} className="flex items-center gap-3">
          <div className="relative">
            <img
              src={post.photographer.avatar}
              alt={post.photographer.name}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-primary/30"
            />
            <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-green-500" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-body text-sm font-semibold text-foreground">{post.photographer.name}</span>
              <Badge variant="secondary" className="font-body text-[10px] px-1.5 py-0">{post.category}</Badge>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="font-body text-xs">{post.photographer.location}</span>
              <span className="font-body text-xs">· {post.timeAgo}</span>
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          {!following && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setFollowing(true)}
              className="h-7 border-primary/30 font-body text-xs text-primary hover:bg-primary/10"
            >
              <UserPlus className="mr-1 h-3 w-3" /> Follow
            </Button>
          )}
          <button className="text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={post.image}
          alt={post.caption}
          className="h-full w-full object-cover"
          loading="lazy"
          onDoubleClick={handleLike}
        />
        {/* Quick Book overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 via-background/40 to-transparent p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-body text-xs text-muted-foreground">Starting from</p>
              <p className="font-display text-lg font-bold text-foreground">{post.priceRange}</p>
            </div>
            <Link to={`/book/${post.photographer.id}`}>
              <Button size="sm" className="bg-gradient-warm font-body text-xs font-medium text-primary-foreground hover:opacity-90">
                <Calendar className="mr-1.5 h-3 w-3" /> Quick Book
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className="flex items-center gap-1.5 transition-colors">
              <Heart className={`h-5 w-5 transition-all ${liked ? "fill-red-500 text-red-500 scale-110" : "text-muted-foreground hover:text-foreground"}`} />
              <span className="font-body text-sm text-muted-foreground">{likes.toLocaleString()}</span>
            </button>
            <button className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
              <MessageCircle className="h-5 w-5" />
              <span className="font-body text-sm">{post.comments}</span>
            </button>
            <button className="text-muted-foreground hover:text-foreground transition-colors">
              <Send className="h-5 w-5" />
            </button>
          </div>
          <button onClick={() => setSaved(!saved)} className="transition-colors">
            <Bookmark className={`h-5 w-5 ${saved ? "fill-primary text-primary" : "text-muted-foreground hover:text-foreground"}`} />
          </button>
        </div>

        {/* Caption */}
        <p className="mt-3 font-body text-sm text-foreground leading-relaxed">
          <Link to={`/photographer/${post.photographer.id}`} className="font-semibold hover:text-primary">
            {post.photographer.name}
          </Link>{" "}
          {post.caption}
        </p>

        {/* View comments */}
        <button className="mt-2 font-body text-xs text-muted-foreground hover:text-foreground">
          View all {post.comments} comments
        </button>
      </div>
    </motion.div>
  );
};

const SuggestedCard = ({ user }: { user: SuggestedUser }) => {
  const [following, setFollowing] = useState(user.isFollowing);

  return (
    <div className="flex flex-col items-center rounded-xl border border-border bg-card p-4 min-w-[150px]">
      <img src={user.avatar} alt={user.name} className="h-16 w-16 rounded-full object-cover ring-2 ring-primary/20" />
      <p className="mt-2 font-body text-sm font-medium text-foreground text-center">{user.name}</p>
      <p className="font-body text-xs text-muted-foreground">{user.specialty}</p>
      <p className="font-body text-[10px] text-muted-foreground mt-1">{user.mutualFollowers} mutual followers</p>
      <Button
        size="sm"
        onClick={() => setFollowing(!following)}
        className={`mt-3 w-full font-body text-xs ${
          following
            ? "bg-secondary text-foreground hover:bg-secondary/80"
            : "bg-gradient-warm text-primary-foreground hover:opacity-90"
        }`}
      >
        {following ? "Following" : "Follow"}
      </Button>
    </div>
  );
};

const Feed = () => {
  const [activeFilter, setActiveFilter] = useState("all");
  const filters = ["all", "Wedding", "Fashion", "Corporate", "Food", "Portrait"];

  const filteredPosts = activeFilter === "all"
    ? feedPosts
    : feedPosts.filter((p) => p.category === activeFilter);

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
            {feedPosts.slice(0, 4).map((post) => (
              <Link
                key={post.id}
                to={`/photographer/${post.photographer.id}`}
                className="flex flex-col items-center gap-1.5 min-w-[70px]"
              >
                <div className="rounded-full p-[2px] bg-gradient-warm">
                  <img
                    src={post.photographer.avatar}
                    alt={post.photographer.name}
                    className="h-14 w-14 rounded-full object-cover border-2 border-background"
                  />
                </div>
                <span className="font-body text-xs text-muted-foreground truncate w-16 text-center">
                  {post.photographer.name.split(" ")[0]}
                </span>
              </Link>
            ))}
          </div>

          {/* Category filters */}
          <div className="flex gap-2 overflow-x-auto py-3 border-b border-border">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setActiveFilter(f)}
                className={`whitespace-nowrap rounded-full px-4 py-1.5 font-body text-xs font-medium transition-colors ${
                  activeFilter === f
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "all" ? "For You" : f}
              </button>
            ))}
          </div>

          {/* Suggested photographers */}
          <div className="mt-4 mb-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-body text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" /> Suggested for you
              </h3>
              <button className="font-body text-xs text-primary hover:underline">See All</button>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {suggestedUsers.map((u) => (
                <SuggestedCard key={u.id} user={u} />
              ))}
            </div>
          </div>

          {/* Trending tag */}
          <div className="my-4 flex items-center gap-2 rounded-lg bg-primary/5 border border-primary/10 p-3">
            <TrendingUp className="h-4 w-4 text-primary" />
            <p className="font-body text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Trending:</span> Spring wedding bookings are up 40% this week
            </p>
          </div>

          {/* Feed posts */}
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {filteredPosts.map((post) => (
                <FeedPostCard key={post.id} post={post} />
              ))}
            </AnimatePresence>
          </div>

          {filteredPosts.length === 0 && (
            <div className="py-20 text-center">
              <p className="font-body text-muted-foreground">No posts in this category yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Feed;
