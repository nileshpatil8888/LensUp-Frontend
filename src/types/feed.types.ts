// Feed Types - matching backend DTOs

export interface UserDto {
  id: number; // Changed from string to number (Long in backend)
  name: string;
  profileImage?: string;
  email?: string;
}

export interface FeedPost {
  postId: number; // Changed from string to number (Long in backend)
  user: UserDto;
  imageUrl: string;
  caption?: string;
  price?: number;
  category?: string;
  likes: number;
  comments: number;
  shares?: number;
  createdAt: string;
  isLiked?: boolean;
  isBookmarked?: boolean;
}

export interface FeedResponse extends FeedPost {}

// Paginated feed response from backend
export interface PaginatedFeedResponse {
  content: FeedResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  first: boolean;
}

// For creating posts (Photographer only)
export interface CreatePostRequest {
  userId: number;
  imageUrl: string;
  caption?: string;
  price?: number;
}

// Comment types
export interface Comment {
  id: number;
  text: string;
  user: UserDto;
  createdAt: string;
  userId?: number;
}

export interface CommentResponse extends Comment {}

export interface CommentRequest {
  userId?: number; // optional — server derives from JWT
  text: string;
}

// Engagement metrics
export interface EngagementMetrics {
  likes: number;
  comments: number;
  shares: number;
}

// For suggested users/photographers
export interface SuggestedUser {
  id: string;
  name: string;
  avatar: string;
  specialty?: string;
  isFollowing: boolean;
}
