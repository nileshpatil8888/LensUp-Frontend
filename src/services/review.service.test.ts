import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import { reviewService } from '@/services/review.service';

vi.mock('@/lib/api-client');

describe('ReviewService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createReview', () => {
    it('should POST a new review', async () => {
      const request = { photographerId: 'p1', rating: 5, comment: 'Great!' };
      const mockReview = { id: 'r1', ...request };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockReview });

      const result = await reviewService.createReview(request as any);
      expect(result).toEqual(mockReview);
      expect(apiClient.post).toHaveBeenCalledWith('/api/reviews', request);
    });
  });

  describe('getPhotographerReviews', () => {
    it('should GET reviews for a photographer', async () => {
      const mockReviews = [{ id: 'r1', rating: 5 }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockReviews });

      const result = await reviewService.getPhotographerReviews('p1');
      expect(result).toEqual(mockReviews);
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/photographer/p1');
    });
  });

  describe('getPhotographerStats', () => {
    it('should GET review stats', async () => {
      const mockStats = { averageRating: 4.5, totalReviews: 10 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockStats });

      const result = await reviewService.getPhotographerStats('p1');
      expect(result).toEqual(mockStats);
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/photographer/p1/stats');
    });
  });

  describe('getMyReviews', () => {
    it('should GET current user reviews', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await reviewService.getMyReviews();
      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/my-reviews');
    });
  });

  describe('getReview', () => {
    it('should GET a review by ID', async () => {
      const mockReview = { id: 'r1', rating: 5 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockReview });

      const result = await reviewService.getReview('r1');
      expect(result).toEqual(mockReview);
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/r1');
    });
  });

  describe('updateReview', () => {
    it('should PUT an updated review', async () => {
      const request = { rating: 4, comment: 'Updated' };
      const mockReview = { id: 'r1', ...request };
      vi.mocked(apiClient.put).mockResolvedValue({ data: mockReview });

      const result = await reviewService.updateReview('r1', request as any);
      expect(result).toEqual(mockReview);
      expect(apiClient.put).toHaveBeenCalledWith('/api/reviews/r1', request);
    });
  });

  describe('deleteReview', () => {
    it('should DELETE a review', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await reviewService.deleteReview('r1');
      expect(apiClient.delete).toHaveBeenCalledWith('/api/reviews/r1');
    });
  });

  describe('getFeaturedReviews', () => {
    it('should GET featured reviews with default limit', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await reviewService.getFeaturedReviews();
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/featured', { params: { limit: 6 } });
    });

    it('should GET featured reviews with custom limit', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await reviewService.getFeaturedReviews(3);
      expect(apiClient.get).toHaveBeenCalledWith('/api/reviews/featured', { params: { limit: 3 } });
    });
  });
});
