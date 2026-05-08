import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";
import RedirectOverlay from "@/components/RedirectOverlay";
import {
  ArrowLeft, ArrowRight, Calendar, Clock, IndianRupee, Send, Loader2,
  ChevronLeft, ChevronRight, MapPin, Star, CheckCircle, AlertCircle, User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import photographerService from "@/services/photographer.service";
import bookingService from "@/services/booking.service";
import availabilityService from "@/services/availability.service";
import { PhotographerCardResponse } from "@/types/photographer.types";
import { DayAvailabilityResponse, SlotStatus, TimeSlotResponse } from "@/types/availability.types";
import { EVENT_TYPES } from "@/constants";
import { createLogger } from "@/lib/logger";

const log = createLogger("BookingRequest");

/* ─── Constants ──────────────────────────────────────────────────── */

const STEPS = [
  { id: 1, label: "Check Availability", icon: Calendar },
  { id: 2, label: "Event Details", icon: Clock },
  { id: 3, label: "Your Info", icon: User },
  { id: 4, label: "Review & Send", icon: Send },
] as const;

const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Midpoint estimates per budget tier (used only for the price-summary display)
const BUDGET_ESTIMATES: Record<string, number> = {
  "under-15k": 10000,
  "15k-50k":   32500,
  "50k-1l":    75000,
  "1l-plus":   125000,
};

/* ─── BookingRequest Page ────────────────────────────────────────── */

const BookingRequest = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // URL-based pre-fill (date, start, end) set by PhotographerProfile when a slot is clicked
  const prefillDate  = searchParams.get('date');
  const prefillStart = searchParams.get('start');
  const prefillEnd   = searchParams.get('end');

  // Page-level state
  const [photographer, setPhotographer] = useState<PhotographerCardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState(prefillDate ? 2 : 1);
  const [hasAvailability, setHasAvailability] = useState(false);

  // ─── Step 1: Availability state ────────────────────────────────
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availability, setAvailability] = useState<Record<string, DayAvailabilityResponse>>({});
  const [availLoading, setAvailLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(prefillDate || null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlotResponse | null>(null);

  // ─── Step 2-3: Form state ──────────────────────────────────────
  const [formData, setFormData] = useState({
    clientName: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : "",
    clientEmail: user?.email || "",
    clientPhone: "",
    eventDate: prefillDate  || "",
    startTime: prefillStart || "09:00",
    endTime:   prefillEnd   || "17:00",
    eventType: "",
    budget: "",
    location: "",
    message: "",
  });

  // ─── Fetch photographer details ────────────────────────────────
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        setPhotographer(await photographerService.getPhotographerById(id));
      } catch {
        toast({ title: "Error", description: "Failed to load photographer details", variant: "destructive" });
      } finally {
        setLoading(false);
      }
    })();
  }, [id, toast]);

  // ─── Fetch availability for current month ──────────────────────
    const fetchAvailability = useCallback(async (month: Date) => {
    if (!id) return;
    try {
      setAvailLoading(true);
      const from = format(startOfMonth(month), "yyyy-MM-dd");
      const to = format(endOfMonth(month), "yyyy-MM-dd");
      const data = await availabilityService.getAvailability(id, from, to);
      const map: Record<string, DayAvailabilityResponse> = {};
      data.forEach((d) => { map[d.date] = d; });
      setAvailability(map);
      // Track whether this photographer has any availability set up at all
      const anySlots = data.some(d => d.slots && d.slots.length > 0);
      setHasAvailability(anySlots);
    } catch {
      toast({ title: "Error", description: "Failed to load availability", variant: "destructive" });
    } finally {
      setAvailLoading(false);
    }
  }, [id, toast]);

  useEffect(() => { fetchAvailability(currentMonth); }, [currentMonth, fetchAvailability]);

  // ─── Calendar helpers ─────────────────────────────────────────
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDay = monthStart.getDay();
  const totalDays = monthEnd.getDate();
  const calendarCells: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) calendarCells.push(null);
  for (let d = 1; d <= totalDays; d++) calendarCells.push(d);

  const getDayKey = (day: number) =>
    format(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day), "yyyy-MM-dd");

  const getDayStatus = (day: number): "available" | "booked" | "unavailable" | "mixed" => {
    const dayData = availability[getDayKey(day)];
    if (!dayData || dayData.slots.length === 0) return "unavailable";
    const statuses = new Set(dayData.slots.map((s) => s.status));
    if (statuses.has(SlotStatus.BOOKED) && statuses.has(SlotStatus.AVAILABLE)) return "mixed";
    if (statuses.has(SlotStatus.BOOKED) && !statuses.has(SlotStatus.AVAILABLE)) return "booked";
    if (dayData.available) return "available";
    return "unavailable";
  };

  const isPast = (day: number) => {
    const d = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return d < today;
  };

  const selectedDateSlots = selectedDate
    ? (availability[selectedDate]?.slots ?? []).filter((s) => s.status === SlotStatus.AVAILABLE)
    : [];

  // When user picks a slot, auto-fill date/time
  const handleSlotSelect = (slot: TimeSlotResponse) => {
    setSelectedSlot(slot);
    setFormData((prev) => ({
      ...prev,
      eventDate: slot.date,
      startTime: slot.startTime.substring(0, 5),
      endTime: slot.endTime.substring(0, 5),
    }));
  };

  // ─── Step navigation ──────────────────────────────────────────
  // If photographer has no availability slots, skip Step 1 — let the client manually type date/time
  const canProceedStep1 = hasAvailability ? (!!selectedDate && !!selectedSlot) : !!formData.eventDate;
  const canProceedStep2 = !!formData.eventType && !!formData.eventDate && !!formData.location;
  const canProceedStep3 = !!formData.clientName && !!formData.clientEmail;

  const goNext = () => setStep((s) => Math.min(s + 1, 4));
  const goPrev = () => setStep((s) => Math.max(s - 1, 1));

  // ─── Submit booking → UPI Payment ───────────────────────────
  const handleSubmit = async () => {
    if (!photographer || !id) return;

    try {
      setSubmitting(true);
      const budgetValue = formData.budget === "1l-plus" ? 100000
        : formData.budget === "50k-1l" ? 50000
        : formData.budget === "15k-50k" ? 15000
        : formData.budget === "under-15k" ? 10000
        : photographer.startingPrice;

      const initiateResponse = await bookingService.initiateBooking({
        photographerId: id,
        serviceType: formData.eventType,
        eventDate: formData.eventDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        price: budgetValue ?? photographer.startingPrice ?? 1000,
        clientName: formData.clientName,
        clientEmail: formData.clientEmail,
        clientPhone: formData.clientPhone || undefined,
        message: formData.message || undefined,
      });

      log.info("Booking initiated", { bookingId: initiateResponse.bookingId });

      // Persist payment data for the UPI payment page via sessionStorage.
      // Never stored server-side on the client; cleared after UTR submission.
      sessionStorage.setItem(
        `upi_payment_${initiateResponse.bookingId}`,
        JSON.stringify({ ...initiateResponse, _savedAt: Date.now() })
      );

      navigate(`/payment/upi/${initiateResponse.bookingId}`);
    } catch (error: unknown) {
      log.error("Booking initiation failed", error);
      const err = error as { response?: { status?: number; data?: { error?: { message?: string }; message?: string } } };
      const status = err.response?.status;
      const serverMsg = err.response?.data?.error?.message || err.response?.data?.message;
      let description = "Failed to send booking request. Please try again.";
      if (status === 409) description = serverMsg || "This time slot is already booked. Please choose another.";
      else if (status === 403) description = "You don't have permission to book. Only clients can make bookings.";
      else if (status === 400) description = serverMsg || "Please check your booking details and try again.";
      else if (serverMsg) description = serverMsg;
      toast({ title: "Booking Failed", description, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Loading / Error / Success screens ────────────────────────
  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!photographer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">Photographer Not Found</h2>
          <p className="font-body text-muted-foreground mb-4">The photographer you're looking for doesn't exist or is no longer available.</p>
          <Link to="/browse"><Button variant="outline">Browse Photographers</Button></Link>
        </div>
      </div>
    );
  }

  // Photographers cannot book other photographers
  if (user?.role?.toUpperCase() === 'PHOTOGRAPHER') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="max-w-md text-center px-6">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-amber-400" />
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">Photographers Can't Book</h2>
          <p className="font-body text-muted-foreground mb-6">
            Your account is registered as a Photographer. To collaborate with {photographer.name}, use the Collab Request feature instead.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to={`/collab/${photographer.id}`}>
              <Button className="w-full sm:w-auto">Send Collab Request</Button>
            </Link>
            <Link to={`/photographer/${photographer.id}`}>
              <Button variant="outline" className="w-full sm:w-auto">Back to Profile</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <RedirectOverlay
        active message="Booking Sent!"
        subMessage={`Your request has been sent to ${photographer.name}. Redirecting to your bookings…`}
        to="/bookings" delay={2200} icon="success"
      />
    );
  }

  const fmt12h = (t: string) => {
    const [h, m] = t.split(":"); const hr = parseInt(h);
    return `${hr % 12 || 12}:${m} ${hr >= 12 ? "PM" : "AM"}`;
  };

  // ─── Price summary ────────────────────────────────────────────
  const baseBudget = formData.budget
    ? (BUDGET_ESTIMATES[formData.budget] ?? photographer?.startingPrice ?? 0)
    : (photographer?.startingPrice ?? 0);
  const platformFee   = Math.round(baseBudget * 0.15);
  const totalEstimate = baseBudget + platformFee;
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="pt-24 pb-16">
        <div className="container max-w-3xl">
          <Link to={`/photographer/${id}`} className="inline-flex items-center gap-1.5 font-body text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-4 w-4" /> Back to profile
          </Link>

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
            <h1 className="font-display text-3xl font-bold text-foreground">
              Book <span className="text-gradient">{photographer.name}</span>
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 font-body text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{photographer.city}, {photographer.state}</span>
              <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-primary text-primary" />{photographer.rating.toFixed(1)}</span>
              <span className="flex items-center gap-1"><IndianRupee className="h-3.5 w-3.5" />Starting at ₹{photographer.startingPrice.toLocaleString()}</span>
            </div>
          </motion.div>

          {/* ── Price Summary Bar ─────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-5 rounded-xl border border-border bg-card px-5 py-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="font-body text-xs text-muted-foreground uppercase tracking-wide">
                Booking Summary
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-body text-sm">
                <span className="text-muted-foreground">
                  Base:{" "}
                  <span className="font-medium text-foreground">
                    ₹{baseBudget.toLocaleString("en-IN")}
                    {!formData.budget && (
                      <span className="ml-1 font-normal text-muted-foreground text-xs">(starting)</span>
                    )}
                  </span>
                </span>
                <span className="text-muted-foreground">
                  + Platform fee (15%):{" "}
                  <span className="font-medium text-foreground">₹{platformFee.toLocaleString("en-IN")}</span>
                </span>
                <span className="rounded-lg bg-primary/10 px-3 py-0.5 font-semibold text-primary">
                  Total est. ₹{totalEstimate.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            {!formData.budget && (
              <p className="mt-1.5 font-body text-xs text-muted-foreground">
                Select a budget in step 2 to refine the estimate.
              </p>
            )}
          </motion.div>

          {/* Step indicator */}
          <div className="mt-8 flex items-center gap-1">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const isActive = step === s.id;
              const isDone = step > s.id;
              return (
                <div key={s.id} className="flex items-center gap-1 flex-1">
                  <button
                    onClick={() => { if (isDone) setStep(s.id); }}
                    disabled={!isDone && !isActive}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-body text-xs font-medium transition-all ${
                      isActive ? "bg-primary text-primary-foreground shadow-sm"
                      : isDone ? "bg-primary/15 text-primary cursor-pointer hover:bg-primary/25"
                      : "bg-secondary text-muted-foreground"
                    }`}
                  >
                    {isDone ? <CheckCircle className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{s.label}</span>
                    <span className="sm:hidden">{s.id}</span>
                  </button>
                  {i < STEPS.length - 1 && <div className={`h-px flex-1 ${isDone ? "bg-primary/30" : "bg-border"}`} />}
                </div>
              );
            })}
          </div>

          {/* Step content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.2 }}
              className="mt-8"
            >
              {/* ═══════════════════════════════════════════════════════════ */}
              {/* STEP 1: CHECK AVAILABILITY                                 */}
              {/* ═══════════════════════════════════════════════════════════ */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">Check Availability</h2>
                    <p className="mt-1 font-body text-sm text-muted-foreground">
                      {hasAvailability
                        ? "Select a date to see available time slots, then pick a slot for your shoot."
                        : availLoading
                          ? "Loading availability…"
                          : "This photographer hasn't set up a schedule yet. Enter your preferred date to send a booking request."}
                    </p>
                  </div>

                  {/* When no availability is configured, show a simple date picker */}
                  {!availLoading && !hasAvailability && (
                    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <AlertCircle className="h-5 w-5 shrink-0" />
                        <p className="font-body text-sm">No time slots have been configured. You can still send a booking request with your preferred date.</p>
                      </div>
                      <div className="space-y-2">
                        <label className="font-body text-sm font-medium text-foreground">Preferred Date</label>
                        <input
                          type="date"
                          min={format(new Date(), "yyyy-MM-dd")}
                          value={formData.eventDate}
                          onChange={(e) => setFormData((prev) => ({ ...prev, eventDate: e.target.value }))}
                          className="block w-full rounded-lg border border-border bg-background px-3 py-2 font-body text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                      </div>
                    </div>
                  )}

                  {/* Mini calendar — only shown when availability data exists */}
                  {(availLoading || hasAvailability) && <div className="rounded-xl border border-border bg-card p-5">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-display text-base font-semibold text-foreground">{format(currentMonth, "MMMM yyyy")}</h3>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth((m) => subMonths(m, 1))}>
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setCurrentMonth(new Date())} className="font-body text-xs">Today</Button>
                        <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth((m) => addMonths(m, 1))}>
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Legend */}
                    <div className="flex flex-wrap items-center gap-4 mb-4">
                      <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded-full bg-green-500" /><span className="font-body text-xs text-muted-foreground">Available</span></div>
                      <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded-full bg-primary" /><span className="font-body text-xs text-muted-foreground">Booked</span></div>
                      <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded-full bg-muted" /><span className="font-body text-xs text-muted-foreground">Unavailable</span></div>
                    </div>

                    {availLoading ? (
                      <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
                    ) : (
                      <div className="grid grid-cols-7 gap-1.5">
                        {WEEKDAY_LABELS.map((d) => (
                          <div key={d} className="pb-2 text-center font-body text-xs font-medium text-muted-foreground">{d}</div>
                        ))}
                        {calendarCells.map((day, i) => {
                          if (day === null) return <div key={`e-${i}`} />;
                          const key = getDayKey(day);
                          const status = getDayStatus(day);
                          const past = isPast(day);
                          const isSelected = selectedDate === key;
                          const hasAvailable = status === "available" || status === "mixed";

                          return (
                            <button
                              key={key}
                              onClick={() => {
                                if (past || !hasAvailable) return;
                                setSelectedDate(isSelected ? null : key);
                                setSelectedSlot(null);
                              }}
                              disabled={past || !hasAvailable}
                              className={`
                                aspect-square rounded-lg border text-center font-body text-sm transition-all relative
                                ${isSelected
                                  ? "ring-2 ring-primary border-primary bg-primary/10 text-primary font-semibold"
                                  : status === "booked" ? "border-primary/30 bg-primary/10 text-primary"
                                  : status === "available" ? "border-green-500/30 bg-green-500/10 text-green-600 hover:bg-green-500/20"
                                  : status === "mixed" ? "border-orange-400/30 bg-orange-400/10 text-orange-500 hover:bg-orange-400/20"
                                  : "border-border bg-card text-muted-foreground"
                                }
                                ${past || !hasAvailable ? "opacity-40 cursor-not-allowed" : "cursor-pointer hover:scale-105"}
                              `}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>}

                  {/* Time slots for selected date */}
                  <AnimatePresence>
                    {selectedDate && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                          <h3 className="font-display text-base font-semibold text-foreground">
                            Available Slots — {format(new Date(selectedDate + "T00:00"), "EEEE, MMMM d")}
                          </h3>

                          {selectedDateSlots.length === 0 ? (
                            <div className="py-6 text-center">
                              <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground/40" />
                              <p className="mt-2 font-body text-sm text-muted-foreground">No available slots on this day.</p>
                            </div>
                          ) : (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {selectedDateSlots.map((slot) => {
                                const picked = selectedSlot?.id === slot.id;
                                return (
                                  <button
                                    key={slot.id}
                                    onClick={() => handleSlotSelect(slot)}
                                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 transition-all ${
                                      picked
                                        ? "border-primary bg-primary/10 ring-2 ring-primary shadow-sm"
                                        : "border-border bg-card hover:border-green-500/40 hover:bg-green-500/5"
                                    }`}
                                  >
                                    <Clock className={`h-4 w-4 ${picked ? "text-primary" : "text-green-500"}`} />
                                    <span className="font-body text-sm font-medium text-foreground">
                                      {fmt12h(slot.startTime.substring(0, 5))} – {fmt12h(slot.endTime.substring(0, 5))}
                                    </span>
                                    {picked && <CheckCircle className="ml-auto h-4 w-4 text-primary" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Selected summary */}
                  {selectedSlot && (
                    <div className="rounded-lg border border-green-500/30 bg-green-500/5 p-4 flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                      <p className="font-body text-sm text-foreground">
                        <span className="font-medium">{format(new Date(selectedSlot.date + "T00:00"), "EEEE, MMM d, yyyy")}</span>
                        {" · "}
                        {fmt12h(selectedSlot.startTime.substring(0, 5))} – {fmt12h(selectedSlot.endTime.substring(0, 5))}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════ */}
              {/* STEP 2: EVENT DETAILS                                      */}
              {/* ═══════════════════════════════════════════════════════════ */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">Event Details</h2>
                    <p className="mt-1 font-body text-sm text-muted-foreground">Tell us about your event so the photographer can prepare.</p>
                  </div>

                  {/* Selected date/time (read-only) */}
                  <div className="rounded-lg border border-border bg-card px-4 py-3 flex items-center gap-3 font-body text-sm">
                    <Calendar className="h-4 w-4 text-primary" />
                    <span className="text-foreground font-medium">{formData.eventDate}</span>
                    <span className="text-muted-foreground">{fmt12h(formData.startTime)} – {fmt12h(formData.endTime)}</span>
                    <button onClick={() => setStep(1)} className="ml-auto text-xs text-primary hover:underline">Change</button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="font-body text-foreground">Event Type *</Label>
                      <Select value={formData.eventType} onValueChange={(v) => setFormData({ ...formData, eventType: v })}>
                        <SelectTrigger className="bg-card border-border text-foreground"><SelectValue placeholder="Select event type" /></SelectTrigger>
                        <SelectContent>
                          {EVENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="font-body text-foreground flex items-center gap-1"><IndianRupee className="h-3 w-3" /> Budget Range</Label>
                      <Select value={formData.budget} onValueChange={(v) => setFormData({ ...formData, budget: v })}>
                        <SelectTrigger className="bg-card border-border text-foreground"><SelectValue placeholder="Select budget" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="under-15k">Under ₹15,000</SelectItem>
                          <SelectItem value="15k-50k">₹15,000 – ₹50,000</SelectItem>
                          <SelectItem value="50k-1l">₹50,000 – ₹1,00,000</SelectItem>
                          <SelectItem value="1l-plus">₹1,00,000+</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-body text-foreground flex items-center gap-1"><MapPin className="h-3 w-3" /> Venue / Location *</Label>
                    <Input
                      placeholder="Venue name or full address"
                      required
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="font-body text-foreground">Message to Photographer</Label>
                    <Textarea
                      placeholder="Tell the photographer about your event — number of guests, special requirements, theme, etc."
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════ */}
              {/* STEP 3: YOUR INFO                                          */}
              {/* ═══════════════════════════════════════════════════════════ */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">Your Information</h2>
                    <p className="mt-1 font-body text-sm text-muted-foreground">So the photographer can reach you about the booking.</p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="font-body text-foreground">Your Name *</Label>
                      <Input
                        placeholder="Full name"
                        required
                        value={formData.clientName}
                        onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                        className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-body text-foreground">Email *</Label>
                      <Input
                        type="email"
                        placeholder="you@email.com"
                        required
                        value={formData.clientEmail}
                        onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                        className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-body text-foreground">Phone Number</Label>
                    <Input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.clientPhone}
                      onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                      className="bg-card border-border text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>
              )}

              {/* ═══════════════════════════════════════════════════════════ */}
              {/* STEP 4: REVIEW & SEND                                      */}
              {/* ═══════════════════════════════════════════════════════════ */}
              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-foreground">Review Your Booking</h2>
                    <p className="mt-1 font-body text-sm text-muted-foreground">Double-check everything before sending your request.</p>
                  </div>

                  <div className="rounded-xl border border-border bg-card divide-y divide-border">
                    {/* Photographer */}
                    <div className="flex items-center gap-4 p-5">
                      <div className="h-12 w-12 rounded-full bg-gradient-warm flex items-center justify-center text-primary-foreground font-display text-lg">
                        {photographer.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-body text-sm font-semibold text-foreground">{photographer.name}</h3>
                        <p className="font-body text-xs text-muted-foreground">{photographer.city}, {photographer.state}</p>
                      </div>
                    </div>

                    {/* Event details */}
                    <div className="p-5 space-y-3">
                      <ReviewRow label="Event Type" value={formData.eventType} />
                      <ReviewRow label="Date" value={formData.eventDate ? format(new Date(formData.eventDate + "T00:00"), "EEEE, MMMM d, yyyy") : "—"} />
                      <ReviewRow label="Time" value={`${fmt12h(formData.startTime)} – ${fmt12h(formData.endTime)}`} />
                      <ReviewRow label="Location" value={formData.location || "—"} />
                      <ReviewRow
                        label="Budget"
                        value={
                          formData.budget === "1l-plus" ? "₹1,00,000+"
                          : formData.budget === "50k-1l" ? "₹50,000 – ₹1,00,000"
                          : formData.budget === "15k-50k" ? "₹15,000 – ₹50,000"
                          : formData.budget === "under-15k" ? "Under ₹15,000"
                          : `₹${photographer.startingPrice.toLocaleString()} (starting)`
                        }
                      />
                      <ReviewRow label="Platform fee (15%)" value={`₹${platformFee.toLocaleString('en-IN')}`} />
                      <div className="flex items-start justify-between gap-4 pt-1 border-t border-border">
                        <span className="font-body text-xs font-semibold text-foreground">Estimated Total</span>
                        <span className="font-body text-sm font-bold text-primary">₹{totalEstimate.toLocaleString('en-IN')}</span>
                      </div>
                      {formData.message && <ReviewRow label="Message" value={formData.message} />}
                    </div>

                    {/* Contact info */}
                    <div className="p-5 space-y-3">
                      <ReviewRow label="Name" value={formData.clientName} />
                      <ReviewRow label="Email" value={formData.clientEmail} />
                      {formData.clientPhone && <ReviewRow label="Phone" value={formData.clientPhone} />}
                    </div>
                  </div>

                  {/* Conflict warning */}
                  <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5 shrink-0" />
                    <p className="font-body text-xs text-muted-foreground">
                      This booking request will be sent to {photographer.name} for approval. The photographer may accept or decline based on their schedule. You will not be charged until the booking is confirmed.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="outline"
              className="border-border font-body text-sm text-foreground"
              onClick={goPrev}
              disabled={step === 1}
            >
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>

            {step < 4 ? (
              <Button
                className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90"
                onClick={goNext}
                disabled={
                  (step === 1 && !canProceedStep1) ||
                  (step === 2 && !canProceedStep2) ||
                  (step === 3 && !canProceedStep3)
                }
              >
                Continue <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                className="bg-gradient-warm font-body font-medium text-primary-foreground hover:opacity-90"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending…</>
                ) : (
                  <><Send className="mr-2 h-4 w-4" /> Send Booking Request</>
                )}
              </Button>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

/* ─── Helper ─────────────────────────────────────────────────── */

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="font-body text-xs text-muted-foreground whitespace-nowrap">{label}</span>
      <span className="font-body text-sm text-foreground text-right">{value}</span>
    </div>
  );
}

export default BookingRequest;
