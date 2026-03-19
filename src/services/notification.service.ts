import apiClient from '@/lib/api-client';
import type {
  NotificationItem,
  CreateNotificationRequest,
  UnreadCountResponse,
} from '@/types/notification.types';

const BASE = '/api/users/notifications';

export const notificationService = {
  /**
   * Get paginated notifications for a user.
   */
  getNotifications: async (
    page = 0,
    size = 20
  ): Promise<NotificationItem[]> => {
    const response = await apiClient.get<NotificationItem[]>(BASE, {
      params: { page, size },
    });
    return response.data;
  },

  /**
   * Get unread notification count.
   */
  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<UnreadCountResponse>(
      `${BASE}/unread-count`
    );
    return response.data.count;
  },

  /**
   * Create a notification (called after engagement actions).
   */
  createNotification: async (
    request: CreateNotificationRequest
  ): Promise<NotificationItem | null> => {
    try {
      const response = await apiClient.post<NotificationItem>(BASE, request);
      return response.data;
    } catch {
      // Silently fail — notification creation should never block UX
      return null;
    }
  },

  /**
   * Mark a single notification as read.
   */
  markAsRead: async (notificationId: string): Promise<void> => {
    await apiClient.put(`${BASE}/${notificationId}/read`);
  },

  /**
   * Mark all notifications as read for a user.
   */
  markAllAsRead: async (): Promise<number> => {
    const response = await apiClient.put<{ updated: number }>(
      `${BASE}/read-all`
    );
    return response.data.updated;
  },

  /**
   * Clear all notifications for a user.
   */
  clearAll: async (): Promise<number> => {
    const response = await apiClient.delete<{ deleted: number }>(BASE);
    return response.data.deleted;
  },
};

export default notificationService;
