import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck, Star, IndianRupee, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PhotographerCardResponse } from '@/types/photographer.types';

/* ════════════════════════════════════════════════════════════════════════════
   BookingCTA — Sticky mobile‑optimised Booking call‑to‑action
   Shows pricing, rating, and a prominent "Book Now" button
   ════════════════════════════════════════════════════════════════════════ */

interface BookingCTAProps {
  photographer?: PhotographerCardResponse | null;
  isLoading?: boolean;
  onBookNow: () => void;
  className?: string;
}

export function BookingCTA({ photographer, isLoading, onBookNow, className }: BookingCTAProps) {
  const hasPrice = photographer && photographer.startingPrice > 0;
  const hasRating = photographer && photographer.rating > 0;

  return (
    <>
      {/* ── Desktop inline CTA card ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className={cn(
          'hidden sm:block rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-5',
          className
        )}
      >
        <div className="flex items-center justify-between gap-4">
          {/* Left — pricing + rating */}
          <div className="flex-1 min-w-0">
            <p className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Book a Session
            </p>

            <div className="flex items-center gap-4">
              {/* Pricing chip */}
              {isLoading ? (
                <div className="h-7 w-28 animate-pulse rounded-lg bg-muted/50" />
              ) : hasPrice ? (
                <div className="flex items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 py-1.5">
                  <IndianRupee className="h-3.5 w-3.5 text-amber-500" />
                  <span className="font-display text-sm font-bold text-amber-500">
                    {formatPrice(photographer!.startingPrice)}
                  </span>
                  {photographer!.maxPrice > photographer!.startingPrice && (
                    <span className="font-body text-[11px] text-amber-500/70">
                      – {formatPrice(photographer!.maxPrice)}
                    </span>
                  )}
                </div>
              ) : null}

              {/* Rating */}
              {!isLoading && hasRating && (
                <div className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                  <span className="font-body text-sm font-medium text-foreground">
                    {photographer!.rating.toFixed(1)}
                  </span>
                  {photographer!.totalReviews > 0 && (
                    <span className="font-body text-[11px] text-muted-foreground">
                      ({photographer!.totalReviews} reviews)
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right — Book Now */}
          <Button
            onClick={onBookNow}
            className="h-10 rounded-lg px-6 font-body text-sm font-semibold bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-500 hover:to-amber-400 shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/30 hover:scale-[1.02]"
          >
            <CalendarCheck className="mr-1.5 h-4 w-4" />
            Book Now
          </Button>
        </div>
      </motion.div>

      {/* ── Mobile sticky bottom bar ─────────────────────────────────────── */}
      <AnimatePresence>
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-50 sm:hidden"
        >
          <div className="border-t border-border/50 bg-background/95 backdrop-blur-lg px-4 py-3 safe-area-bottom">
            <div className="flex items-center gap-3">
              {/* Price info — compact */}
              <div className="flex-1 min-w-0">
                {isLoading ? (
                  <div className="h-5 w-20 animate-pulse rounded bg-muted/50" />
                ) : hasPrice ? (
                  <div className="flex items-center gap-1">
                    <IndianRupee className="h-3.5 w-3.5 text-amber-500" />
                    <span className="font-display text-base font-bold text-foreground">
                      {formatPrice(photographer!.startingPrice)}
                    </span>
                    <span className="font-body text-[10px] text-muted-foreground ml-0.5">
                      onwards
                    </span>
                  </div>
                ) : (
                  <span className="font-body text-xs text-muted-foreground">
                    Contact for pricing
                  </span>
                )}

                {!isLoading && hasRating && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star className="h-3 w-3 text-amber-400 fill-amber-400" />
                    <span className="font-body text-[11px] text-muted-foreground">
                      {photographer!.rating.toFixed(1)} ({photographer!.totalReviews})
                    </span>
                  </div>
                )}
              </div>

              {/* Book button */}
              <Button
                onClick={onBookNow}
                className="h-11 rounded-xl px-8 font-body text-sm font-bold bg-gradient-to-r from-amber-600 to-amber-500 text-white shadow-lg shadow-amber-500/25"
              >
                <CalendarCheck className="mr-1.5 h-4 w-4" />
                Book Now
              </Button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}

/* ── Helpers ── */

function formatPrice(price: number): string {
  if (price >= 100_000) return `${(price / 100_000).toFixed(price % 100_000 === 0 ? 0 : 1)}L`;
  if (price >= 1_000) return `${(price / 1_000).toFixed(price % 1_000 === 0 ? 0 : 1)}K`;
  return price.toLocaleString('en-IN');
}
