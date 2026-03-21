import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import feedService from '@/services/feed.service';

vi.mock('@/lib/api-client');

describe('FeedService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getFeedPage', () => {
    it('should fetch paginated feed with default params', async () => {
      const mockResponse = { content: [], totalPages: 0, totalElements: 0 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockResponse });

      const result = await feedService.getFeedPage();
      expect(result).toEqual(mockResponse);
      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/feed', {
        params: { page: 0, size: 20 },
      });
    });

    it('should include category and search params when provided', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { content: [] } });

      await feedService.getFeedPage(1, 10, 'WEDDING', 'sunset');
      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/feed', {
        params: { page: 1, size: 10, category: 'WEDDING', search: 'sunset' },
      });
    });
  });

  describe('reportPost', () => {
    it('should POST report with reason', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await feedService.reportPost(42, 'Inappropriate content');
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/feed/42/report', {
        reason: 'Inappropriate content',
      });
    });
  });

  describe('deletePost', () => {
    it('should DELETE the post by id', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await feedService.deletePost(42);
      expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/feed/42');
    });
  });

  describe('createPost', () => {
    it('should POST new post data', async () => {
      const postData = { userId: 1, imageUrl: 'https://example.com/img.jpg', caption: 'Test' };
      const mockPost = { id: 1, ...postData };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockPost });

      const result = await feedService.createPost(postData);
      expect(result).toEqual(mockPost);
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/feed', postData);
    });
  });

  describe('likePost', () => {
    it('should POST to like endpoint', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await feedService.likePost(10);
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/feed/10/like');
    });
  });

  describe('unlikePost', () => {
    it('should DELETE the like', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await feedService.unlikePost(10);
      expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/feed/10/like');
    });
  });
});
