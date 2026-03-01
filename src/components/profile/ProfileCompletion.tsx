import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, ChevronDown, ChevronUp, X, Sparkles } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/types/user-profile.types';
import { UserRole } from '@/types/user-profile.types';

/* ════════════════════════════════════════════════════════════════════════════
   Profile Completion Bar — backend-backed % with role-aware checklist
   Uses server-calculated profileCompletionPct, falls back to client-side
   ════════════════════════════════════════════════════════════════════════ */

interface ProfileCompletionProps {
  profile: UserProfile;
  className?: string;
}

interface CompletionItem {
  label: string;
  done: boolean;
  hint?: string;
}

function getCompletionItems(profile: UserProfile): CompletionItem[] {
  const isPhotographer = profile.role === UserRole.PHOTOGRAPHER;

  const common: CompletionItem[] = [
    { label: 'Name', done: !!profile.firstName && !!profile.lastName, hint: 'Add your full name' },
    { label: 'Bio', done: !!profile.bio && profile.bio.length > 10, hint: 'Write a bio (10+ chars)' },
    { label: 'Photo', done: !!profile.avatarUrl, hint: 'Upload a profile photo' },
    { label: 'Location', done: !!profile.location, hint: 'Set your location' },
    { label: 'Phone', done: !!profile.phone, hint: 'Add your phone number' },
    { label: 'Links', done: (profile.portfolioLinks?.length ?? 0) > 0, hint: 'Add a portfolio link' },
  ];

  const photographerExtras: CompletionItem[] = isPhotographer
    ? [
        { label: 'Specializations', done: (profile.specializations?.length ?? 0) > 0, hint: 'Add your photography specializations' },
        { label: 'Services', done: (profile.servicesOffered?.length ?? 0) > 0, hint: 'List the services you offer' },
        { label: 'Equipment', done: (profile.equipmentUsed?.length ?? 0) > 0, hint: 'List your gear' },
      ]
    : [];

  return [...common, ...photographerExtras];
}

export function ProfileCompletion({ profile, className }: ProfileCompletionProps) {
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const items = getCompletionItems(profile);
  const doneCount = items.filter((i) => i.done).length;

  // Prefer server-calculated percentage, fall back to local
  const pct = profile.profileCompletionPct ?? Math.round((doneCount / items.length) * 100);
  const isComplete = pct === 100;

  // Don't render if dismissed and complete
  if (dismissed && isComplete) return null;

  const incompleteItems = items.filter((i) => !i.done);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ delay: 0.25 }}
      className={cn(
        'rounded-xl border bg-card/60 backdrop-blur-sm overflow-hidden',
        isComplete
          ? 'border-emerald-500/30 bg-emerald-500/5'
          : 'border-border/50',
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 pb-0">
        <div className="flex items-center gap-2">
          {isComplete ? (
            <motion.div
              initial={{ rotate: -90, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
            </motion.div>
          ) : (
            <AlertCircle className="h-4 w-4 text-amber-500" />
          )}
          <span className="font-body text-sm font-medium text-foreground">
            {isComplete ? 'Profile Complete!' : 'Complete Your Profile'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <motion.span
            key={pct}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              'font-display text-sm font-bold tabular-nums',
              isComplete ? 'text-emerald-500' : pct >= 60 ? 'text-amber-500' : 'text-red-400'
            )}
          >
            {pct}%
          </motion.span>
          {isComplete && (
            <button
              onClick={() => setDismissed(true)}
              className="text-muted-foreground hover:text-foreground transition-colors p-0.5 rounded"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Progress bar with animated fill */}
      <div className="px-4 pt-2.5 pb-3">
        <div className="relative">
          <Progress
            value={pct}
            className={cn(
              'h-2',
              isComplete
                ? '[&>div]:bg-gradient-to-r [&>div]:from-emerald-500 [&>div]:to-emerald-400'
                : pct >= 60
                  ? '[&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-amber-400'
                  : '[&>div]:bg-gradient-to-r [&>div]:from-red-500 [&>div]:to-red-400'
            )}
          />
          {/* Shimmer effect on progress bar */}
          {!isComplete && (
            <div
              className="absolute top-0 left-0 h-full overflow-hidden rounded-full pointer-events-none"
              style={{ width: `${pct}%` }}
            >
              <div className="h-full w-[200%] animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>
          )}
        </div>

        {/* Summary line */}
        <div className="flex items-center justify-between mt-2">
          <span className="font-body text-[11px] text-muted-foreground">
            {doneCount}/{items.length} fields completed
          </span>
          {!isComplete && incompleteItems.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 font-body text-[11px] text-amber-500 hover:text-amber-400 transition-colors"
            >
              {expanded ? 'Hide' : 'Show'} details
              {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          )}
        </div>
      </div>

      {/* Expandable checklist */}
      <AnimatePresence>
        {expanded && !isComplete && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="border-t border-border/30 px-4 py-3">
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {items.map((item, idx) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center gap-1.5 group"
                    title={item.done ? `${item.label} — Done` : item.hint}
                  >
                    {item.done ? (
                      <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />
                    ) : (
                      <div className="h-3 w-3 rounded-full border border-muted-foreground/30 shrink-0" />
                    )}
                    <span
                      className={cn(
                        'font-body text-[11px] truncate',
                        item.done
                          ? 'text-foreground/70 line-through decoration-emerald-500/40'
                          : 'text-muted-foreground group-hover:text-foreground transition-colors'
                      )}
                    >
                      {item.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
