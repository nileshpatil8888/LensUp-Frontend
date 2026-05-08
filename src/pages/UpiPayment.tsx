import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Clock, Copy, Smartphone, AlertTriangle,
  RefreshCw, IndianRupee, QrCode, Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import bookingService from "@/services/booking.service";
import { InitiateBookingResponse } from "@/types/booking.types";
import { createLogger } from "@/lib/logger";

const log = createLogger("UpiPayment");

/* ─── Constants ──────────────────────────────────────────────────── */

const PAYMENT_WINDOW_MS = 30 * 60 * 1000; // 30 minutes in ms
const UTR_REGEX = /^[A-Za-z0-9]{12,22}$/;

type StoredInitiateBookingResponse = InitiateBookingResponse & { _savedAt?: number };

/* ─── UPI App icons (inline SVG data URIs for reliability) ─────── */
const UPI_APPS = [
  { name: "GPay",     icon: "https://upload.wikimedia.org/wikipedia/commons/f/f2/Google_Pay_Logo.svg" },
  { name: "PhonePe",  icon: "https://upload.wikimedia.org/wikipedia/commons/7/71/PhonePe_Logo.svg" },
  { name: "Paytm",    icon: "https://upload.wikimedia.org/wikipedia/commons/4/42/Paytm_logo.png" },
  { name: "BHIM",     icon: "https://upload.wikimedia.org/wikipedia/commons/6/68/BHIM_SVG_logo.svg" },
] as const;

/* ─── Countdown hook ─────────────────────────────────────────────── */
function parseExpiryTimestamp(rawValue: string | undefined): number | null {
  if (!rawValue) return null;

  const parsedLocal = Date.parse(rawValue);
  const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/.test(rawValue);
  const parsedUtc = hasTimezone ? Number.NaN : Date.parse(`${rawValue}Z`);

  const localValid = Number.isFinite(parsedLocal);
  const utcValid = Number.isFinite(parsedUtc);

  if (localValid && utcValid) {
    const now = Date.now();
    // Prefer the future interpretation when one parse incorrectly lands in the past.
    if (parsedLocal <= now && parsedUtc > now) return parsedUtc;
    if (parsedUtc <= now && parsedLocal > now) return parsedLocal;
    return Math.max(parsedLocal, parsedUtc);
  }

  if (localValid) return parsedLocal;
  if (utcValid) return parsedUtc;
  return null;
}

function useCountdown(expiresAtMs: number | null) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!expiresAtMs) return;

    const tick = () => {
      const diff = expiresAtMs - Date.now();
      setRemaining(Math.max(0, diff));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAtMs]);

  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  const expired = remaining === 0 && expiresAtMs !== null;
  const isUrgent = remaining < 5 * 60 * 1000 && remaining > 0; // < 5 min

  return { mins, secs, expired, isUrgent, remaining };
}

/* ─── Main Page ──────────────────────────────────────────────────── */

const UpiPayment = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Data passed via sessionStorage (set by BookingRequest page)
  const [paymentData, setPaymentData] = useState<StoredInitiateBookingResponse | null>(null);
  const [loadError, setLoadError] = useState(false);

  // UTR form state
  const [utr, setUtr] = useState("");
  const [utrError, setUtrError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const parsedExpiry = parseExpiryTimestamp(paymentData?.expiresAt);
  const fallbackExpiry = paymentData?._savedAt ? paymentData._savedAt + PAYMENT_WINDOW_MS : null;
  const effectiveExpiryMs = parsedExpiry ?? fallbackExpiry;
  const { mins, secs, expired, isUrgent } = useCountdown(effectiveExpiryMs);

  // ── Load payment data from sessionStorage ───────────────────────
  useEffect(() => {
    if (!bookingId) { setLoadError(true); return; }
    try {
      const raw = sessionStorage.getItem(`upi_payment_${bookingId}`);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredInitiateBookingResponse;
        if (!parsed._savedAt) {
          parsed._savedAt = Date.now();
        }
        setPaymentData(parsed);
      } else {
        setLoadError(true);
        log.warn("No payment data found in sessionStorage for bookingId", bookingId);
      }
    } catch (err) {
      setLoadError(true);
      log.error("Failed to parse payment data", err);
    }
  }, [bookingId]);

  // ── Copy UPI ID to clipboard ────────────────────────────────────
  const copyUpiId = useCallback(() => {
    if (!paymentData?.maskedUpiId) return;
    // We only copy the masked version — full UPI ID is never sent to client
    navigator.clipboard.writeText(paymentData.maskedUpiId).then(() => {
      toast({ title: "UPI ID copied", description: paymentData.maskedUpiId });
    }).catch(() => {
      toast({ title: "Copy failed", description: "Please copy manually", variant: "destructive" });
    });
  }, [paymentData, toast]);

  // ── UTR validation ──────────────────────────────────────────────
  const validateUtr = (val: string): string => {
    if (!val) return "UTR is required";
    if (!UTR_REGEX.test(val)) return "UTR must be 12–22 alphanumeric characters (no spaces)";
    return "";
  };

  const handleUtrChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\s/g, "").toUpperCase();
    setUtr(val);
    if (utrError) setUtrError(validateUtr(val));
  };

  // ── Submit UTR ──────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateUtr(utr);
    if (err) { setUtrError(err); inputRef.current?.focus(); return; }
    if (!bookingId) return;

    setSubmitting(true);
    try {
      await bookingService.submitUtr(bookingId, utr);
      setSubmitted(true);
      // Clean up sessionStorage — payment data no longer needed
      sessionStorage.removeItem(`upi_payment_${bookingId}`);
      log.info("UTR submitted successfully", { bookingId });
    } catch (error: unknown) {
      const msg = (error as { response?: { data?: { error?: { message?: string } } } })
        ?.response?.data?.error?.message || "Failed to submit. Please try again.";
      setUtrError(msg);
      toast({ title: "Submission failed", description: msg, variant: "destructive" });
      log.error("UTR submission failed", error);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Deep link for mobile ────────────────────────────────────────
  const openUpiApp = () => {
    if (paymentData?.upiLink) {
      window.location.href = paymentData.upiLink;
    }
  };

  // ── Error state ─────────────────────────────────────────────────
  if (loadError) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
          <div className="max-w-md text-center space-y-4">
            <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
            <h2 className="font-display text-xl font-bold text-foreground">Payment session not found</h2>
            <p className="font-body text-sm text-muted-foreground">
              This payment link has expired or was accessed from an unsupported context.
            </p>
            <Button onClick={() => navigate("/bookings")}>View My Bookings</Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!paymentData) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center bg-background">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </>
    );
  }

  // ── Success state ───────────────────────────────────────────────
  if (submitted) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen flex items-center justify-center p-6 bg-background">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full text-center space-y-6"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 className="h-10 w-10 text-green-600" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-foreground">Payment Under Review</h2>
              <p className="font-body text-sm text-muted-foreground">
                Your payment reference has been submitted. Our team typically verifies within 2–4 hours.
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4 text-left space-y-2">
              <p className="font-body text-xs text-muted-foreground uppercase tracking-wide">Booking Reference</p>
              <p className="font-mono text-sm font-semibold text-foreground">{bookingId?.toUpperCase()}</p>
            </div>
            <p className="font-body text-xs text-muted-foreground">
              You'll receive an email when your booking is confirmed. Check your inbox at{" "}
              <span className="font-semibold">{paymentData.photographerName}'s profile</span> for any updates.
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => navigate("/bookings")}>View My Bookings</Button>
              <Button variant="outline" onClick={() => navigate("/Home")}>Go Home</Button>
            </div>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  // ── Main Payment UI ─────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background py-8 px-4">
        <div className="mx-auto max-w-lg space-y-6">

          {/* Header */}
          <div className="text-center space-y-1">
            <h1 className="font-display text-2xl font-bold text-foreground">Complete Your Payment</h1>
            <p className="font-body text-sm text-muted-foreground">
              Scan the QR code with any UPI app to pay
            </p>
          </div>

          {/* Countdown Timer */}
          <motion.div
            className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 ${
              expired
                ? "border-red-300 bg-red-50 dark:bg-red-900/20"
                : isUrgent
                ? "border-amber-300 bg-amber-50 dark:bg-amber-900/20"
                : "border-border bg-card"
            }`}
            animate={isUrgent && !expired ? { scale: [1, 1.01, 1] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            <Clock className={`h-4 w-4 ${expired ? "text-red-500" : isUrgent ? "text-amber-500" : "text-muted-foreground"}`} />
            {expired ? (
              <span className="font-body text-sm font-semibold text-red-600">Payment window expired</span>
            ) : (
              <span className={`font-mono text-sm font-semibold ${isUrgent ? "text-amber-600" : "text-foreground"}`}>
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")} remaining
              </span>
            )}
          </motion.div>

          {/* Booking Summary */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-body text-sm text-muted-foreground">{paymentData.serviceType}</span>
              <Badge variant="secondary">{paymentData.eventDate}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-body text-xs text-muted-foreground">{paymentData.location}</span>
              <span className="font-body text-xs text-muted-foreground">
                {paymentData.startTime} – {paymentData.endTime}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2 mt-2">
              <span className="font-body text-sm font-medium text-foreground">Amount to pay</span>
              <span className="font-display text-xl font-bold text-primary flex items-center gap-1">
                <IndianRupee className="h-5 w-5" />
                {Number(paymentData.amount).toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {/* QR Code Card */}
          <div className="rounded-xl border border-border bg-card p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <QrCode className="h-4 w-4" />
              <span className="font-body text-xs uppercase tracking-wide">Scan with any UPI app</span>
            </div>

            {/* QR Image */}
            <div className="flex justify-center">
              <div className="rounded-xl border-4 border-primary/10 p-2 bg-white">
                <img
                  src={paymentData.qrCodeBase64}
                  alt="UPI QR Code"
                  width={220}
                  height={220}
                  className="block"
                  draggable={false}
                />
              </div>
            </div>

            {/* UPI Apps Row */}
            <div className="space-y-2">
              <p className="font-body text-xs text-muted-foreground">Supported UPI apps</p>
              <div className="flex items-center justify-center gap-4">
                {UPI_APPS.map((app) => (
                  <div key={app.name} className="flex flex-col items-center gap-1">
                    <div className="h-10 w-10 rounded-lg border border-border bg-background flex items-center justify-center overflow-hidden">
                      <img
                        src={app.icon}
                        alt={app.name}
                        className="h-8 w-8 object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                    </div>
                    <span className="font-body text-[10px] text-muted-foreground">{app.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* UPI ID for manual entry */}
            <div className="flex items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-2">
              <span className="font-mono text-sm text-foreground">{paymentData.maskedUpiId}</span>
              <button
                type="button"
                onClick={copyUpiId}
                className="text-primary hover:text-primary/80 transition-colors"
                aria-label="Copy UPI ID"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="font-body text-xs text-muted-foreground">
              Or enter this UPI ID manually in your app
            </p>

            {/* Mobile deep-link button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openUpiApp}
              className="w-full gap-2"
            >
              <Smartphone className="h-4 w-4" />
              Open in UPI App (mobile)
            </Button>
          </div>

          {/* UTR Submission Form */}
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-foreground">
                After paying, enter your UTR
              </h2>
              <p className="font-body text-xs text-muted-foreground">
                Find your 12-digit UTR (UPI Transaction Reference) in your UPI app's transaction history.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="utr" className="font-body text-sm">
                  UTR / Transaction ID
                </Label>
                <Input
                  id="utr"
                  ref={inputRef}
                  type="text"
                  inputMode="text"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="e.g. 407315892345"
                  value={utr}
                  onChange={handleUtrChange}
                  maxLength={22}
                  disabled={submitting || expired}
                  className={`font-mono tracking-wider ${utrError ? "border-red-400 focus-visible:ring-red-400" : ""}`}
                  aria-invalid={!!utrError}
                  aria-describedby={utrError ? "utr-error" : undefined}
                />
                <AnimatePresence>
                  {utrError && (
                    <motion.p
                      id="utr-error"
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="font-body text-xs text-red-500"
                    >
                      {utrError}
                    </motion.p>
                  )}
                </AnimatePresence>
                <p className="font-body text-xs text-muted-foreground">
                  {utr.length}/22 characters · alphanumeric only
                </p>
              </div>

              <Button
                type="submit"
                className="w-full gap-2"
                disabled={submitting || expired || !utr}
              >
                {submitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    I have paid — Submit UTR
                  </>
                )}
              </Button>
            </form>

            {expired && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 p-3">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                <p className="font-body text-xs text-red-600">
                  Your payment window has expired. Please{" "}
                  <button
                    onClick={() => navigate(-1)}
                    className="underline font-semibold"
                  >
                    start a new booking
                  </button>.
                </p>
              </div>
            )}
          </div>

          {/* Trust / Security note */}
          <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 px-4 py-3">
            <Shield className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <p className="font-body text-xs text-muted-foreground">
              Your payment goes directly to the merchant's UPI account. LensUp never stores your
              banking details. The UTR is used only for payment verification.
            </p>
          </div>

        </div>
      </main>
      <Footer />
    </>
  );
};

export default UpiPayment;
