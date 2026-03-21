import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import { userProfileService } from '@/services/user-profile.service';

vi.mock('@/lib/api-client');

describe('UserProfileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getMyProfile', () => {
    it('should GET current user profile', async () => {
      const mockProfile = { id: 'u1', name: 'John' };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProfile });

      const result = await userProfileService.getMyProfile();
      expect(result).toEqual(mockProfile);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/me');
    });
  });

  describe('getUserProfile', () => {
    it('should GET user profile by ID', async () => {
      const mockProfile = { id: 'u1', name: 'John' };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProfile });

      const result = await userProfileService.getUserProfile('u1');
      expect(result).toEqual(mockProfile);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/u1');
    });
  });

  describe('getUserByEmail', () => {
    it('should GET user profile by email', async () => {
      const mockProfile = { id: 'u1', email: 'john@test.com' };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockProfile });

      const result = await userProfileService.getUserByEmail('john@test.com');
      expect(result).toEqual(mockProfile);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/email/john@test.com');
    });
  });

  describe('updateMyProfile', () => {
    it('should PUT profile updates', async () => {
      const request = { name: 'Updated' };
      const mockProfile = { id: 'u1', ...request };
      vi.mocked(apiClient.put).mockResolvedValue({ data: mockProfile });

      const result = await userProfileService.updateMyProfile(request as any);
      expect(result).toEqual(mockProfile);
      expect(apiClient.put).toHaveBeenCalledWith('/api/users/me', request);
    });
  });

  describe('deleteMyProfile', () => {
    it('should DELETE current user profile', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await userProfileService.deleteMyProfile();
      expect(apiClient.delete).toHaveBeenCalledWith('/api/users/me');
    });
  });

  describe('followUser', () => {
    it('should POST follow a user', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({});

      await userProfileService.followUser('u2');
      expect(apiClient.post).toHaveBeenCalledWith('/api/users/u2/follow');
    });
  });

  describe('unfollowUser', () => {
    it('should DELETE unfollow a user', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({});

      await userProfileService.unfollowUser('u2');
      expect(apiClient.delete).toHaveBeenCalledWith('/api/users/u2/follow');
    });
  });

  describe('getFollowers', () => {
    it('should GET followers list', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await userProfileService.getFollowers('u1');
      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/u1/followers');
    });
  });

  describe('getFollowing', () => {
    it('should GET following list', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      const result = await userProfileService.getFollowing('u1');
      expect(result).toEqual([]);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/u1/following');
    });
  });
});
