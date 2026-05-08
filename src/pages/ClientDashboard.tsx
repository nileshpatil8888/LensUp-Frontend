import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, MessageCircle, Star, Clock, Loader2, XCircle, CheckCircle, AlertCircle, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import Footer from "@/components/Footer";
import bookingService from "@/services/booking.service";
import { reviewService } from "@/services/review.service";
import { BookingResponse, BookingStatus } from "@/types/booking.types";
import { useAuth } from "@/contexts/AuthContext";
const statusStyles: Record<string, string> = {
  [BookingStatus.CONFIRMED]:          "bg-green-500/10 text-green-400 border-green-500/20",
  [BookingStatus.PENDING]:            "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  [BookingStatus.COMPLETED]:          "bg-primary/10 text-primary border-primary/20",
  [BookingStatus.CANCELLED]:          "bg-red-500/10 text-red-400 border-red-500/20",
  [BookingStatus.CANCELLED_BY_CLIENT]:       "bg-red-500/10 text-red-400 border-red-500/20",
  [BookingStatus.CANCELLED_BY_PHOTOGRAPHER]: "bg-red-500/10 text-red-400 border-red-500/20",
  [BookingStatus.AWAITING_PAYMENT]:   "bg-amber-500/10 text-amber-500 border-amber-500/20",
  [BookingStatus.PAYMENT_SUBMITTED]:  "bg-blue-500/10 text-blue-400 border-blue-500/20",
  [BookingStatus.PAYMENT_FAILED]:     "bg-red-600/10 text-red-500 border-red-600/20",
  [BookingStatus.REJECTED]:           "bg-red-500/10 text-red-400 border-red-500/20",
};

const statusLabel = (status: BookingStatus): string => {
  const labels: Record<string, string> = {
    [BookingStatus.AWAITING_PAYMENT]:  'Awaiting Payment',
    [BookingStatus.PAYMENT_SUBMITTED]: 'Payment Submitted',
    [BookingStatus.PAYMENT_FAILED]:    'Payment Failed',
    [BookingStatus.PENDING]:           'Pending',
    [BookingStatus.CONFIRMED]:         'Confirmed',
    [BookingStatus.COMPLETED]:         'Completed',
    [BookingStatus.CANCELLED]:         'Cancelled',
    [BookingStatus.CANCELLED_BY_CLIENT]:       'Cancelled',
    [BookingStatus.CANCELLED_BY_PHOTOGRAPHER]: 'Cancelled by Photographer',
    [BookingStatus.REJECTED]:          'Rejected',
  };
  return labels[status] || status.toLowerCase();
};

const Bookings = () => {
  const [tab, setTab] = useState<"all" | "upcoming" | "completed">("all");
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Review dialog state
  const [reviewBooking, setReviewBooking] = useState<BookingResponse | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [tab]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data: BookingResponse[];
      
      if (tab === "all") {
        data = await bookingService.getMyBookings();
      } else if (tab === "upcoming") {
        data = await bookingService.getUpcomingBookings();
      } else {
        data = await bookingService.getBookingsByStatus(BookingStatus.COMPLETED);
      }
      
      setBookings(data);
    } catch (err: any) {
      console.error("Error fetching bookings:", err);
      setError(err.response?.data?.message || "Failed to load bookings");
      toast({
        title: "Error",
        description: "Failed to load bookings. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [cancelDialogBooking, setCancelDialogBooking] = useState<BookingResponse | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  /** Compute refund explanation for the confirmation dialog */
  const getRefundInfo = (booking: BookingResponse): string => {
    if (booking.status === BookingStatus.PENDING) {
      return 'Full refund — no payment has been collected yet.';
    }
    if (booking.status === BookingStatus.AWAITING_PAYMENT || booking.status === BookingStatus.PAYMENT_SUBMITTED) {
      return 'No refund needed — payment has not been verified yet.';
    }
    if (booking.status === BookingStatus.CONFIRMED) {
      const eventDate = new Date(booking.eventDate + 'T00:00:00');
      const hoursUntilEvent = (eventDate.getTime() - Date.now()) / (1000 * 60 * 60);
      if (hoursUntilEvent > 48) {
        const refund = Math.round(booking.price * 0.7);
        return `70% refund (₹${refund.toLocaleString('en-IN')}) — cancelling more than 48 hours before event.`;
      }
      return '0% refund — cancelling less than 48 hours before event.';
    }
    return '';
  };

  const handleCancelBooking = async () => {
    if (!cancelDialogBooking || cancellingId) return;
    setCancellingId(cancelDialogBooking.id);
    try {
      const result = await bookingService.cancelBookingWithReason(cancelDialogBooking.id, cancelReason.trim() || undefined);
      const refundAmt = result.refundAmount || 0;
      toast({
        title: "Booking Cancelled",
        description: refundAmt > 0
          ? `₹${refundAmt.toLocaleString('en-IN')} will be refunded in 5-7 business days.`
          : "Your booking has been cancelled.",
      });
      setCancelDialogBooking(null);
      setCancelReason('');
      fetchBookings();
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
        toast({ title: "Error", description: "Failed to cancel booking. Please try again.", variant: "destructive" });
      }
    } finally {
      setCancellingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timeString: string) => {
    // Convert HH:mm to 12-hour format
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const pendingCount = bookings.filter(b => b.status === BookingStatus.PENDING).length;

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="My Bookings" description="View and manage your photography bookings." />
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-3xl font-bold text-foreground">My Bookings</h1>
            <p className="mt-1 font-body text-sm text-muted-foreground">
              {bookings.length} total · {pendingCount} pending
            </p>
          </motion.div>

          {/* Tabs */}
          <div className="mt-6 flex items-center gap-1 border-b border-border">
            {(["all", "upcoming", "completed"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-4 pb-3 font-body text-sm font-medium capitalize transition-colors ${
                  tab === t ? "border-b-2 border-primary text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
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
                onClick={fetchBookings} 
                className="mt-4 bg-gradient-warm font-body text-sm text-primary-foreground"
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Booking cards */}
          {!loading && !error && (
            <div className="mt-6 space-y-4">
              {bookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 shrink-0 rounded-full bg-gradient-warm flex items-center justify-center text-primary-foreground font-display text-lg">
                      {(booking.serviceType || 'B').charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <div className="min-w-0">
                          <h3 className="font-body text-sm font-semibold text-foreground">{booking.serviceType || 'Booking'}</h3>
                          <p className="font-body text-xs text-muted-foreground">
                            Booking ID: {booking.id.slice(0, 8)}
                          </p>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`font-body text-xs capitalize shrink-0 self-start whitespace-normal break-words ${statusStyles[booking.status]}`}
                        >
                          {booking.status === BookingStatus.PENDING && <Clock className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.CONFIRMED && <CheckCircle className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.COMPLETED && <Star className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.CANCELLED && <XCircle className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.AWAITING_PAYMENT && <Clock className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.PAYMENT_SUBMITTED && <Clock className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.PAYMENT_FAILED && <XCircle className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.REJECTED && <XCircle className="mr-1 h-3 w-3" />}
                          {statusLabel(booking.status)}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {formatDate(booking.eventDate)}
                        </span>
                        {booking.startTime && booking.endTime && (
                          <span className="flex items-center gap-1 font-body">
                            <Clock className="h-3 w-3" /> {formatTime(booking.startTime)} – {formatTime(booking.endTime)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" /> {booking.location}
                        </span>
                      </div>

                      {booking.message && (
                        <p className="font-body text-xs text-muted-foreground italic">"{booking.message}"</p>
                      )}

                      {/* Show rejection notes from photographer */}
                      {booking.photographerNotes && booking.status === BookingStatus.CANCELLED && (
                        <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 flex items-start gap-2">
                          <AlertCircle className="h-3.5 w-3.5 text-red-400 mt-0.5 shrink-0" />
                          <p className="font-body text-xs text-red-400">
                            Photographer's note: {booking.photographerNotes}
                          </p>
                        </div>
                      )}

                      {/* Status-specific messages */}
                      {booking.status === BookingStatus.PENDING && (
                        <p className="font-body text-xs text-yellow-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Waiting for photographer's response
                        </p>
                      )}
                      {booking.status === BookingStatus.AWAITING_PAYMENT && (
                        <p className="font-body text-xs text-amber-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Payment pending — complete your UPI payment to confirm
                        </p>
                      )}
                      {booking.status === BookingStatus.PAYMENT_SUBMITTED && (
                        <p className="font-body text-xs text-blue-400 flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" /> Payment submitted — under admin verification
                        </p>
                      )}
                      {booking.status === BookingStatus.PAYMENT_FAILED && (
                        <p className="font-body text-xs text-red-500 flex items-center gap-1">
                          <XCircle className="h-3 w-3" /> Payment failed. Please contact support or try booking again.
                        </p>
                      )}

                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <span className="font-display text-lg font-bold text-foreground">
                          {booking.price != null ? `₹${booking.price.toLocaleString()}` : '—'}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-border font-body text-xs text-foreground"
                            onClick={() => {
                              navigate('/messages');
                            }}
                          >
                            <MessageCircle className="mr-1 h-3 w-3" /> Message
                          </Button>
                          {booking.status === BookingStatus.COMPLETED && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-border font-body text-xs text-foreground"
                              onClick={() => {
                                setReviewBooking(booking);
                                setReviewRating(5);
                                setReviewComment("");
                              }}
                            >
                              <Star className="mr-1 h-3 w-3" /> Review
                            </Button>
                          )}
                          {booking.status === BookingStatus.AWAITING_PAYMENT && (
                            <Button
                              size="sm"
                              className="bg-amber-500 hover:bg-amber-600 font-body text-xs text-white"
                              onClick={() => navigate(`/payment/upi/${booking.id}`)}
                            >
                              <IndianRupee className="mr-1 h-3 w-3" /> Complete Payment
                            </Button>
                          )}
                          {(booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED || booking.status === BookingStatus.AWAITING_PAYMENT) && (
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => { setCancelDialogBooking(booking); setCancelReason(''); }}
                              disabled={cancellingId === booking.id}
                              className="font-body text-xs"
                            >
                              {cancellingId === booking.id ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : null}
                              Cancel Booking
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="py-16 text-center">
              <Calendar className="mx-auto h-10 w-10 text-muted-foreground/40" />
              <p className="mt-3 font-body text-muted-foreground">No bookings found</p>
              <Link to="/browse">
                <Button className="mt-4 bg-gradient-warm font-body text-sm text-primary-foreground">
                  Find Photographers
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Review Dialog */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md mx-4 rounded-xl border border-border bg-card p-6 shadow-lg"
          >
            <h3 className="font-display text-lg font-bold text-foreground">Leave a Review</h3>
            <p className="mt-1 font-body text-xs text-muted-foreground">
              For booking: {reviewBooking.serviceType} — {reviewBooking.id.slice(0, 8)}
            </p>

            {/* Star rating */}
            <div className="mt-4 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 ${
                      star <= reviewRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 font-body text-sm text-muted-foreground">{reviewRating}/5</span>
            </div>

            {/* Comment */}
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value.slice(0, 500))}
              placeholder="Share your experience (optional)..."
              className="mt-4 w-full rounded-lg border border-border bg-background p-3 font-body text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              rows={3}
              maxLength={500}
            />
            <p className="mt-1 text-right font-body text-[10px] text-muted-foreground">{reviewComment.length}/500</p>

            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setReviewBooking(null)}
                disabled={submittingReview}
                className="font-body text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={submittingReview}
                className="bg-gradient-warm font-body text-xs text-primary-foreground"
                onClick={async () => {
                  if (!reviewBooking.photographerId) {
                    toast({ title: 'Error', description: 'Photographer information missing for this booking.', variant: 'destructive' });
                    return;
                  }
                  setSubmittingReview(true);
                  try {
                    await reviewService.createReview({
                      photographerId: reviewBooking.photographerId,
                      rating: reviewRating,
                      comment: reviewComment.trim() || undefined,
                      bookingId: reviewBooking.id,
                    });
                    toast({ title: 'Review submitted!', description: 'Thank you for your feedback.' });
                    setReviewBooking(null);
                  } catch (err: any) {
                    const msg = err?.response?.data?.message || 'Failed to submit review. Please try again.';
                    toast({ title: 'Error', description: msg, variant: 'destructive' });
                  } finally {
                    setSubmittingReview(false);
                  }
                }}
              >
                {submittingReview ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Star className="mr-1 h-3 w-3" />}
                Submit Review
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ── Cancel Booking Dialog ── */}
      <AlertDialog open={!!cancelDialogBooking} onOpenChange={(open) => { if (!open) setCancelDialogBooking(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-3">
                <p>This action cannot be undone.</p>
                {cancelDialogBooking && (
                  <p className="rounded-md bg-muted p-3 text-sm font-medium">
                    {getRefundInfo(cancelDialogBooking)}
                  </p>
                )}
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
              onClick={handleCancelBooking}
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

export default Bookings;
