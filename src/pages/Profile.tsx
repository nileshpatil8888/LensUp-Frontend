import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Camera, Film, Grid3X3, Heart, BookOpen, CalendarCheck, MapPin, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  useMyProfile,
  useUserProfile,
  useUserPosts,
  useUserPostsByEmail,
  useUserReels,
  useUpdateProfile,
  useFollowUser,
  useUnfollowUser,
  useSavedPosts,
  useMyBookings,
} from '@/hooks/useProfile';
import {
  ProfileHeader,
  ProfileStats,
  ProfileCompletion,
  BookingCTA,
  ShutterDivider,
  ProfileSkeletonNew,
  PortfolioGrid,
  ReelsGrid,
  EditProfileModal,
  buildPhotographerStats,
  buildUserStats,
} from '@/components/profile';
import { usePhotographerDetails } from '@/hooks/usePhotographerDetails';
import Navbar from '@/components/Navbar';
import type { UpdateProfileRequest } from '@/types/user-profile.types';
import { UserRole } from '@/types/user-profile.types';
import { cn } from '@/lib/utils';
import PageMeta from '@/components/PageMeta';

/* ════════════════════════════════════════════════════════════════════════════
   Profile Page — Premium Photography-Themed Design
   Dark charcoal / gold accent / glass morphism / camera-inspired UI
   ════════════════════════════════════════════════════════════════════════ */

type ProfileTab = 'portfolio' | 'reels' | 'saved' | 'bookings';

const Profile = () => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, isInitializing, logout } = useAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>('portfolio');
  const [editOpen, setEditOpen] = useState(false);

  // ─── Determine own vs other profile ───────────────────────────────────────

  const isOwn = !userId;

  const {
    data: myProfile,
    isLoading: myLoading,
    error: myError,
  } = useMyProfile();

  const {
    data: otherProfile,
    isLoading: otherLoading,
    error: otherError,
  } = useUserProfile(userId);

  const profile = isOwn ? myProfile : otherProfile;
  const profileLoading = isOwn ? myLoading : otherLoading;
  const profileError = isOwn ? myError : otherError;

  const isPhotographer = profile?.role === UserRole.PHOTOGRAPHER;

  // For own profile, use numeric userId from auth (which is the Long ID used by feed-service).
  // For other profiles, use email-based lookup to bridge UUID↔Long gap.
  const numericId = isOwn && user?.userId ? user.userId : undefined;
  const profileEmail = !isOwn && profile?.email ? profile.email : undefined;
  const stringId = profile?.id?.toString();

  const { data: postsByNumericId, isLoading: postsLoadingById } = useUserPosts(
    numericId && typeof numericId === 'number' && !isNaN(numericId) ? numericId : undefined
  );
  const { data: postsByEmail, isLoading: postsLoadingByEmail } = useUserPostsByEmail(profileEmail);
  const posts = postsByNumericId ?? postsByEmail;
  const postsLoading = postsLoadingById || postsLoadingByEmail;

  const { data: reels, isLoading: reelsLoading } = useUserReels(stringId);

  // Only load saved posts on own profile when the saved tab is active
  const { data: savedPosts, isLoading: savedLoading } = useSavedPosts(
    isOwn && activeTab === 'saved'
  );

  // Only load bookings on own profile when the bookings tab is active
  const { data: myBookings, isLoading: bookingsLoading } = useMyBookings(
    isOwn && activeTab === 'bookings'
  );

  // Fetch photographer pricing/rating from photographer-service (only for non-own photographer profiles)
  const { data: photographerDetails, isLoading: photographerLoading } = usePhotographerDetails(
    !isOwn && isPhotographer ? stringId : undefined
  );

  // ─── Mutations ────────────────────────────────────────────────────────────

  const updateMutation = useUpdateProfile();
  const followMutation = useFollowUser();
  const unfollowMutation = useUnfollowUser();

  // ─── Auth guard ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated || !user) {
      navigate('/signin', { replace: true });
    }
  }, [isAuthenticated, user, navigate, isInitializing]);

  // ─── Handlers ─────────────────────────────────────────────────────────────

  const handleEditSave = async (data: UpdateProfileRequest) => {
    await updateMutation.mutateAsync(data);
    setEditOpen(false);
  };

  const handleFollow = () => {
    if (!profile?.id || !myProfile?.id) return;
    followMutation.mutate({ userId: profile.id });
  };

  const handleUnfollow = () => {
    if (!profile?.id || !myProfile?.id) return;
    unfollowMutation.mutate({ userId: profile.id });
  };

  const handlePhotoChange = (url: string | null) => {
    if (url) {
      updateMutation.mutate({ avatarUrl: url });
    }
  };

  // ─── Tab config ───────────────────────────────────────────────────────────

  const photographerTabs: { key: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { key: 'portfolio', label: 'Portfolio', icon: <Grid3X3 className="h-4 w-4" /> },
    { key: 'reels', label: 'Reels', icon: <Film className="h-4 w-4" /> },
  ];

  const userTabs: { key: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { key: 'portfolio', label: 'Posts', icon: <Grid3X3 className="h-4 w-4" /> },
    { key: 'saved', label: 'Saved', icon: <Heart className="h-4 w-4" /> },
    { key: 'bookings', label: 'Bookings', icon: <CalendarCheck className="h-4 w-4" /> },
  ];

  const tabs = isPhotographer ? photographerTabs : userTabs;

  // ─── Stats ────────────────────────────────────────────────────────────────

  const stats = isPhotographer
    ? buildPhotographerStats({
        postsCount: profile?.postsCount ?? posts?.length ?? 0,
        reelsCount: profile?.reelsCount ?? reels?.length ?? 0,
        followersCount: profile?.followersCount ?? 0,
        followingCount: profile?.followingCount ?? 0,
      })
    : buildUserStats({
        followersCount: profile?.followersCount ?? 0,
        followingCount: profile?.followingCount ?? 0,
      });

  // ─── Loading / Error ──────────────────────────────────────────────────────

  if (isInitializing || profileLoading) {
    return (
      <>
        <Navbar />
        <div className="pt-16"><ProfileSkeletonNew /></div>
      </>
    );
  }

  if (profileError || !profile) {
    return (
      <>
        <Navbar />
        <div className="flex min-h-screen items-center justify-center pt-16">
          <motion.div
            className="text-center space-y-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-card/60 backdrop-blur-sm border border-border/50">
              <Camera className="h-10 w-10 text-muted-foreground/40" />
            </div>
            <p className="font-body text-lg text-muted-foreground">
              {profileError ? 'Failed to load profile' : 'Profile not found'}
            </p>
            <Link
              to="/Home"
              className="inline-block font-body text-amber-500 hover:text-amber-400 transition-colors text-sm"
            >
              Back to Home
            </Link>
          </motion.div>
        </div>
      </>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <>
      <PageMeta title="Profile" description="View photographer portfolio and profile." />
      <Navbar />

      <motion.div
        className="min-h-screen bg-background pt-16"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* ── Subtle lens background texture ── */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 opacity-[0.015]" style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, transparent 30%, rgba(255,255,255,0.08) 70%, transparent 71%)`,
            backgroundSize: '6px 6px',
          }} />
        </div>

        <div className="relative z-10">
          {/* ── Hero / Header ── */}
          <ProfileHeader
            profile={profile}
            isOwn={isOwn}
            followLoading={followMutation.isPending || unfollowMutation.isPending}
            onEdit={() => setEditOpen(true)}
            onFollow={handleFollow}
            onUnfollow={handleUnfollow}
            onContact={() => navigate('/messages')}
            onBookNow={!isOwn && isPhotographer ? () => navigate(`/book/${profile.id}`) : undefined}
            onPhotoChange={handlePhotoChange}
          />

          <div className="container mx-auto max-w-5xl px-4">
            {/* ── Stats section ── */}
            <div className="mt-8">
              <ProfileStats
                stats={stats}
                className={cn(
                  isPhotographer
                    ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                    : 'grid-cols-2 sm:grid-cols-3'
                )}
                variant={isPhotographer ? 'photographer' : 'user'}
              />
            </div>

            {/* ── Profile Completion (own profile only) ── */}
            {isOwn && <ProfileCompletion profile={profile} className="mt-6" />}

            {/* ── Booking CTA (other photographer profiles only) ── */}
            {!isOwn && isPhotographer && (
              <BookingCTA
                photographer={photographerDetails}
                isLoading={photographerLoading}
                onBookNow={() => navigate(`/book/${profile.id}`)}
                className="mt-6"
              />
            )}

            {/* ── Shutter divider ── */}
            <ShutterDivider className="mt-6" />

            {/* ── Tab bar ── */}
            <div className="mt-2">
              <div className="border-b border-border/50">
                <div className="flex justify-center sm:justify-start">
                  {tabs.map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={cn(
                        'relative flex items-center gap-1.5 px-6 py-3 font-body text-xs font-semibold uppercase tracking-widest transition-all duration-300',
                        activeTab === tab.key
                          ? 'text-amber-500'
                          : 'text-muted-foreground hover:text-foreground/70'
                      )}
                    >
                      <motion.span
                        animate={{ scale: activeTab === tab.key ? 1.15 : 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                      >
                        {tab.icon}
                      </motion.span>
                      <span className="hidden sm:inline">{tab.label}</span>
                      {activeTab === tab.key && (
                        <motion.div
                          layoutId="profile-tab-indicator"
                          className="absolute -bottom-[1px] left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500/50 via-amber-500 to-amber-500/50"
                          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Tab content ── */}
            <div className="py-6 pb-16">
              <AnimatePresence mode="wait">
                {activeTab === 'portfolio' && (
                  <motion.div
                    key="portfolio"
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <PortfolioGrid
                      posts={posts}
                      isLoading={postsLoading}
                      emptyMessage={isPhotographer ? 'No Work Uploaded Yet' : 'No Posts Yet'}
                    />
                  </motion.div>
                )}

                {activeTab === 'reels' && (
                  <motion.div
                    key="reels"
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <ReelsGrid
                      reels={reels}
                      isLoading={reelsLoading}
                      emptyMessage="No Reels Yet"
                    />
                  </motion.div>
                )}

                {activeTab === 'saved' && (
                  <motion.div
                    key="saved"
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  >
                    <PortfolioGrid
                      posts={savedPosts}
                      isLoading={savedLoading}
                      emptyMessage="No Saved Posts"
                    />
                  </motion.div>
                )}

                {activeTab === 'bookings' && (
                  <motion.div
                    key="bookings"
                    initial={{ opacity: 0, y: 16, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -12, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    className="space-y-3"
                  >
                    {bookingsLoading ? (
                      <div className="flex justify-center py-12">
                        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      </div>
                    ) : myBookings && myBookings.length > 0 ? (
                      <>
                        {myBookings.slice(0, 10).map((b) => (
                          <div
                            key={b.id}
                            className="rounded-xl border border-border bg-card/60 p-4 space-y-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-body text-sm font-semibold text-foreground">{b.serviceType}</p>
                                <div className="flex items-center gap-1 mt-0.5 text-muted-foreground">
                                  <Clock className="h-3 w-3" />
                                  <span className="font-body text-xs">{b.eventDate}</span>
                                  {b.location && (
                                    <>
                                      <span className="text-xs">·</span>
                                      <MapPin className="h-3 w-3" />
                                      <span className="font-body text-xs">{b.location}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                              <span className={`shrink-0 inline-flex items-center rounded-full border px-2.5 py-0.5 font-body text-[10px] font-semibold ${
                                b.status === 'CONFIRMED' ? 'bg-green-500/10 text-green-400 border-green-500/20'
                                : b.status === 'COMPLETED' ? 'bg-primary/10 text-primary border-primary/20'
                                : b.status === 'PENDING' || b.status === 'AWAITING_PAYMENT' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                                : 'bg-red-500/10 text-red-400 border-red-500/20'
                              }`}>
                                {b.status?.toLowerCase().replace('_', ' ')}
                              </span>
                            </div>
                            {b.price != null && (
                              <p className="font-body text-xs text-muted-foreground">₹{b.price.toLocaleString('en-IN')}</p>
                            )}
                          </div>
                        ))}
                        <div className="text-center pt-2">
                          <Link
                            to="/bookings"
                            className="inline-flex items-center gap-1.5 font-body text-sm text-amber-500 hover:text-amber-400 transition-colors"
                          >
                            <BookOpen className="h-4 w-4" />
                            View All Bookings
                          </Link>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-12">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-card/60 backdrop-blur-sm border border-border/50 mb-4">
                          <CalendarCheck className="h-8 w-8 text-muted-foreground/40" />
                        </div>
                        <p className="font-body text-lg text-muted-foreground mb-2">No Bookings Yet</p>
                        <p className="font-body text-sm text-muted-foreground/70 mb-4">Your photography bookings will appear here.</p>
                        <Link
                          to="/browse"
                          className="inline-flex items-center gap-1.5 font-body text-sm text-amber-500 hover:text-amber-400 transition-colors"
                        >
                          <Camera className="h-4 w-4" />
                          Browse Photographers
                        </Link>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Edit modal — own profile only */}
      {isOwn && profile && (
        <EditProfileModal
          open={editOpen}
          onOpenChange={setEditOpen}
          profile={profile}
          onSave={handleEditSave}
          isSaving={updateMutation.isPending}
        />
      )}
    </>
  );
};

/* ── Empty section placeholder ── */

function EmptySection({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-card/60 backdrop-blur-sm border border-border/50 mb-4 text-muted-foreground/30">
        {icon}
      </div>
      <p className="font-display text-lg text-muted-foreground mb-1">{title}</p>
      <p className="font-body text-sm text-muted-foreground/70 max-w-xs">{subtitle}</p>
    </div>
  );
}

export default Profile;
