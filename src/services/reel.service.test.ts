import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import reelService from '@/services/reel.service';

vi.mock('@/lib/api-client');

describe('ReelService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getReelsFeed', () => {
    it('should return array directly when response is an array', async () => {
      const mockReels = [{ id: '1', videoUrl: 'test.mp4' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockReels });

      const result = await reelService.getReelsFeed();
      expect(result).toEqual(mockReels);
      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/reels');
    });

    it('should unwrap paginated content response', async () => {
      const mockReels = [{ id: '1' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: { content: mockReels } });

      const result = await reelService.getReelsFeed();
      expect(result).toEqual(mockReels);
    });

    it('should return empty array for unexpected data shape', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: 'bad' });

      const result = await reelService.getReelsFeed();
      expect(result).toEqual([]);
    });
  });

  describe('createReel', () => {
    it('should POST a new reel', async () => {
      const request = { videoUrl: 'test.mp4', caption: 'test' };
      const mockReel = { id: '1', ...request };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockReel });

      const result = await reelService.createReel(request as any);
      expect(result).toEqual(mockReel);
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels', request);
    });
  });

  describe('getPhotographerReels', () => {
    it('should fetch reels by photographer ID', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await reelService.getPhotographerReels('p1');
      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/reels/photographer/p1');
    });
  });

  describe('likeReel', () => {
    it('should POST like for a reel', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await reelService.likeReel('r1');
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels/r1/like');
    });
  });

  describe('unlikeReel', () => {
    it('should DELETE like for a reel', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await reelService.unlikeReel('r1');
      expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/reels/r1/like');
    });
  });

  describe('addComment', () => {
    it('should POST a comment to a reel', async () => {
      const comment = { content: 'Nice reel!' };
      const mockComment = { id: 'c1', ...comment };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockComment });

      const result = await reelService.addComment('r1', comment as any);
      expect(result).toEqual(mockComment);
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels/r1/comments', comment);
    });
  });

  describe('getComments', () => {
    it('should GET comments for a reel', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await reelService.getComments('r1');
      expect(apiClient.get).toHaveBeenCalledWith('/api/v1/reels/r1/comments');
    });
  });

  describe('deleteComment', () => {
    it('should DELETE a comment', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await reelService.deleteComment('r1', 'c1');
      expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/reels/r1/comments/c1');
    });
  });

  describe('saveReel', () => {
    it('should POST save for a reel', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await reelService.saveReel('r1');
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels/r1/save');
    });
  });

  describe('unsaveReel', () => {
    it('should DELETE save for a reel', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await reelService.unsaveReel('r1');
      expect(apiClient.delete).toHaveBeenCalledWith('/api/v1/reels/r1/save');
    });
  });

  describe('shareReel', () => {
    it('should POST share for a reel', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await reelService.shareReel('r1');
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels/r1/share');
    });
  });

  describe('viewReel', () => {
    it('should POST view for a reel', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await reelService.viewReel('r1');
      expect(apiClient.post).toHaveBeenCalledWith('/api/v1/reels/r1/view');
    });
  });
});
