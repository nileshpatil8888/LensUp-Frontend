import apiClient from '@/lib/api-client';
import type { UserProfile, UpdateProfileRequest } from '@/types/user-profile.types';

export const userProfileService = {
  // Get current user's profile
  getMyProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>('/api/users/me');
    return response.data;
  },

  // Get user profile by ID
  getUserProfile: async (userId: string): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>(`/api/users/${userId}`);
    return response.data;
  },

  // Get user profile by email
  getUserByEmail: async (email: string): Promise<UserProfile> => {
    const response = await apiClient.get<UserProfile>(`/api/users/email/${email}`);
    return response.data;
  },

  // Update current user's profile
  updateMyProfile: async (request: UpdateProfileRequest): Promise<UserProfile> => {
    const response = await apiClient.put<UserProfile>('/api/users/me', request);
    return response.data;
  },

  // Delete current user's profile
  deleteMyProfile: async (): Promise<void> => {
    await apiClient.delete('/api/users/me');
  },

  // Follow a photographer by photographer UUID (resolves user_profiles UUID server-side)
  followUser: async (photographerId: string): Promise<void> => {
    await apiClient.post(`/api/photographers/${photographerId}/follow`);
  },

  // Unfollow a photographer by photographer UUID
  unfollowUser: async (photographerId: string): Promise<void> => {
    await apiClient.delete(`/api/photographers/${photographerId}/follow`);
  },

  // Get followers list
  getFollowers: async (userId: string): Promise<UserProfile[]> => {
    const response = await apiClient.get<UserProfile[]>(`/api/users/${userId}/followers`);
    return response.data;
  },

  // Check whether the currently-authenticated user follows a photographer (O(1))
  isFollowingUser: async (photographerId: string): Promise<{ isFollowing: boolean }> => {
    const response = await apiClient.get<{ isFollowing: boolean }>(`/api/photographers/${photographerId}/follow-status`);
    return response.data;
  },

  // Get following list
  getFollowing: async (userId: string): Promise<UserProfile[]> => {
    const response = await apiClient.get<UserProfile[]>(`/api/users/${userId}/following`);
    return response.data;
  },
};
