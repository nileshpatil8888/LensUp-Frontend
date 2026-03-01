import { motion } from 'framer-motion';
import { Camera, Film, Users, UserPlus, CalendarCheck, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { OdometerNumber } from './OdometerNumber';

/* ════════════════════════════════════════════════════════════════════════════
   ProfileStats — Camera-display-style stat cards
   Premium photography-themed stat panels with odometer counter animation
   ════════════════════════════════════════════════════════════════════════ */

interface StatItem {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  accent?: string;
}

interface ProfileStatsProps {
  stats: StatItem[];
  className?: string;
  variant?: 'photographer' | 'user';
}

export function ProfileStats({ stats, className, variant = 'photographer' }: ProfileStatsProps) {
  return (
    <div className={cn('grid gap-3', className)}>
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
          className={cn(
            'group relative overflow-hidden rounded-xl border transition-all duration-300',
            'bg-card/60 backdrop-blur-sm border-border/50',
            'hover:border-amber-500/30 hover:shadow-lg hover:shadow-amber-500/5',
            'hover:scale-[1.02]'
          )}
        >
          {/* Glass morphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/[0.03] to-transparent pointer-events-none" />

          <div className="relative p-4 flex items-center gap-4">
            {/* Icon container — camera display panel style */}
            <div
              className={cn(
                'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg',
                'bg-amber-500/10 text-amber-500',
                'group-hover:bg-amber-500/15 transition-colors duration-300'
              )}
            >
              {stat.icon}
            </div>

            <div className="flex-1 min-w-0">
              <p className="font-display text-xl font-bold text-foreground leading-none">
                <OdometerNumber
                  value={typeof stat.value === 'number' ? stat.value : parseInt(stat.value as string) || 0}
                  className="tabular-nums"
                />
              </p>
              <p className="font-body text-[11px] text-muted-foreground mt-0.5 uppercase tracking-wider">
                {stat.label}
              </p>
            </div>

            {/* Subtle camera shutter accent line */}
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ── Prebuilt stat builders ── */

export function buildPhotographerStats(data: {
  postsCount: number;
  reelsCount: number;
  followersCount: number;
  followingCount: number;
  bookingsCount?: number;
}): StatItem[] {
  return [
    { label: 'Portfolio', value: data.postsCount, icon: <Camera className="h-5 w-5" /> },
    { label: 'Reels', value: data.reelsCount, icon: <Film className="h-5 w-5" /> },
    { label: 'Followers', value: data.followersCount, icon: <Users className="h-5 w-5" /> },
    { label: 'Following', value: data.followingCount, icon: <UserPlus className="h-5 w-5" /> },
    ...(data.bookingsCount !== undefined
      ? [{ label: 'Bookings', value: data.bookingsCount, icon: <CalendarCheck className="h-5 w-5" /> }]
      : []),
  ];
}

export function buildUserStats(data: {
  followersCount: number;
  followingCount: number;
  savedCount?: number;
  likedCount?: number;
}): StatItem[] {
  return [
    { label: 'Followers', value: data.followersCount, icon: <Users className="h-5 w-5" /> },
    { label: 'Following', value: data.followingCount, icon: <UserPlus className="h-5 w-5" /> },
    ...(data.savedCount !== undefined
      ? [{ label: 'Saved', value: data.savedCount, icon: <Heart className="h-5 w-5" /> }]
      : []),
  ];
}
