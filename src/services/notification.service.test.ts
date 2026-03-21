import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import { notificationService } from '@/services/notification.service';

vi.mock('@/lib/api-client');

describe('NotificationService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getNotifications', () => {
    it('should GET notifications with default params', async () => {
      const mockNotifications = [{ id: 'n1', message: 'New booking' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockNotifications });

      const result = await notificationService.getNotifications();
      expect(result).toEqual(mockNotifications);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/notifications', {
        params: { page: 0, size: 20 },
      });
    });

    it('should GET notifications with custom pagination', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

      await notificationService.getNotifications(2, 10);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/notifications', {
        params: { page: 2, size: 10 },
      });
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count number', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { count: 5 } });

      const result = await notificationService.getUnreadCount();
      expect(result).toBe(5);
      expect(apiClient.get).toHaveBeenCalledWith('/api/users/notifications/unread-count');
    });
  });

  describe('createNotification', () => {
    it('should POST a notification and return it', async () => {
      const request = { type: 'BOOKING', targetUserId: 'u1', message: 'New booking' };
      const mockNotification = { id: 'n1', ...request };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockNotification });

      const result = await notificationService.createNotification(request as any);
      expect(result).toEqual(mockNotification);
      expect(apiClient.post).toHaveBeenCalledWith('/api/users/notifications', request);
    });

    it('should return null on failure (silent fail)', async () => {
      vi.mocked(apiClient.post).mockRejectedValue(new Error('Network error'));

      const result = await notificationService.createNotification({} as any);
      expect(result).toBeNull();
    });
  });

  describe('markAsRead', () => {
    it('should PUT mark notification as read', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({});

      await notificationService.markAsRead('n1');
      expect(apiClient.put).toHaveBeenCalledWith('/api/users/notifications/n1/read');
    });
  });

  describe('markAllAsRead', () => {
    it('should PUT mark all as read and return count', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({ data: { updated: 3 } });

      const result = await notificationService.markAllAsRead();
      expect(result).toBe(3);
      expect(apiClient.put).toHaveBeenCalledWith('/api/users/notifications/read-all');
    });
  });

  describe('clearAll', () => {
    it('should DELETE all notifications and return count', async () => {
      vi.mocked(apiClient.delete).mockResolvedValue({ data: { deleted: 5 } });

      const result = await notificationService.clearAll();
      expect(result).toBe(5);
      expect(apiClient.delete).toHaveBeenCalledWith('/api/users/notifications');
    });
  });
});
