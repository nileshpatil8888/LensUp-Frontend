import { describe, it, expect, vi, beforeEach } from 'vitest';
import apiClient from '@/lib/api-client';
import messagingService from '@/services/messaging.service';

vi.mock('@/lib/api-client');

describe('MessagingService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getConversations', () => {
    it('should fetch conversations from the correct endpoint', async () => {
      const mockData = [{ id: '1', participantIds: ['a', 'b'], lastMessage: 'hello' }];
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockData });

      const result = await messagingService.getConversations();
      expect(result).toEqual(mockData);
      expect(apiClient.get).toHaveBeenCalledWith('/api/messages/conversations');
    });
  });

  describe('getOrCreateConversation', () => {
    it('should POST to create/get conversation with recipientId', async () => {
      const mockConvo = { id: 'conv-1', participantIds: ['me', 'them'] };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockConvo });

      const result = await messagingService.getOrCreateConversation('them');
      expect(result).toEqual(mockConvo);
      expect(apiClient.post).toHaveBeenCalledWith('/api/messages/conversations', { recipientId: 'them' });
    });
  });

  describe('getMessages', () => {
    it('should fetch messages with pagination params', async () => {
      const mockPage = { content: [{ id: '1', content: 'hi' }], totalPages: 1 };
      vi.mocked(apiClient.get).mockResolvedValue({ data: mockPage });

      const result = await messagingService.getMessages('conv-1', 0, 30);
      expect(result).toEqual(mockPage);
      expect(apiClient.get).toHaveBeenCalledWith(
        '/api/messages/conversations/conv-1/messages',
        { params: { page: 0, size: 30 } },
      );
    });
  });

  describe('sendMessage', () => {
    it('should POST message content to conversation', async () => {
      const mockMsg = { id: '1', content: 'hello', senderId: 'me' };
      vi.mocked(apiClient.post).mockResolvedValue({ data: mockMsg });

      const result = await messagingService.sendMessage('conv-1', 'hello');
      expect(result).toEqual(mockMsg);
      expect(apiClient.post).toHaveBeenCalledWith(
        '/api/messages/conversations/conv-1/messages',
        { content: 'hello' },
      );
    });
  });

  describe('markAsRead', () => {
    it('should PUT to mark conversation as read', async () => {
      vi.mocked(apiClient.put).mockResolvedValue({});

      await messagingService.markAsRead('conv-1');
      expect(apiClient.put).toHaveBeenCalledWith('/api/messages/conversations/conv-1/read');
    });
  });

  describe('getUnreadCount', () => {
    it('should return the unread count number', async () => {
      vi.mocked(apiClient.get).mockResolvedValue({ data: { count: 5 } });

      const result = await messagingService.getUnreadCount();
      expect(result).toBe(5);
      expect(apiClient.get).toHaveBeenCalledWith('/api/messages/unread-count');
    });
  });
});
