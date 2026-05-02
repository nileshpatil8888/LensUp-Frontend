import apiClient from '@/lib/api-client';
import type {
  ConversationResponse,
  MessagesPage,
  MessageResponse,
} from '@/types/messaging.types';

const messagingService = {
  getConversations: async (): Promise<ConversationResponse[]> => {
    const response = await apiClient.get<ConversationResponse[]>('/api/messages/conversations');
    return response.data;
  },

  getOrCreateConversation: async (recipientId: string | number): Promise<ConversationResponse> => {
    const response = await apiClient.post<ConversationResponse>('/api/messages/conversations', {
      recipientId: typeof recipientId === 'string' ? parseInt(recipientId, 10) : recipientId,
    });
    return response.data;
  },

  getOrCreateConversationWithPhotographer: async (photographerUuid: string): Promise<ConversationResponse> => {
    const response = await apiClient.post<ConversationResponse>(
      `/api/messages/conversations/photographer/${photographerUuid}`
    );
    return response.data;
  },

  getMessages: async (conversationId: string, page = 0, size = 30): Promise<MessagesPage> => {
    const response = await apiClient.get<MessagesPage>(
      `/api/messages/conversations/${conversationId}/messages`,
      { params: { page, size } }
    );
    return response.data;
  },

  sendMessage: async (conversationId: string, content: string): Promise<MessageResponse> => {
    const response = await apiClient.post<MessageResponse>(
      `/api/messages/conversations/${conversationId}/messages`,
      { content }
    );
    return response.data;
  },

  markAsRead: async (conversationId: string): Promise<void> => {
    await apiClient.put(`/api/messages/conversations/${conversationId}/read`);
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await apiClient.get<{ count: number }>('/api/messages/unread-count');
    return response.data.count;
  },
};

export default messagingService;
