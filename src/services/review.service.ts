import apiClient from '@/lib/api-client';
import type { Review, CreateReviewRequest, ReviewStats } from '@/types/review.types';

export const reviewService = {
  // Create a review
  createReview: async (request: CreateReviewRequest): Promise<Review> => {
    const response = await apiClient.post<Review>('/api/reviews', request);
    return response.data;
  },

  // Get reviews for a photographer
  getPhotographerReviews: async (photographerId: string): Promise<Review[]> => {
    const response = await apiClient.get<Review[]>(`/api/reviews/photographer/${photographerId}`);
    return response.data;
  },

  // Get review statistics for a photographer
  getPhotographerStats: async (photographerId: string): Promise<ReviewStats> => {
    const response = await apiClient.get<ReviewStats>(`/api/reviews/photographer/${photographerId}/stats`);
    return response.data;
  },

  // Get my reviews (as a client)
  getMyReviews: async (): Promise<Review[]> => {
    const response = await apiClient.get<Review[]>('/api/reviews/my-reviews');
    return response.data;
  },

  // Get a specific review
  getReview: async (reviewId: string): Promise<Review> => {
    const response = await apiClient.get<Review>(`/api/reviews/${reviewId}`);
    return response.data;
  },

  // Update a review
  updateReview: async (reviewId: string, request: CreateReviewRequest): Promise<Review> => {
    const response = await apiClient.put<Review>(`/api/reviews/${reviewId}`, request);
    return response.data;
  },

  // Delete a review
  deleteReview: async (reviewId: string): Promise<void> => {
    await apiClient.delete(`/api/reviews/${reviewId}`);
  },

  // Get featured reviews for homepage testimonials
  getFeaturedReviews: async (limit: number = 6): Promise<Review[]> => {
    const response = await apiClient.get<Review[]>('/api/reviews/featured', { params: { limit } });
    return response.data;
  },
};
