// Reel Types - matching backend DTOs

export interface ReelResponse {
  id: string; // UUID
  mediaUrl: string;
  caption?: string;
  photographerId?: string; // UUID
  photographerName: string;
  photographerProfilePic?: string;
  audioName?: string;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  saveCount: number;
  viewCount: number;
  createdAt?: string;
  isLiked?: boolean;
  isSaved?: boolean;
}

export interface CreateReelRequest {
  photographerId: string; // UUID
  mediaUrl: string;
  caption?: string;
  audioName?: string;
  photographerName?: string;
  photographerProfilePic?: string;
}

export interface CommentRequest {
  userId?: string; // optional — server derives from JWT
  username: string;
  comment: string;
}

export interface Comment {
  id: string; // UUID in response but might be null
  reelId?: string; // UUID
  userId: string; // UUID
  username: string;
  comment: string;
  createdAt: string;
}

// Extended type for UI state
export interface ReelWithState extends ReelResponse {
  isLiked?: boolean;
  isSaved?: boolean;
  isFollowing?: boolean;
}
