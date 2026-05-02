import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Star, Camera, MessageCircle, Calendar, UserPlus, UserCheck, Users, Handshake, Loader2, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import photographerService from "@/services/photographer.service";
import { reviewService } from "@/services/review.service";
import { userProfileService } from "@/services/user-profile.service";
import feedService from "@/services/feed.service";
import { PhotographerCardResponse, Category } from "@/types/photographer.types";
import type { Review } from "@/types/review.types";
import type { FeedResponse } from "@/types/feed.types";

const FollowButton = ({ photographerId }: { photographerId: string }) => {
  const [following, setFollowing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Load initial follow status from API
  useEffect(() => {
    if (!isAuthenticated || !user) {
      setInitialLoading(false);
      return;
    }
    const userId = String(user.userId);
    // Check follow status with a single O(1) API call
    userProfileService.isFollowingUser(photographerId)
      .then(({ isFollowing }) => setFollowing(isFollowing))
      .catch(() => { /* silently default to not following */ })
      .finally(() => setInitialLoading(false));
  }, [photographerId, user, isAuthenticated]);

  // Don't render follow button on own profile
  if (isAuthenticated && user && String(user.userId) === photographerId) {
    return null;
  }

  const handleFollow = async () => {
    if (!isAuthenticated || !user) {
      toast({ title: 'Sign in to follow photographers', variant: 'destructive' });
      navigate('/signin', { state: { from: `/photographer/${photographerId}` } });
      return;
    }
    if (loading) return;
    setLoading(true);
    const newState = !following;
    setFollowing(newState); // optimistic
    try {
      if (newState) {
        await userProfileService.followUser(photographerId);
      } else {
        await userProfileService.unfollowUser(photographerId);
      }
    } catch {
      setFollowing(!newState); // revert on error
      toast({ title: 'Error', description: `Failed to ${newState ? 'follow' : 'unfollow'}`, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleFollow}
      disabled={loading || initialLoading}
      className={`w-full font-body font-medium ${
        following
          ? "bg-secondary text-foreground hover:bg-secondary/80"
          : "bg-primary text-primary-foreground hover:opacity-90"
      }`}
    >
      {initialLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : following ? (
        <><UserCheck className="mr-2 h-4 w-4" /> Following</>
      ) : (
        <><UserPlus className="mr-2 h-4 w-4" /> Follow</>
      )}
    </Button>
  );
};

const PhotographerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [photographer, setPhotographer] = useState<PhotographerCardResponse | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [portfolioPosts, setPortfolioPosts] = useState<FeedResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [portfolioLoading, setPortfolioLoading] = useState(true);
  const [error, setError] = useState(false);
  const [bookingDate, setBookingDate] = useState<string | null>(null);

  useEffect(() => {
    const fetchPhotographer = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await photographerService.getPhotographerById(id);
        setPhotographer(data);
      } catch (err) {
        console.error('Failed to fetch photographer:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchPhotographer();
  }, [id]);

  // Fetch reviews dynamically
  useEffect(() => {
    if (!id) return;
    setReviewsLoading(true);
    reviewService.getPhotographerReviews(id)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [id]);

  // Fetch portfolio posts — use the photographer's email to find their feed posts
  useEffect(() => {
    if (!id) return;
    setPortfolioLoading(true);
    // Get the photographer's user profile to access their email,
    // then use the email-based lookup to find their feed posts
    // (this bridges the UUID→Long ID gap between services)
    userProfileService.getUserProfile(id)
      .then((profile) => {
        if (profile.email) {
          return feedService.getUserPostsByEmail(profile.email);
        }
        return Promise.resolve([]);
      })
      .then((posts) => setPortfolioPosts(posts.slice(0, 8)))
      .catch(() => setPortfolioPosts([]))
      .finally(() => setPortfolioLoading(false));
  }, [id]);

  const formatPrice = (price: number | null | undefined) => {
    if (price == null) return null;
    if (price >= 100000) return `₹${(price / 100000).toFixed(1)}L`;
    if (price >= 1000) return `₹${(price / 1000).toFixed(0)}K`;
    return `₹${price}`;
  };

  const formatCategory = (category: Category) => {
    return category.replace(/_/g, " ").split(" ").map(word =>
      word.charAt(0) + word.slice(1).toLowerCase()
    ).join(" ");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !photographer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h1 className="font-display text-2xl text-foreground">Photographer not found</h1>
          <Link to="/browse" className="mt-4 inline-block font-body text-primary hover:underline">
            ← Back to browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title={photographer?.name ? `${photographer.name} — Photographer in ${photographer.city}` : "Photographer"}
        description={photographer ? `Book ${photographer.name}, a ${photographer.categories.length > 0 ? photographer.categories[0].replace(/_/g,' ') : 'professional'} photographer based in ${photographer.city}, ${photographer.state}. ${photographer.bio?.substring(0, 120) ?? ''}` : ''}
        image={photographer?.profileImageUrl}
        url={typeof window !== 'undefined' ? window.location.href : undefined}
        type="profile"
      />
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container">
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to search
          </Link>

          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            {/* Profile sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <div className="aspect-square overflow-hidden">
                  <img src={photographer.profileImageUrl} alt={photographer.name} className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <h1 className="font-display text-2xl font-bold text-foreground">{photographer.name}</h1>
                  {photographer.isVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400 border border-blue-500/20 mt-1">
                      ✓ Verified Photographer
                    </span>
                  )}
                  <p className="mt-1 font-body text-sm text-primary">{photographer.categories.length > 0 ? formatCategory(photographer.categories[0]) : "Photography"}</p>
                  <div className="mt-3 flex items-center gap-1.5 text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span className="font-body text-sm">{photographer.city}, {photographer.state}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-body text-sm font-medium text-foreground">{((photographer.rating ?? (photographer as Record<string, unknown>).averageRating as number ?? 0)).toFixed(1)}</span>
                    <span className="font-body text-xs text-muted-foreground">({photographer.totalReviews} reviews)</span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {photographer.categories.map((cat) => (
                      <Badge key={cat} variant="secondary" className="font-body text-xs">
                        {formatCategory(cat)}
                      </Badge>
                    ))}
                  </div>
                  {/* Followers / Following — dynamic from user profile */}
                  <div className="mt-5 flex items-center justify-around border-t border-b border-border py-3">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-display text-lg font-bold text-foreground">{photographer.totalReviews}</span>
                      <span className="font-body text-xs text-muted-foreground">Reviews</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-display text-lg font-bold text-foreground">{photographer.categories.length}</span>
                      <span className="font-body text-xs text-muted-foreground">Specialties</span>
                    </div>
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="font-display text-lg font-bold text-foreground">{portfolioPosts.length}</span>
                      <span className="font-body text-xs text-muted-foreground">Posts</span>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-sm text-muted-foreground">Starting at</span>
                      {(photographer.startingPrice != null || photographer.maxPrice != null) ? (
                        <span className="font-display text-xl font-bold text-foreground">
                          {formatPrice(photographer.startingPrice) ?? "–"}
                          {photographer.maxPrice != null && ` - ${formatPrice(photographer.maxPrice)}`}
                        </span>
                      ) : (
                        <span className="font-display text-base font-medium text-muted-foreground">Contact for pricing</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-3">
                  <Link to={bookingDate ? `/book/${photographer.id}?date=${bookingDate}` : `/book/${photographer.id}`}>
                    <Button className="w-full bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90">
                      <Calendar className="mr-2 h-4 w-4" />
                      {bookingDate ? 'Book This Date' : 'Book Now'}
                      </Button>
                    </Link>
                    <FollowButton photographerId={photographer.id} />
                    <Link to={`/collab/${photographer.id}`}>
                      <Button variant="outline" className="w-full border-border font-body text-foreground hover:bg-secondary">
                        <Handshake className="mr-2 h-4 w-4" />
                        Collab Request
                      </Button>
                    </Link>
                    <Button 
                      variant="outline" 
                      className="border-border font-body text-foreground hover:bg-secondary"
                      onClick={() => {
                        navigate(`/messages?photographerUuid=${photographer.id}`);
                      }}
                      }}
                    >
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Send Message
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Main content */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="lg:col-span-2"
            >
              {/* About */}
              <div>
                <h2 className="font-display text-xl font-semibold text-foreground">About</h2>
                <p className="mt-3 font-body leading-relaxed text-muted-foreground">
                  {photographer.bio
                    ? photographer.bio
                    : `Professional photographer based in ${photographer.city}, ${photographer.state}. Specializing in ${photographer.categories.map(c => formatCategory(c)).join(', ')} photography.`}
                </p>
              </div>

              {/* Portfolio */}
              <div className="mt-10">
                <div className="flex items-center gap-2">
                  <Camera className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-xl font-semibold text-foreground">Portfolio</h2>
                </div>
                {portfolioLoading ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="aspect-[4/3] animate-pulse rounded-lg bg-muted" />
                    ))}
                  </div>
                ) : portfolioPosts.length > 0 ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {portfolioPosts.map((post, i) => (
                      <motion.div
                        key={post.postId}
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="group aspect-[4/3] overflow-hidden rounded-lg"
                      >
                        <img
                          src={post.imageUrl}
                          alt={post.caption || `Portfolio ${i + 1}`}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card/50 py-12">
                    <ImageOff className="h-10 w-10 text-muted-foreground/50" />
                    <p className="mt-3 font-body text-sm text-muted-foreground">No portfolio posts yet</p>
                  </div>
                )}
              </div>

              {/* Availability */}
              <div className="mt-10">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-xl font-semibold text-foreground">Availability</h2>
                </div>
                <div className="mt-5">
                  <AvailabilityCalendar photographerId={photographer.id} onDateSelect={(d) => setBookingDate(d)} />
                </div>
              </div>

              {/* Reviews */}
              <div className="mt-10">
                <h2 className="font-display text-xl font-semibold text-foreground">Reviews</h2>
                <div className="mt-5 space-y-4">
                  {reviewsLoading ? (
                    [1, 2].map((i) => (
                      <div key={i} className="rounded-lg border border-border bg-card p-5">
                        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                        <div className="mt-3 h-4 w-full animate-pulse rounded bg-muted" />
                        <div className="mt-2 h-3 w-20 animate-pulse rounded bg-muted" />
                      </div>
                    ))
                  ) : reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="rounded-lg border border-border bg-card p-5">
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                            ))}
                            {Array.from({ length: 5 - review.rating }).map((_, i) => (
                              <Star key={`empty-${i}`} className="h-3.5 w-3.5 text-muted-foreground/30" />
                            ))}
                          </div>
                        </div>
                        {review.comment && (
                          <p className="mt-2 font-body text-sm leading-relaxed text-muted-foreground">"{review.comment}"</p>
                        )}
                        <p className="mt-2 font-body text-xs font-medium text-foreground">
                          — {review.clientName || 'Anonymous'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg border border-dashed border-border bg-card/50 py-8 text-center">
                      <p className="font-body text-sm text-muted-foreground">No reviews yet</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PhotographerProfile;
