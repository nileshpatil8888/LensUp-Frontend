import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { loadOnboardingState } from '@/lib/onboarding-state';
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera, Eye, Users, TrendingUp, Calendar, CheckCircle, XCircle,
  Clock, Upload, Plus, Image, Film, IndianRupee, MapPin, Phone, Mail, Star,
  LayoutDashboard, Wallet, Settings, ChevronRight, FileText,
  ArrowUpRight, ArrowDownRight, Filter, BarChart3, Loader2,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import AvailabilityCalendar from "@/components/AvailabilityCalendar";
import { PortfolioGrid } from "@/components/profile/PortfolioGrid";
import { ReelsGrid } from "@/components/profile/ReelsGrid";
import { CreatePostModal } from "@/components/CreatePostModal";
import { CreateReelModal } from "@/components/CreateReelModal";
import bookingService from "@/services/booking.service";
import { reviewService } from "@/services/review.service";
import { userProfileService } from "@/services/user-profile.service";
import photographerService from "@/services/photographer.service";
import feedService from "@/services/feed.service";
import reelService from "@/services/reel.service";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { BookingResponse, BookingStatus, BookingStatsResponse } from "@/types/booking.types";
import type { Review, ReviewStats } from "@/types/review.types";
import type { UserProfile, UpdateProfileRequest } from "@/types/user-profile.types";
import type { PhotographerCardResponse } from "@/types/photographer.types";
import type { FeedResponse } from "@/types/feed.types";
import type { ReelResponse } from "@/types/reel.types";

/* ════════════════════════════════════════════════════════════════════════════
   Types & Constants
   ════════════════════════════════════════════════════════════════════════ */

type Tab = "overview" | "portfolio" | "reels" | "bookings" | "earnings" | "availability";

interface NavItem { id: Tab; label: string; icon: React.ElementType }

const NAV_ITEMS: NavItem[] = [
  { id: "overview",     label: "Overview",     icon: LayoutDashboard },
  { id: "portfolio",    label: "Portfolio",    icon: Image },
  { id: "reels",        label: "Reels",        icon: Film },
  { id: "bookings",     label: "Bookings",     icon: FileText },
  { id: "earnings",     label: "Earnings",     icon: Wallet },
  { id: "availability", label: "Availability", icon: Calendar },
];

const BOOKING_FILTERS: { label: string; value: BookingStatus | "ALL" }[] = [
  { label: "All",       value: "ALL" },
  { label: "Pending",   value: "PENDING" as BookingStatus },
  { label: "Confirmed", value: "CONFIRMED" as BookingStatus },
  { label: "Completed", value: "COMPLETED" as BookingStatus },
  { label: "Cancelled", value: "CANCELLED" as BookingStatus },
];

/* ════════════════════════════════════════════════════════════════════════════
   Main Dashboard Component
   ════════════════════════════════════════════════════════════════════════ */

const PhotographerDashboard = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTab = (searchParams.get("tab") as Tab) || "overview";
  const [activeTab, setActiveTab] = useState<Tab>(
    NAV_ITEMS.some(n => n.id === initialTab) ? initialTab : "overview"
  );
  const { user } = useAuth();
  const { toast } = useToast();

  // Data state
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [bookingStats, setBookingStats] = useState<BookingStatsResponse | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState<ReviewStats | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [photographerProfile, setPhotographerProfile] = useState<PhotographerCardResponse | null>(null);
  const [posts, setPosts] = useState<FeedResponse[]>([]);
  const [reels, setReels] = useState<ReelResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(true);
  const [reelsLoading, setReelsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [bookingFilter, setBookingFilter] = useState<BookingStatus | "ALL">("ALL");

  // Profile form
  const [profileForm, setProfileForm] = useState({ firstName: "", lastName: "", phone: "", bio: "" });

  // Sync tab from URL query param when it changes
  useEffect(() => {
    const tabParam = searchParams.get("tab") as Tab;
    if (tabParam && NAV_ITEMS.some(n => n.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  // Dynamically resolve photographer ID from user profile
  const [photographerId, setPhotographerId] = useState<string>('');

  /* ── Data fetching ─────────────────────────────────────────────── */

  useEffect(() => { fetchDashboardData(); }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      // Fetch user profile (for name/bio display) and photographer profile (for correct UUID)
      const [profileData, photographerData] = await Promise.all([
        userProfileService.getMyProfile().catch(() => null),
        user?.userId ? photographerService.getPhotographerByUserId(user.userId).catch(() => null) : Promise.resolve(null),
      ]);
      setProfile(profileData);
      setPhotographerProfile(photographerData);
      if (profileData) {
        setProfileForm({
          firstName: profileData.firstName || "",
          lastName: profileData.lastName || "",
          phone: profileData.phone || "",
          bio: profileData.bio || "",
        });
      }

      // Use the photographer UUID from the photographers table (NOT the user_profiles UUID)
      const resolvedPhotographerId = photographerData?.id || '';
      setPhotographerId(resolvedPhotographerId);

      const [bookingsData, reviewsData, statsData, bookingStatsData] = await Promise.all([
        bookingService.getMyBookings().catch(() => []),
        resolvedPhotographerId
          ? reviewService.getPhotographerReviews(resolvedPhotographerId).catch(() => [])
          : Promise.resolve([]),
        resolvedPhotographerId
          ? reviewService.getPhotographerStats(resolvedPhotographerId).catch(() => null)
          : Promise.resolve(null),
        resolvedPhotographerId
          ? bookingService.getPhotographerBookingStats(resolvedPhotographerId).catch(() => null)
          : Promise.resolve(null),
      ]);
      setBookings(bookingsData);
      setBookingStats(bookingStatsData);
      setReviews(reviewsData);
      setReviewStats(statsData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast({ title: "Error", description: "Failed to load dashboard data", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect to onboarding if profile completeness < 40% and wizard not finished/skipped
  useEffect(() => {
    if (isLoading || !photographerProfile) return;
    const score = photographerProfile.completenessScore ?? 0;
    if (score < 40) {
      const state = loadOnboardingState();
      if (!state.finished && !state.skipped) {
        navigate('/onboarding', { replace: true });
      }
    }
  }, [isLoading, photographerProfile, navigate]);

  // Lazy-load portfolio posts
  useEffect(() => {
    if ((activeTab === "portfolio" || activeTab === "overview") && user?.userId) fetchPosts();
  }, [activeTab, user?.userId]);

  const fetchPosts = async () => {
    if (!user?.userId) return;
    try { setPostsLoading(true); setPosts(await feedService.getUserPosts(user.userId)); }
    catch { setPosts([]); }
    finally { setPostsLoading(false); }
  };

  // Lazy-load reels
  useEffect(() => {
    if ((activeTab === "reels" || activeTab === "overview") && photographerId) fetchReels();
  }, [activeTab, photographerId]);

  const fetchReels = async () => {
    if (!photographerId) return;
    try { setReelsLoading(true); setReels(await reelService.getPhotographerReels(photographerId)); }
    catch { setReels([]); }
    finally { setReelsLoading(false); }
  };

  /* ── Booking actions ───────────────────────────────────────────── */

  const handleAcceptBooking = async (bookingId: string) => {
    try {
      await bookingService.confirmBooking(bookingId);
      toast({ title: "Booking Confirmed", description: "The booking has been accepted." });
      fetchDashboardData();
    } catch { toast({ title: "Error", description: "Failed to accept booking", variant: "destructive" }); }
  };

  const handleDeclineBooking = async (bookingId: string, notes?: string) => {
    try {
      await bookingService.rejectBooking(bookingId, notes);
      toast({ title: "Booking Declined", description: "The booking has been rejected." });
      fetchDashboardData();
    } catch { toast({ title: "Error", description: "Failed to decline booking", variant: "destructive" }); }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    try {
      await bookingService.completeBooking(bookingId);
      toast({ title: "Booking Completed" });
      fetchDashboardData();
    } catch { toast({ title: "Error", description: "Failed to complete booking", variant: "destructive" }); }
  };

  /* ── Photographer cancel booking ───────────────────────────────── */
  const [cancelDialogBooking, setCancelDialogBooking] = useState<BookingResponse | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const handlePhotographerCancel = async () => {
    if (!cancelDialogBooking || cancellingId) return;
    setCancellingId(cancelDialogBooking.id);
    try {
      const result = await bookingService.cancelBookingWithReason(cancelDialogBooking.id, cancelReason.trim() || undefined);
      const refundAmt = result.refundAmount || 0;
      toast({
        title: "Booking Cancelled",
        description: refundAmt > 0
          ? `Full refund of ₹${refundAmt.toLocaleString('en-IN')} will be issued to the client.`
          : "The booking has been cancelled.",
      });
      setCancelDialogBooking(null);
      setCancelReason('');
      fetchDashboardData();
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.error;
      if (status === 404) {
        toast({ title: "Not Found", description: "This booking no longer exists.", variant: "destructive" });
      } else if (status === 403) {
        toast({ title: "Forbidden", description: msg || "You can only cancel your own bookings.", variant: "destructive" });
      } else if (status === 400) {
        toast({ title: "Cannot Cancel", description: msg || "This booking cannot be cancelled.", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to cancel booking.", variant: "destructive" });
      }
    } finally {
      setCancellingId(null);
    }
  };

  /* ── Profile save ──────────────────────────────────────────────── */

  const handleSaveProfile = async () => {
    try {
      setIsSaving(true);
      await userProfileService.updateMyProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        phone: profileForm.phone,
        bio: profileForm.bio,
      });
      toast({ title: "Success", description: "Profile updated successfully" });
      fetchDashboardData();
    } catch { toast({ title: "Error", description: "Failed to update profile", variant: "destructive" }); }
    finally { setIsSaving(false); }
  };

  /* ── Derived data ──────────────────────────────────────────────── */

  const pendingBookings   = useMemo(() => bookings.filter(b => b.status === "PENDING"),   [bookings]);
  const confirmedBookings = useMemo(() => bookings.filter(b => b.status === "CONFIRMED"), [bookings]);
  const completedBookings = useMemo(() => bookings.filter(b => b.status === "COMPLETED"), [bookings]);

  const filteredBookings = useMemo(
    () => (bookingFilter === "ALL" ? bookings : bookings.filter(b => b.status === bookingFilter)),
    [bookings, bookingFilter],
  );

  // Prefer server-side stats, fall back to client-side computation
  const totalRevenue   = bookingStats?.totalRevenue ?? completedBookings.reduce((s, b) => s + (b.price || 0), 0);
  const pendingRevenue = bookingStats?.pendingRevenue ?? [...pendingBookings, ...confirmedBookings].reduce((s, b) => s + (b.price || 0), 0);
  const avgBookingPrice = bookingStats?.avgBookingPrice ?? (completedBookings.length > 0 ? totalRevenue / completedBookings.length : 0);
  const totalBookingCount = bookingStats?.totalBookings ?? bookings.length;
  const pendingCount = bookingStats?.pendingCount ?? pendingBookings.length;

  const formatDate     = (d: string) => new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  const formatCurrency = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

  const initials    = (profile?.firstName?.charAt(0) || user?.firstName?.charAt(0) || "A") + (profile?.lastName?.charAt(0) || user?.lastName?.charAt(0) || "");
  const displayName = profile ? `${profile.firstName} ${profile.lastName}` : user ? `${user.firstName} ${user.lastName}` : "Photographer";

  /* ══════════════════════════════════════════════════════════════════
     Render
     ══════════════════════════════════════════════════════════════ */

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Dashboard" description="Manage your photography business — bookings, portfolio, earnings, and analytics." />
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container">
          {/* ── Header ── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-full bg-gradient-warm flex items-center justify-center text-white font-display text-xl border-2 border-primary/30 shadow-lg shadow-primary/10">
                {initials}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-foreground">{displayName}</h1>
                <p className="font-body text-sm text-muted-foreground">Photographer Dashboard</p>
              </div>
            </div>
            <Badge variant="outline" className="hidden sm:inline-flex border-green-500/30 text-green-500 bg-green-500/10 font-body text-xs">
              <div className="mr-1.5 h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />Active
            </Badge>
          </motion.div>

          {/* ── Layout: sidebar + content ── */}
          <div className="mt-8 flex flex-col lg:flex-row gap-8">
            {/* Desktop sidebar */}
            <motion.nav initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 }} className="hidden lg:flex flex-col w-56 shrink-0 space-y-1">
              {NAV_ITEMS.map(item => {
                const active = activeTab === item.id;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`group flex items-center gap-3 rounded-lg px-4 py-2.5 font-body text-sm transition-all ${active ? "bg-primary/10 text-primary font-medium shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                    <item.icon className={`h-4 w-4 shrink-0 ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`} />
                    {item.label}
                    {item.id === "bookings" && pendingBookings.length > 0 && (
                      <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{pendingBookings.length}</span>
                    )}
                  </button>
                );
              })}
            </motion.nav>

            {/* Mobile pill tabs */}
            <div className="lg:hidden flex gap-1.5 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4">
              {NAV_ITEMS.map(item => {
                const active = activeTab === item.id;
                return (
                  <button key={item.id} onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 font-body text-xs font-medium transition-all ${active ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
                    <item.icon className="h-3.5 w-3.5" />{item.label}
                  </button>
                );
              })}
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-24"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div key={activeTab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.2 }}>

                    {/* ═══ OVERVIEW ═══ */}
                    {activeTab === "overview" && (
                      <div className="space-y-8">
                        {/* KPI cards */}
                        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                          {[
                            { icon: Image,       label: "Portfolio",   value: posts.length.toString(),                        accent: "text-blue-500",    bg: "bg-blue-500/10" },
                            { icon: Film,        label: "Reels",       value: reels.length.toString(),                        accent: "text-purple-500",  bg: "bg-purple-500/10" },
                            { icon: Star,        label: "Avg Rating",  value: reviewStats?.averageRating?.toFixed(1) || "—",  accent: "text-yellow-500",  bg: "bg-yellow-500/10" },
                            { icon: FileText,    label: "Bookings",    value: totalBookingCount.toString(),                   accent: "text-green-500",   bg: "bg-green-500/10" },
                            { icon: Clock,       label: "Pending",     value: pendingCount.toString(),                        accent: "text-orange-500",  bg: "bg-orange-500/10" },
                            { icon: IndianRupee, label: "Revenue",     value: formatCurrency(totalRevenue),                   accent: "text-emerald-500", bg: "bg-emerald-500/10" },
                          ].map(s => (
                            <div key={s.label} className="rounded-xl border border-border bg-card p-4 hover:shadow-md transition-shadow">
                              <div className={`inline-flex items-center justify-center rounded-lg p-2 ${s.bg}`}><s.icon className={`h-4 w-4 ${s.accent}`} /></div>
                              <p className="mt-3 font-display text-xl font-bold text-foreground leading-none">{s.value}</p>
                              <p className="mt-1 font-body text-[11px] text-muted-foreground">{s.label}</p>
                            </div>
                          ))}
                        </div>

                        {/* Pending requests */}
                        <SectionHeader title="Pending Requests" count={pendingBookings.length} actionLabel="View All" onAction={() => setActiveTab("bookings")} />
                        {pendingBookings.length === 0 ? <EmptyBlock message="No pending booking requests" /> : (
                          <div className="space-y-3">
                            {pendingBookings.slice(0, 3).map(b => (
                              <BookingCard key={b.id} booking={b} formatDate={formatDate} formatCurrency={formatCurrency} onAccept={handleAcceptBooking} onDecline={handleDeclineBooking} onCancel={setCancelDialogBooking} />
                            ))}
                          </div>
                        )}

                        {/* Upcoming shoots */}
                        <SectionHeader title="Upcoming Shoots" count={confirmedBookings.length} actionLabel="View All" onAction={() => setActiveTab("bookings")} />
                        {confirmedBookings.length === 0 ? <EmptyBlock message="No upcoming shoots" /> : (
                          <div className="space-y-3">
                            {confirmedBookings.slice(0, 3).map(b => (
                              <div key={b.id} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10"><Calendar className="h-5 w-5 text-primary" /></div>
                                <div className="flex-1 min-w-0">
                                  <p className="font-body text-sm font-medium text-foreground truncate">{b.serviceType || "Photography Session"}</p>
                                  <p className="font-body text-xs text-muted-foreground">{formatDate(b.eventDate)} · {b.startTime} – {b.endTime}</p>
                                  <p className="font-body text-xs text-muted-foreground">{b.location}</p>
                                </div>
                                <span className="font-display text-sm font-semibold text-primary shrink-0">{formatCurrency(b.price)}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Recent reviews */}
                        <SectionHeader title="Recent Reviews" count={reviews.length} />
                        {reviews.length === 0 ? <EmptyBlock message="No reviews yet" /> : (
                          <div className="space-y-3">
                            {reviews.slice(0, 3).map(r => (
                              <div key={r.id} className="rounded-xl border border-border bg-card p-4">
                                <div className="flex items-start gap-3">
                                  <div className="h-9 w-9 shrink-0 rounded-full bg-gradient-warm flex items-center justify-center text-white font-semibold text-xs">{r.clientName?.charAt(0) || "U"}</div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="font-body text-sm font-medium text-foreground">{r.clientName || "Anonymous"}</p>
                                      <div className="flex">{Array.from({ length: 5 }).map((_, i) => (
                                        <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                                      ))}</div>
                                    </div>
                                    {r.comment && <p className="mt-1 font-body text-xs text-muted-foreground line-clamp-2">{r.comment}</p>}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* ── Onboarding CTA (< 80% completeness) ── */}
                        {photographerProfile && (photographerProfile.completenessScore ?? 0) < 80 && (() => {
                          const state = loadOnboardingState();
                          return !state.finished;
                        })() && (
                          <div className="rounded-xl border border-primary/30 bg-primary/5 p-5">
                            <h3 className="font-display text-sm font-semibold text-foreground">Complete Your Profile</h3>
                            <p className="mt-1 font-body text-xs text-muted-foreground">
                              Finish the setup wizard to appear in search results and start getting bookings.
                            </p>
                            <Button size="sm" className="mt-3" onClick={() => navigate('/onboarding')}>
                              Continue Setup <ChevronRight className="ml-1 h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}

                        {/* ── Profile Completeness Widget ── */}
                        {photographerProfile && (
                          <div className="rounded-xl border border-border bg-card p-5">
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="font-display text-sm font-semibold text-foreground">Profile Strength</h3>
                              <span className={`font-display text-sm font-bold ${
                                (photographerProfile.completenessScore ?? 0) >= 80 ? 'text-green-400' :
                                (photographerProfile.completenessScore ?? 0) >= 60 ? 'text-yellow-400' : 'text-red-400'
                              }`}>{photographerProfile.completenessScore ?? 0}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2 mb-3">
                              <div
                                className={`h-2 rounded-full transition-all duration-500 ${
                                  (photographerProfile.completenessScore ?? 0) >= 80 ? 'bg-green-500' :
                                  (photographerProfile.completenessScore ?? 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                                style={{ width: `${Math.min(photographerProfile.completenessScore ?? 0, 100)}%` }}
                              />
                            </div>
                            {(photographerProfile.completenessScore ?? 0) < 60 && (
                              <p className="font-body text-xs text-yellow-400">
                                ⚠️ Your profile needs at least 60% to appear in search results. Add a bio, profile photo, starting price and portfolio to get discovered.
                              </p>
                            )}
                            {(photographerProfile.completenessScore ?? 0) >= 60 && (photographerProfile.completenessScore ?? 0) < 80 && (
                              <p className="font-body text-xs text-muted-foreground">
                                You're visible in search! Add more details to stand out.
                              </p>
                            )}
                            {(photographerProfile.completenessScore ?? 0) >= 80 && (
                              <p className="font-body text-xs text-green-400">
                                ✓ Strong profile! You're fully visible and discoverable in search.
                              </p>
                            )}
                            {photographerProfile.isVerified && (
                              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-xs font-medium text-blue-400 border border-blue-500/20">
                                ✓ Verified Photographer
                              </div>
                            )}
                          </div>
                        )}

                        {/* Analytics Charts */}
                        {(bookings.length > 0 || reviews.length > 0 || bookingStats) && (
                          <>
                            <SectionHeader title="Analytics" />
                            <div className="grid gap-6 md:grid-cols-2">
                              {/* Booking Status Breakdown */}
                              {(bookings.length > 0 || bookingStats) && (
                                <AnalyticsCard title="Booking Status">
                                  <BookingStatusChart bookings={bookings} stats={bookingStats} />
                                </AnalyticsCard>
                              )}

                              {/* Monthly Revenue */}
                              {(completedBookings.length > 0 || (bookingStats?.monthlyRevenue && bookingStats.monthlyRevenue.length > 0)) && (
                                <AnalyticsCard title="Monthly Revenue">
                                  <MonthlyRevenueChart bookings={completedBookings} serverMonthly={bookingStats?.monthlyRevenue} />
                                </AnalyticsCard>
                              )}

                              {/* Rating Distribution */}
                              {reviews.length > 0 && (
                                <AnalyticsCard title="Rating Distribution">
                                  <RatingDistributionChart reviews={reviews} />
                                </AnalyticsCard>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* ═══ PORTFOLIO ═══ */}
                    {activeTab === "portfolio" && (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="font-display text-xl font-semibold text-foreground">Portfolio Management</h2>
                            <p className="font-body text-sm text-muted-foreground mt-1">{posts.length} {posts.length === 1 ? "post" : "posts"} published</p>
                          </div>
                        </div>
                        <PortfolioGrid posts={posts} isLoading={postsLoading} emptyMessage="No Portfolio Posts Yet" />
                        {!postsLoading && posts.length === 0 && (
                          <div className="rounded-xl border border-dashed border-primary/30 bg-primary/5 p-6 text-center">
                            <Camera className="mx-auto h-8 w-8 text-primary mb-3" />
                            <p className="font-body text-sm font-medium text-foreground">Start Building Your Portfolio</p>
                            <p className="font-body text-xs text-muted-foreground mt-1 max-w-md mx-auto">Tap the <Plus className="inline h-3 w-3" /> button to upload your best shots and attract more clients.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ═══ REELS ═══ */}
                    {activeTab === "reels" && (
                      <div className="space-y-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h2 className="font-display text-xl font-semibold text-foreground">Reels Management</h2>
                            <p className="font-body text-sm text-muted-foreground mt-1">{reels.length} {reels.length === 1 ? "reel" : "reels"} published</p>
                          </div>
                        </div>
                        {reels.length > 0 && (
                          <div className="flex gap-4">
                            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                              <span className="font-body text-sm font-medium text-foreground">{reels.reduce((s, r) => s + (r.viewCount || 0), 0).toLocaleString()}</span>
                              <span className="font-body text-xs text-muted-foreground">views</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5">
                              <Star className="h-4 w-4 text-muted-foreground" />
                              <span className="font-body text-sm font-medium text-foreground">{reels.reduce((s, r) => s + (r.likeCount || 0), 0).toLocaleString()}</span>
                              <span className="font-body text-xs text-muted-foreground">likes</span>
                            </div>
                          </div>
                        )}
                        <ReelsGrid reels={reels} isLoading={reelsLoading} emptyMessage="No Reels Yet" />
                        {!reelsLoading && reels.length === 0 && (
                          <div className="rounded-xl border border-dashed border-purple-500/30 bg-purple-500/5 p-6 text-center">
                            <Film className="mx-auto h-8 w-8 text-purple-500 mb-3" />
                            <p className="font-body text-sm font-medium text-foreground">Create Your First Reel</p>
                            <p className="font-body text-xs text-muted-foreground mt-1 max-w-md mx-auto">Short cinematic reels help clients see your style. Tap <Plus className="inline h-3 w-3" /> to get started.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ═══ BOOKINGS ═══ */}
                    {activeTab === "bookings" && (
                      <div className="space-y-6">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-foreground">Bookings</h2>
                          <p className="font-body text-sm text-muted-foreground mt-1">Manage all your booking requests</p>
                        </div>
                        {/* Filter pills */}
                        <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-1 px-1">
                          {BOOKING_FILTERS.map(f => {
                            const active = bookingFilter === f.value;
                            return (
                              <button key={f.value} onClick={() => setBookingFilter(f.value)}
                                className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 font-body text-xs font-medium transition-all ${active ? "bg-primary text-primary-foreground shadow-sm" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>
                                {f.label}
                                {f.value === "PENDING" && pendingBookings.length > 0 && (
                                  <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary text-primary-foreground"}`}>{pendingBookings.length}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {filteredBookings.length === 0 ? (
                          <EmptyBlock message={`No ${bookingFilter === "ALL" ? "" : bookingFilter.toLowerCase() + " "}bookings found`} />
                        ) : (
                          <div className="space-y-3">
                            {filteredBookings.map(b => (
                              <BookingCard key={b.id} booking={b} formatDate={formatDate} formatCurrency={formatCurrency}
                                onAccept={handleAcceptBooking} onDecline={handleDeclineBooking} onComplete={handleCompleteBooking} onCancel={setCancelDialogBooking} showStatus />
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* ═══ EARNINGS ═══ */}
                    {activeTab === "earnings" && (
                      <div className="space-y-8">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-foreground">Earnings</h2>
                          <p className="font-body text-sm text-muted-foreground mt-1">Revenue overview from your bookings</p>
                        </div>
                        {/* Revenue cards */}
                        <div className="grid gap-4 sm:grid-cols-3">
                          <RevenueCard label="Total Earned" amount={formatCurrency(totalRevenue)} subtitle={`${bookingStats?.completedCount ?? completedBookings.length} completed`} icon={IndianRupee} accent="emerald" trend={totalRevenue > 0 ? "up" : undefined} />
                          <RevenueCard label="Pending Revenue" amount={formatCurrency(pendingRevenue)} subtitle={`${bookingStats?.confirmedCount ?? confirmedBookings.length} confirmed + pending`} icon={Clock} accent="orange" />
                          <RevenueCard label="Avg. per Booking" amount={formatCurrency(avgBookingPrice)} subtitle="Across completed" icon={TrendingUp} accent="blue" />
                        </div>
                        {/* Earnings table */}
                        <SectionHeader title="Completed Bookings" count={completedBookings.length} />
                        {completedBookings.length === 0 ? <EmptyBlock message="No completed bookings yet. Revenue will appear here." /> : (
                          <div className="rounded-xl border border-border overflow-hidden">
                            <div className="hidden sm:grid grid-cols-12 gap-4 bg-secondary/50 px-5 py-3 font-body text-xs font-medium text-muted-foreground uppercase tracking-wider">
                              <div className="col-span-4">Service</div><div className="col-span-3">Date</div><div className="col-span-3">Location</div><div className="col-span-2 text-right">Amount</div>
                            </div>
                            {completedBookings.map((b, i) => (
                              <div key={b.id} className={`grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-5 py-4 items-center ${i < completedBookings.length - 1 ? "border-b border-border" : ""}`}>
                                <div className="sm:col-span-4">
                                  <p className="font-body text-sm font-medium text-foreground">{b.serviceType || "Photography Session"}</p>
                                  <p className="sm:hidden font-body text-xs text-muted-foreground">{formatDate(b.eventDate)} · {b.location}</p>
                                </div>
                                <div className="hidden sm:block sm:col-span-3 font-body text-sm text-muted-foreground">{formatDate(b.eventDate)}</div>
                                <div className="hidden sm:block sm:col-span-3 font-body text-sm text-muted-foreground truncate">{b.location}</div>
                                <div className="sm:col-span-2 sm:text-right font-display text-sm font-semibold text-emerald-500">{formatCurrency(b.price)}</div>
                              </div>
                            ))}
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 bg-secondary/30 px-5 py-3 items-center border-t border-border">
                              <div className="sm:col-span-10 font-body text-sm font-medium text-foreground">Total Earned</div>
                              <div className="sm:col-span-2 sm:text-right font-display text-base font-bold text-emerald-500">{formatCurrency(totalRevenue)}</div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* ═══ AVAILABILITY ═══ */}
                    {activeTab === "availability" && (
                      <div className="space-y-2">
                        <div>
                          <h2 className="font-display text-xl font-semibold text-foreground">Availability Settings</h2>
                          <p className="font-body text-sm text-muted-foreground mt-1">Manage your available dates and time slots</p>
                        </div>
                        <AvailabilityCalendar photographerId={photographerId} editable />
                      </div>
                    )}

                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Contextual FAB */}
      {activeTab === "portfolio" && <CreatePostModal onPostCreated={fetchPosts} />}
      {activeTab === "reels" && <CreateReelModal onReelCreated={fetchReels} />}

      {/* ── Cancel Booking Dialog (Photographer) ── */}
      <AlertDialog open={!!cancelDialogBooking} onOpenChange={(open) => { if (!open) setCancelDialogBooking(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel This Booking?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>Cancelling will issue a <span className="font-semibold">full refund</span> to the client and may affect your rating.</p>
                <Textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value.slice(0, 500))}
                  placeholder="Reason for cancellation (optional)…"
                  rows={2}
                  className="mt-2"
                />
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={!!cancellingId}>Keep Booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={handlePhotographerCancel}
              disabled={!!cancellingId}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {cancellingId ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Yes, Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
};

export default PhotographerDashboard;

/* ════════════════════════════════════════════════════════════════════════════
   Shared Sub-Components
   ════════════════════════════════════════════════════════════════════════ */

/* ── Booking Card ── */

function BookingCard({ booking: b, formatDate, formatCurrency, onAccept, onDecline, onComplete, onCancel, showStatus = false }: {
  booking: BookingResponse; formatDate: (d: string) => string; formatCurrency: (n: number) => string;
  onAccept?: (id: string) => void; onDecline?: (id: string, notes?: string) => void; onComplete?: (id: string) => void; onCancel?: (booking: BookingResponse) => void; showStatus?: boolean;
}) {
  const [showReject, setShowReject] = useState(false);
  const [rejectNotes, setRejectNotes] = useState("");

  const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    CONFIRMED: "bg-green-500/10 text-green-500 border-green-500/20",
    COMPLETED: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    CANCELLED: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  const fmt12h = (t: string) => {
    const [h, m] = t.substring(0, 5).split(":");
    const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-sm space-y-3">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <div className="hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10"><FileText className="h-5 w-5 text-primary" /></div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-body text-sm font-medium text-foreground">{b.serviceType || `Booking #${b.id.slice(0, 8)}`}</h3>
              {showStatus && <Badge variant="outline" className={`font-body text-[10px] capitalize px-2 py-0 ${statusStyles[b.status] || ""}`}>{b.status}</Badge>}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(b.eventDate)}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{fmt12h(b.startTime)} – {fmt12h(b.endTime)}</span>
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{b.location}</span>
            </div>
            {b.clientName && (
              <p className="font-body text-xs text-muted-foreground">
                Client: <span className="text-foreground font-medium">{b.clientName}</span>
                {b.clientEmail && <span className="ml-1">({b.clientEmail})</span>}
              </p>
            )}
            {b.message && <p className="font-body text-xs text-muted-foreground italic">"{b.message}"</p>}
            {b.photographerNotes && b.status === "CANCELLED" && (
              <p className="font-body text-xs text-red-400">Rejection note: {b.photographerNotes}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-display text-sm font-semibold text-primary whitespace-nowrap">{formatCurrency(b.price)}</span>
          {b.status === "PENDING" && !showReject && (
            <div className="flex gap-2">
              <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground h-8" onClick={() => onAccept?.(b.id)}><CheckCircle className="mr-1 h-3 w-3" /> Accept</Button>
              <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10 font-body text-xs h-8" onClick={() => setShowReject(true)}><XCircle className="mr-1 h-3 w-3" /> Decline</Button>
            </div>
          )}
          {b.status === "CONFIRMED" && onComplete && (
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="border-green-500/30 text-green-500 hover:bg-green-500/10 font-body text-xs h-8" onClick={() => onComplete(b.id)}>
                <CheckCircle className="mr-1 h-3 w-3" /> Complete
              </Button>
              {onCancel && (
                <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10 font-body text-xs h-8" onClick={() => onCancel(b)}>
                  <XCircle className="mr-1 h-3 w-3" /> Cancel
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reject with notes */}
      {showReject && (
        <div className="border-t border-border pt-3 space-y-2">
          <Label className="font-body text-xs text-muted-foreground">Reason for declining (optional)</Label>
          <Textarea
            placeholder="Let the client know why you're declining…"
            rows={2}
            value={rejectNotes}
            onChange={(e) => setRejectNotes(e.target.value)}
            className="bg-background border-border text-foreground text-sm placeholder:text-muted-foreground"
          />
          <div className="flex gap-2">
            <Button size="sm" variant="destructive" className="font-body text-xs h-8" onClick={() => { onDecline?.(b.id, rejectNotes || undefined); setShowReject(false); }}>
              <XCircle className="mr-1 h-3 w-3" /> Confirm Decline
            </Button>
            <Button size="sm" variant="ghost" className="font-body text-xs h-8" onClick={() => { setShowReject(false); setRejectNotes(""); }}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Revenue Card ── */

function RevenueCard({ label, amount, subtitle, icon: Icon, accent, trend }: {
  label: string; amount: string; subtitle: string; icon: React.ElementType; accent: "emerald" | "orange" | "blue"; trend?: "up" | "down";
}) {
  const a = { emerald: { bg: "bg-emerald-500/10", text: "text-emerald-500", border: "border-emerald-500/20" }, orange: { bg: "bg-orange-500/10", text: "text-orange-500", border: "border-orange-500/20" }, blue: { bg: "bg-blue-500/10", text: "text-blue-500", border: "border-blue-500/20" } }[accent];
  return (
    <div className={`rounded-xl border ${a.border} bg-card p-5`}>
      <div className="flex items-center justify-between">
        <div className={`inline-flex items-center justify-center rounded-lg p-2 ${a.bg}`}><Icon className={`h-4 w-4 ${a.text}`} /></div>
        {trend && <div className={`flex items-center gap-0.5 font-body text-xs ${trend === "up" ? "text-emerald-500" : "text-red-400"}`}>{trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}</div>}
      </div>
      <p className="mt-3 font-display text-2xl font-bold text-foreground">{amount}</p>
      <p className="mt-0.5 font-body text-xs text-muted-foreground">{subtitle}</p>
    </div>
  );
}

/* ── Section Header ── */

function SectionHeader({ title, count, actionLabel, onAction }: { title: string; count?: number; actionLabel?: string; onAction?: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
        {count !== undefined && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 font-body text-[10px] font-semibold text-muted-foreground">{count}</span>}
      </div>
      {actionLabel && onAction && <button onClick={onAction} className="flex items-center gap-1 font-body text-xs font-medium text-primary hover:underline">{actionLabel} <ChevronRight className="h-3 w-3" /></button>}
    </div>
  );
}

/* ── Empty Block ── */

function EmptyBlock({ message }: { message: string }) {
  return <div className="rounded-xl border border-dashed border-border bg-card/50 py-12 text-center"><p className="font-body text-sm text-muted-foreground">{message}</p></div>;
}

/* ── Analytics Card ── */

function AnalyticsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-4 w-4 text-primary" />
        <h4 className="font-display text-sm font-semibold text-foreground">{title}</h4>
      </div>
      {children}
    </div>
  );
}

/* ── Booking Status Pie Chart ── */

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#22c55e",
  COMPLETED: "#3b82f6",
  CANCELLED: "#ef4444",
};

function BookingStatusChart({ bookings, stats }: { bookings: BookingResponse[]; stats?: BookingStatsResponse | null }) {
  const data = useMemo(() => {
    // Prefer server-side stats
    if (stats) {
      const entries: { name: string; value: number }[] = [];
      if (stats.pendingCount > 0) entries.push({ name: "PENDING", value: stats.pendingCount });
      if (stats.confirmedCount > 0) entries.push({ name: "CONFIRMED", value: stats.confirmedCount });
      if (stats.completedCount > 0) entries.push({ name: "COMPLETED", value: stats.completedCount });
      if (stats.cancelledCount > 0) entries.push({ name: "CANCELLED", value: stats.cancelledCount });
      if (stats.rejectedCount > 0) entries.push({ name: "REJECTED", value: stats.rejectedCount });
      return entries;
    }
    const counts: Record<string, number> = {};
    bookings.forEach(b => { counts[b.status] = (counts[b.status] || 0) + 1; });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [bookings, stats]);

  return (
    <div className="flex items-center gap-4">
      <div className="w-32 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={28} outerRadius={50} strokeWidth={2} stroke="hsl(var(--card))">
              {data.map(entry => (
                <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || "#6b7280"} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-1.5">
        {data.map(d => (
          <div key={d.name} className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[d.name] || "#6b7280" }} />
            <span className="font-body text-xs text-muted-foreground capitalize">{d.name.toLowerCase()}</span>
            <span className="font-body text-xs font-semibold text-foreground">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Monthly Revenue Bar Chart ── */

function MonthlyRevenueChart({ bookings, serverMonthly }: { bookings: BookingResponse[]; serverMonthly?: { month: string; revenue: number; count: number }[] }) {
  const data = useMemo(() => {
    // Prefer server-side monthly data
    if (serverMonthly && serverMonthly.length > 0) {
      return serverMonthly.slice(-6).map(m => {
        const [yr, mo] = m.month.split("-");
        const d = new Date(parseInt(yr), parseInt(mo) - 1);
        const label = `${d.toLocaleString("en-IN", { month: "short" })} ${yr.slice(2)}`;
        return { month: label, revenue: m.revenue };
      });
    }
    const months: Record<string, number> = {};
    bookings.forEach(b => {
      const d = new Date(b.eventDate);
      const key = `${d.toLocaleString("en-IN", { month: "short" })} ${d.getFullYear().toString().slice(2)}`;
      months[key] = (months[key] || 0) + (b.price || 0);
    });
    const sorted = Object.entries(months)
      .sort(([a], [b]) => {
        const pa = parseMonthKey(a), pb = parseMonthKey(b);
        return pa - pb;
      })
      .slice(-6);
    return sorted.map(([month, revenue]) => ({ month, revenue }));
  }, [bookings, serverMonthly]);

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
          <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
            formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Revenue"]}
          />
          <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function parseMonthKey(key: string): number {
  const [mon, yr] = key.split(" ");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return (2000 + parseInt(yr)) * 12 + months.indexOf(mon);
}

/* ── Rating Distribution Bar Chart ── */

function RatingDistributionChart({ reviews }: { reviews: Review[] }) {
  const data = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach(r => { if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1]++; });
    return counts.map((count, i) => ({ stars: `${i + 1}★`, count }));
  }, [reviews]);

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
          <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
          <YAxis type="category" dataKey="stars" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" width={30} />
          <Tooltip
            contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
            formatter={(value: number) => [value, "Reviews"]}
          />
          <Bar dataKey="count" fill="#eab308" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
