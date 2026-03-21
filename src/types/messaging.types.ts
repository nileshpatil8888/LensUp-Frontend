export interface ConversationResponse {
  id: string;
  otherUserId: string;
  lastMessage: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  createdAt: string;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface MessagesPage {
  content: MessageResponse[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  last: boolean;
  first: boolean;
}

export interface CreateConversationRequest {
  recipientId: string;
}

export interface SendMessageRequest {
  content: string;
}
