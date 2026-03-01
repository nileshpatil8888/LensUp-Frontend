import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  ExternalLink,
  UserPlus,
  UserMinus,
  Loader2,
  Mail,
  CalendarCheck,
  BadgeCheck,
  Instagram,
  Globe,
  Edit3,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProfilePhotoUploader } from '@/components/profile/ProfilePhotoUploader';
import { cn } from '@/lib/utils';
import type { UserProfile } from '@/types/user-profile.types';
import { UserRole } from '@/types/user-profile.types';

/* ════════════════════════════════════════════════════════════════════════════
   ProfileHeader — Premium photography-themed header with cover + avatar
   ════════════════════════════════════════════════════════════════════════ */

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwn: boolean;
  followLoading?: boolean;
  onEdit?: () => void;
  onFollow?: () => void;
  onUnfollow?: () => void;
  onContact?: () => void;
  onBookNow?: () => void;
  onPhotoChange?: (url: string | null) => void;
}

export function ProfileHeader({
  profile,
  isOwn,
  followLoading = false,
  onEdit,
  onFollow,
  onUnfollow,
  onContact,
  onBookNow,
  onPhotoChange,
}: ProfileHeaderProps) {
  const displayName = `${profile.firstName} ${profile.lastName}`;
  const handle = profile.username || profile.email?.split('@')[0];
  const initials =
    `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase() || 'U';
  const isPhotographer = profile.role === UserRole.PHOTOGRAPHER;

  return (
    <section className="relative">
      {/* ── Cover banner — lens bokeh gradient ── */}
      <div className="relative h-56 w-full overflow-hidden sm:h-72 md:h-80">
        {/* Background layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950" />
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_50%_50%_at_25%_60%,_rgba(180,120,40,0.4),_transparent),_radial-gradient(ellipse_40%_40%_at_75%_30%,_rgba(180,80,20,0.3),_transparent)]" />

        {/* Lens texture overlay */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, transparent 30%, rgba(255,255,255,0.1) 70%, transparent 71%)`,
          backgroundSize: '8px 8px',
        }} />

        {/* Glass morphism bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="container mx-auto max-w-5xl px-4">
        {/* ── Avatar row — overlaps cover ── */}
        <div className="-mt-20 flex flex-col items-center gap-5 sm:-mt-24 sm:flex-row sm:items-end sm:gap-8">
          {/* Avatar with upload */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="z-10"
          >
            <ProfilePhotoUploader
              currentUrl={profile.avatarUrl}
              initials={initials}
              size="xl"
              editable={isOwn}
              onPhotoChange={onPhotoChange}
            />
          </motion.div>

          {/* Identity */}
          <motion.div
            className="flex-1 text-center sm:text-left pb-2 z-10"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {displayName}
              </h1>
              {/* Verified badge — admin-controlled */}
              {profile.isVerified && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                  title="Verified photographer"
                >
                  <BadgeCheck className="h-5 w-5 text-amber-500 fill-amber-500/20" />
                </motion.div>
              )}
            </div>

            <p className="font-body text-sm text-muted-foreground mt-0.5">@{handle}</p>

            {profile.location && (
              <p className="mt-1.5 flex items-center justify-center gap-1 text-sm text-muted-foreground sm:justify-start">
                <MapPin className="h-3.5 w-3.5 text-amber-500/70" />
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
                    className="font-body text-[11px] capitalize px-2.5 py-0.5 bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/15"
                  >
                    {tag.replace(/_/g, ' ').toLowerCase()}
                  </Badge>
                ))}
              </div>
            )}
          </motion.div>

          {/* Action buttons */}
          <motion.div
            className="flex flex-wrap items-center justify-center gap-2 pb-4 z-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {isOwn ? (
              <Button
                variant="outline"
                size="sm"
                onClick={onEdit}
                className="font-body h-9 rounded-lg px-5 text-sm border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/50 transition-all"
              >
                <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                Edit Profile
              </Button>
            ) : (
              <>
                <Button
                  variant={profile.isFollowing ? 'outline' : 'default'}
                  size="sm"
                  disabled={followLoading}
                  onClick={profile.isFollowing ? onUnfollow : onFollow}
                  className={cn(
                    'font-body h-9 rounded-lg px-5 text-sm min-w-[110px] transition-all',
                    !profile.isFollowing &&
                      'bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-500 hover:to-amber-400 shadow-md shadow-amber-500/20'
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

                {isPhotographer && onBookNow && (
                  <Button
                    size="sm"
                    onClick={onBookNow}
                    className="font-body h-9 rounded-lg px-5 text-sm bg-gradient-to-r from-amber-600 to-amber-500 text-white hover:from-amber-500 hover:to-amber-400 shadow-md shadow-amber-500/20"
                  >
                    <CalendarCheck className="mr-1.5 h-3.5 w-3.5" />
                    Book Now
                  </Button>
                )}

                {onContact && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onContact}
                    className="font-body h-9 rounded-lg px-5 text-sm border-border/50 hover:border-amber-500/30"
                  >
                    <Mail className="mr-1.5 h-3.5 w-3.5" />
                    Message
                  </Button>
                )}
              </>
            )}
          </motion.div>
        </div>

        {/* ── Bio + links section ── */}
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

          {/* Social / portfolio links */}
          {profile.portfolioLinks && profile.portfolioLinks.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {profile.portfolioLinks.map((link, i) => {
                const isInsta = link.includes('instagram');
                const Icon = isInsta ? Instagram : link.includes('http') ? Globe : ExternalLink;
                return (
                  <a
                    key={i}
                    href={link.startsWith('http') ? link : `https://${link}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-body text-sm font-medium text-amber-500 hover:text-amber-400 transition-colors"
                  >
                    <Icon className="h-3 w-3" />
                    {link.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')}
                  </a>
                );
              })}
            </div>
          )}

          {/* Services */}
          {profile.servicesOffered && profile.servicesOffered.length > 0 && (
            <div className="pt-1">
              <p className="font-body text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Services
              </p>
              <div className="flex flex-wrap gap-1.5">
                {profile.servicesOffered.map((s) => (
                  <Badge
                    key={s}
                    variant="outline"
                    className="font-body text-[11px] px-2.5 py-0.5 border-border/50"
                  >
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
