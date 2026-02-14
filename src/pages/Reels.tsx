import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Heart, MessageCircle, Send, Bookmark, UserPlus, Play, Music,
  ChevronUp, ChevronDown, Calendar, Eye,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import { reels, type Reel } from "@/data/feed-data";

const ReelCard = ({ reel, isActive }: { reel: Reel; isActive: boolean }) => {
  const [liked, setLiked] = useState(reel.isLiked);
  const [likes, setLikes] = useState(reel.likes);
  const [following, setFollowing] = useState(reel.photographer.isFollowing);

  const handleLike = () => {
    setLiked(!liked);
    setLikes((prev) => (liked ? prev - 1 : prev + 1));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative h-full w-full overflow-hidden rounded-2xl"
    >
      {/* Thumbnail / video placeholder */}
      <img
        src={reel.thumbnail}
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
          <span className="font-body text-xs font-medium text-foreground">{(likes / 1000).toFixed(1)}K</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <div className="rounded-full bg-background/20 p-2 backdrop-blur-sm">
            <MessageCircle className="h-6 w-6 text-foreground" />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{reel.comments}</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <div className="rounded-full bg-background/20 p-2 backdrop-blur-sm">
            <Send className="h-6 w-6 text-foreground" />
          </div>
          <span className="font-body text-xs font-medium text-foreground">{reel.shares}</span>
        </button>
        <button className="flex flex-col items-center gap-1">
          <div className="rounded-full bg-background/20 p-2 backdrop-blur-sm">
            <Bookmark className="h-6 w-6 text-foreground" />
          </div>
        </button>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-4 left-4 right-16 space-y-3">
        {/* Photographer info */}
        <div className="flex items-center gap-3">
          <Link to={`/photographer/${reel.photographer.id}`}>
            <img
              src={reel.photographer.avatar}
              alt={reel.photographer.name}
              className="h-10 w-10 rounded-full object-cover ring-2 ring-foreground/30"
            />
          </Link>
          <div className="flex-1">
            <Link to={`/photographer/${reel.photographer.id}`} className="font-body text-sm font-semibold text-foreground hover:underline">
              {reel.photographer.name}
            </Link>
          </div>
          {!following ? (
            <Button
              size="sm"
              onClick={() => setFollowing(true)}
              className="h-7 bg-primary font-body text-xs text-primary-foreground"
            >
              <UserPlus className="mr-1 h-3 w-3" /> Follow
            </Button>
          ) : (
            <Button size="sm" variant="outline" className="h-7 border-foreground/30 font-body text-xs text-foreground bg-background/20 backdrop-blur-sm">
              Following
            </Button>
          )}
        </div>

        {/* Caption */}
        <p className="font-body text-sm text-foreground/90 leading-relaxed line-clamp-2">
          {reel.caption}
        </p>

        {/* Book CTA */}
        <Link to={`/book/${reel.photographer.id}`}>
          <Button size="sm" className="bg-gradient-warm font-body text-xs font-medium text-primary-foreground hover:opacity-90">
            <Calendar className="mr-1.5 h-3 w-3" /> Book This Photographer
          </Button>
        </Link>

        {/* Sound */}
        <div className="flex items-center gap-2">
          <Music className="h-3 w-3 text-foreground/60" />
          <span className="font-body text-xs text-foreground/60 truncate">{reel.sound}</span>
          <span className="ml-auto flex items-center gap-1 font-body text-xs text-foreground/60">
            <Eye className="h-3 w-3" /> {reel.views}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

const Reels = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const goNext = () => setActiveIndex((prev) => Math.min(prev + 1, reels.length - 1));
  const goPrev = () => setActiveIndex((prev) => Math.max(prev - 1, 0));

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
              <ReelCard key={reels[activeIndex].id} reel={reels[activeIndex]} isActive={true} />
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
                <img src={reel.thumbnail} alt="" className="h-full w-full object-cover" />
                <div className="absolute bottom-1 left-1 right-1 flex items-center gap-0.5">
                  <Eye className="h-2.5 w-2.5 text-foreground" />
                  <span className="font-body text-[9px] text-foreground font-medium">{reel.views}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Reels;
