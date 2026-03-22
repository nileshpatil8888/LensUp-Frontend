export enum NotificationType {
  LIKE = 'LIKE',
  COMMENT = 'COMMENT',
  FOLLOW = 'FOLLOW',
  SAVE = 'SAVE',
  SHARE = 'SHARE',
  BOOKING_REQUEST = 'BOOKING_REQUEST',
  BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
  BOOKING_REJECTED = 'BOOKING_REJECTED',
  BOOKING_CANCELLED = 'BOOKING_CANCELLED',
  BOOKING_COMPLETED = 'BOOKING_COMPLETED',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  REFUND_PROCESSED = 'REFUND_PROCESSED',
  NEW_MESSAGE = 'NEW_MESSAGE',
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar?: string;
  type: NotificationType;
  referenceId?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface CreateNotificationRequest {
  recipientId?: string;
  recipientEmail?: string;
  actorId?: string;
  actorEmail?: string;
  actorName?: string;
  actorAvatar?: string;
  type: NotificationType;
  referenceId?: string;
  message?: string;
}

export interface UnreadCountResponse {
  count: number;
}
