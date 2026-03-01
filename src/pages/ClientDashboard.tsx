import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, MessageCircle, Star, Clock, Loader2, XCircle, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bookingService from "@/services/booking.service";
import { BookingResponse, BookingStatus } from "@/types/booking.types";

const statusStyles = {
  [BookingStatus.CONFIRMED]: "bg-green-500/10 text-green-400 border-green-500/20",
  [BookingStatus.PENDING]: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  [BookingStatus.COMPLETED]: "bg-primary/10 text-primary border-primary/20",
  [BookingStatus.CANCELLED]: "bg-red-500/10 text-red-400 border-red-500/20",
};

const Bookings = () => {
  const [tab, setTab] = useState<"all" | "upcoming" | "completed">("all");
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await bookingService.cancelBooking(bookingId);
      toast({
        title: "Booking Cancelled",
        description: "Your booking has been cancelled successfully."
      });
      fetchBookings(); // Refresh the list
    } catch (err: any) {
      console.error("Error cancelling booking:", err);
      toast({
        title: "Error",
        description: "Failed to cancel booking. Please try again.",
        variant: "destructive"
      });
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
                  <div className="flex gap-4">
                    <div className="h-12 w-12 shrink-0 rounded-full bg-gradient-warm flex items-center justify-center text-primary-foreground font-display text-lg">
                      {(booking.serviceType || 'B').charAt(0)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-body text-sm font-semibold text-foreground">{booking.serviceType || 'Booking'}</h3>
                          <p className="font-body text-xs text-muted-foreground">
                            Booking ID: {booking.id.slice(0, 8)}
                          </p>
                        </div>
                        <Badge 
                          variant="outline" 
                          className={`font-body text-xs capitalize shrink-0 ${statusStyles[booking.status]}`}
                        >
                          {booking.status === BookingStatus.PENDING && <Clock className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.CONFIRMED && <CheckCircle className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.COMPLETED && <Star className="mr-1 h-3 w-3" />}
                          {booking.status === BookingStatus.CANCELLED && <XCircle className="mr-1 h-3 w-3" />}
                          {booking.status.toLowerCase()}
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

                      <div className="flex items-center justify-between">
                        <span className="font-display text-lg font-bold text-foreground">
                          {booking.price != null ? `₹${booking.price.toLocaleString()}` : '—'}
                        </span>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="border-border font-body text-xs text-foreground"
                          >
                            <MessageCircle className="mr-1 h-3 w-3" /> Message
                          </Button>
                          {booking.status === BookingStatus.COMPLETED && (
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="border-border font-body text-xs text-foreground"
                            >
                              <Star className="mr-1 h-3 w-3" /> Review
                            </Button>
                          )}
                          {(booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED) && (
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => handleCancelBooking(booking.id)}
                              className="font-body text-xs"
                            >
                              Cancel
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

      <Footer />
    </div>
  );
};

export default Bookings;
