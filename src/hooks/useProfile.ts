import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userProfileService } from '@/services/user-profile.service';
import feedService from '@/services/feed.service';
import reelService from '@/services/reel.service';
import bookingService from '@/services/booking.service';
import type { UserProfile, UpdateProfileRequest } from '@/types/user-profile.types';
import type { FeedResponse } from '@/types/feed.types';
import type { ReelResponse } from '@/types/reel.types';
import type { BookingResponse } from '@/types/booking.types';
import { useToast } from '@/hooks/use-toast';

// ─── Profile ────────────────────────────────────────────────────────────────

export function useMyProfile() {
  return useQuery<UserProfile>({
    queryKey: ['profile', 'me'],
    queryFn: () => userProfileService.getMyProfile(),
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

export function useUserProfile(userId: string | undefined) {
  return useQuery<UserProfile>({
    queryKey: ['profile', userId],
    queryFn: () => userProfileService.getUserProfile(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// ─── Update Profile ─────────────────────────────────────────────────────────

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) =>
      userProfileService.updateMyProfile(data),
    onSuccess: (updated) => {
      queryClient.setQueryData(['profile', 'me'], updated);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      toast({ title: 'Profile updated', description: 'Your changes have been saved.' });
    },
    onError: (err: any) => {
      toast({
        title: 'Update failed',
        description: err.response?.data?.message || 'Something went wrong.',
        variant: 'destructive',
      });
    },
  });
}

// ─── User Posts ──────────────────────────────────────────────────────────────

export function useUserPosts(userId: number | undefined) {
  return useQuery<FeedResponse[]>({
    queryKey: ['posts', 'user', userId],
    queryFn: () => feedService.getUserPosts(userId!),
    enabled: !!userId,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

/**
 * Fetch user posts by email — bridges UUID↔Long ID gap between services.
 * Use this when you have a user_profile (UUID id) but need feed posts (Long user id).
 */
export function useUserPostsByEmail(email: string | undefined) {
  return useQuery<FeedResponse[]>({
    queryKey: ['posts', 'user-email', email],
    queryFn: () => feedService.getUserPostsByEmail(email!),
    enabled: !!email,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

// ─── User Reels ──────────────────────────────────────────────────────────────

export function useUserReels(photographerId: string | undefined) {
  return useQuery<ReelResponse[]>({
    queryKey: ['reels', 'user', photographerId],
    queryFn: () => reelService.getPhotographerReels(photographerId!),
    enabled: !!photographerId,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

// ─── Saved / Bookmarked Posts ────────────────────────────────────────────────

export function useSavedPosts(enabled: boolean) {
  return useQuery<FeedResponse[]>({
    queryKey: ['posts', 'saved'],
    queryFn: () => feedService.getBookmarkedPosts(),
    enabled,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

// ─── My Bookings (for Profile bookings tab) ──────────────────────────────────

export function useMyBookings(enabled: boolean) {
  return useQuery<BookingResponse[]>({
    queryKey: ['bookings', 'my'],
    queryFn: () => bookingService.getMyBookings(),
    enabled,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

// ─── Follow / Unfollow ──────────────────────────────────────────────────────

export function useFollowUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ userId }: { userId: string }) =>
      userProfileService.followUser(userId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
      toast({ title: 'Following', description: 'You are now following this photographer.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to follow.', variant: 'destructive' });
    },
  });
}

export function useUnfollowUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ userId }: { userId: string }) =>
      userProfileService.unfollowUser(userId),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['profile', 'me'] });
      toast({ title: 'Unfollowed', description: 'You have unfollowed this photographer.' });
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to unfollow.', variant: 'destructive' });
    },
  });
}
