import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('@/lib/api-client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

import apiClient from '@/lib/api-client';
import photographerService from '@/services/photographer.service';

describe('PhotographerService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('searchPhotographers', () => {
    it('should call search endpoint with no params', async () => {
      const mockResponse = {
        data: {
          content: [{ id: '1', name: 'Test Photographer' }],
          totalElements: 1,
          totalPages: 1,
        },
      };
      vi.mocked(apiClient.get).mockResolvedValue(mockResponse);

      const result = await photographerService.searchPhotographers();

      expect(apiClient.get).toHaveBeenCalledWith(expect.stringContaining('/api/photographers'));
      expect(result.content).toHaveLength(1);
    });

    it('should pass search filters as query params', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({
        data: { content: [], totalElements: 0, totalPages: 0 },
      });

      await photographerService.searchPhotographers({
        search: 'wedding',
        city: 'Mumbai',
        category: 'WEDDING',
        minPrice: 10000,
        maxPrice: 50000,
        minRating: 4.0,
        page: 0,
        size: 10,
      });

      const calledUrl = vi.mocked(apiClient.get).mock.calls[0][0];
      expect(calledUrl).toContain('search=wedding');
      expect(calledUrl).toContain('city=Mumbai');
      expect(calledUrl).toContain('category=WEDDING');
      expect(calledUrl).toContain('minPrice=10000');
      expect(calledUrl).toContain('maxPrice=50000');
      expect(calledUrl).toContain('minRating=4');
    });
  });

  describe('getPhotographerById', () => {
    it('should fetch photographer by ID', async () => {
      const mockPhotographer = {
        data: {
          id: 'photo-123',
          name: 'Ankit Sharma',
          city: 'Mumbai',
          rating: 4.8,
        },
      };
      vi.mocked(apiClient.get).mockResolvedValue(mockPhotographer);

      const result = await photographerService.getPhotographerById('photo-123');

      expect(apiClient.get).toHaveBeenCalledWith('/api/photographers/photo-123');
      expect(result.name).toBe('Ankit Sharma');
    });
  });

  describe('getStats', () => {
    it('should fetch platform stats', async () => {
      const mockStats = {
        data: {
          averageRating: 4.9,
          totalPhotographers: 500,
          totalBookings: 50000,
        },
      };
      vi.mocked(apiClient.get).mockResolvedValue(mockStats);

      const result = await photographerService.getStats();

      expect(apiClient.get).toHaveBeenCalledWith('/api/photographers/stats');
      expect(result.averageRating).toBe(4.9);
      expect(result.totalPhotographers).toBe(500);
    });
  });

  describe('getFeaturedPhotographers', () => {
    it('should return first page of photographers', async () => {
      const mockResponse = {
        data: {
          content: [
            { id: '1', name: 'Photographer 1' },
            { id: '2', name: 'Photographer 2' },
          ],
          totalElements: 2,
          totalPages: 1,
        },
      };
      vi.mocked(apiClient.get).mockResolvedValue(mockResponse);

      const result = await photographerService.getFeaturedPhotographers();

      expect(result).toHaveLength(2);
      expect(vi.mocked(apiClient.get)).toHaveBeenCalledWith(
        '/api/photographers',
        expect.objectContaining({ params: expect.objectContaining({ size: 8, page: 0 }) }),
      );
    });
  });
});
