import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  ExternalLink,
  Settings,
  LogOut,
  UserPlus,
  UserMinus,
  Loader2,
  Camera,
  Mail,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { UserProfile } from '@/types/user-profile.types';
import { cn } from '@/lib/utils';

/* ────────────────────────────────────────────────────────────────────────── */

interface ProfileHeroProps {
  profile: UserProfile;
  isOwn: boolean;
  followLoading?: boolean;
  postsCount: number;
  reelsCount: number;
  onEdit?: () => void;
  onFollow?: () => void;
  onUnfollow?: () => void;
  onLogout?: () => void;
  onSettings?: () => void;
  onContact?: () => void;
}

export function ProfileHero({
  profile,
  isOwn,
  followLoading = false,
  postsCount,
  reelsCount,
  onEdit,
  onFollow,
  onUnfollow,
  onLogout,
  onSettings,
  onContact,
}: ProfileHeroProps) {
  const displayName = `${profile.firstName} ${profile.lastName}`;
  const handle = profile.username || profile.email?.split('@')[0];
  const initials =
    `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || 'P';

  const stats = [
    { label: 'Portfolio', value: profile.postsCount ?? postsCount },
    { label: 'Reels', value: profile.reelsCount ?? reelsCount },
    { label: 'Followers', value: profile.followersCount ?? 0 },
    { label: 'Following', value: profile.followingCount ?? 0 },
  ];

  return (
    <section className="relative">
      {/* ── Cover gradient ── */}
      <div className="h-48 w-full bg-gradient-to-br from-primary/20 via-primary/10 to-background sm:h-64 md:h-72" />

      <div className="container mx-auto max-w-5xl px-4">
        {/* ── Avatar + identity row ── */}
        <div className="-mt-16 flex flex-col items-center gap-5 sm:flex-row sm:items-end sm:gap-8">
          {/* Avatar */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
          >
            <Avatar className="h-32 w-32 ring-4 ring-background sm:h-36 sm:w-36 shadow-xl">
              <AvatarImage
                src={profile.avatarUrl}
                alt={displayName}
                className="object-cover"
              />
              <AvatarFallback className="bg-gradient-to-br from-primary/80 to-primary text-primary-foreground font-display text-3xl sm:text-4xl">
                {initials}
              </AvatarFallback>
            </Avatar>
          </motion.div>

          {/* Name / handle / location / specializations */}
          <motion.div
            className="flex-1 text-center sm:text-left pb-2"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {displayName}
            </h1>
            <p className="font-body text-sm text-muted-foreground mt-0.5">@{handle}</p>

            {profile.location && (
              <p className="mt-1.5 flex items-center justify-center gap-1 text-sm text-muted-foreground sm:justify-start">
                <MapPin className="h-3.5 w-3.5" />
                {profile.location}
              </p>
            )}

            {/* Specialization tags */}
            {profile.specializations && profile.specializations.length > 0 && (
              <div className="mt-2.5 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                {profile.specializations.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="font-body text-[11px] capitalize px-2.5 py-0.5"
                  >
                    {tag.replace(/_/g, ' ').toLowerCase()}
                  </Badge>
                ))}
              </div>
            )}
          </motion.div>

          {/* Action buttons */}
          <motion.div
            className="flex flex-wrap items-center justify-center gap-2 pb-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {isOwn ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onEdit}
                  className="font-body h-9 rounded-lg px-5 text-sm"
                >
                  Edit Profile
                </Button>
                {onSettings && (
                  <Button variant="ghost" size="icon" onClick={onSettings} className="h-9 w-9">
                    <Settings className="h-4 w-4" />
                  </Button>
                )}
                {onLogout && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={onLogout}
                    className="h-9 w-9 text-muted-foreground hover:text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                )}
              </>
            ) : (
              <>
                <Button
                  variant={profile.isFollowing ? 'outline' : 'default'}
                  size="sm"
                  disabled={followLoading}
                  onClick={profile.isFollowing ? onUnfollow : onFollow}
                  className={cn(
                    'font-body h-9 rounded-lg px-5 text-sm min-w-[110px]',
                    !profile.isFollowing &&
                      'bg-primary text-primary-foreground hover:bg-primary/90'
                  )}
                >
                  {followLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : profile.isFollowing ? (
                    <>
                      <UserMinus className="mr-1.5 h-3.5 w-3.5" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                      Follow
                    </>
                  )}
                </Button>
                {onContact && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onContact}
                    className="font-body h-9 rounded-lg px-5 text-sm"
                  >
                    <Mail className="mr-1.5 h-3.5 w-3.5" />
                    Hire Me
                  </Button>
                )}
              </>
            )}
          </motion.div>
        </div>

        {/* ── Stats bar ── */}
        <motion.div
          className="mt-6 flex justify-center gap-8 border-b border-border pb-5 sm:justify-start sm:gap-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
        >
          {stats.map((s, i) => (
            <div key={s.label} className="flex flex-col items-center gap-0.5 sm:items-start">
              <span className="font-body text-lg font-bold text-foreground">
                {formatCount(s.value)}
              </span>
              <span className="font-body text-xs text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </motion.div>

        {/* ── Bio + links ── */}
        <motion.div
          className="mt-5 max-w-2xl space-y-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {profile.bio && (
            <p className="font-body text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
              {profile.bio}
            </p>
          )}

          {/* Links */}
          {profile.portfolioLinks && profile.portfolioLinks.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {profile.portfolioLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.startsWith('http') ? link : `https://${link}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-body text-sm font-medium text-primary hover:underline transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  {link.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')}
                </a>
              ))}
            </div>
          )}

          {/* Services offered */}
          {profile.servicesOffered && profile.servicesOffered.length > 0 && (
            <div className="pt-1">
              <p className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Services
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.servicesOffered.map((s) => (
                  <Badge key={s} variant="outline" className="font-body text-[11px] px-2.5 py-0.5">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Equipment */}
          {profile.equipmentUsed && profile.equipmentUsed.length > 0 && (
            <div className="pt-1">
              <p className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Gear
              </p>
              <p className="font-body text-xs text-muted-foreground">
                {profile.equipmentUsed.join(' · ')}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

/* ── helpers ── */

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toString();
}
