export interface Review {
  id: string;
  photographerId: string;
  clientId: string;
  bookingId?: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
  clientName?: string;
  clientAvatar?: string;
}

export interface CreateReviewRequest {
  photographerId: string;
  rating: number;
  comment?: string;
  bookingId?: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  fiveStarCount: number;
  fourStarCount: number;
  threeStarCount: number;
  twoStarCount: number;
  oneStarCount: number;
}
