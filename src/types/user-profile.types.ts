export enum UserRole {
  CLIENT = 'CLIENT',
  PHOTOGRAPHER = 'PHOTOGRAPHER',
}

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username?: string;
  phone?: string;
  avatarUrl?: string;
  bio?: string;
  role: UserRole;
  location?: string;
  specializations?: string[];
  servicesOffered?: string[];
  equipmentUsed?: string[];
  createdAt: string;
  updatedAt: string;
  portfolioLinks?: string[];
  followersCount?: number;
  followingCount?: number;
  postsCount?: number;
  reelsCount?: number;
  isFollowing?: boolean;
  isVerified?: boolean;
  profileCompletionPct?: number;
}

export interface UpdateProfileRequest {
  firstName?: string;
  lastName?: string;
  username?: string;
  phone?: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  specializations?: string[];
  servicesOffered?: string[];
  equipmentUsed?: string[];
  portfolioLinks?: string[];
}

// Follow-related types
export interface FollowerResponse {
  userId: string;
  userProfile: UserProfile;
}

export interface FollowingResponse {
  userId: string;
  userProfile: UserProfile;
}
