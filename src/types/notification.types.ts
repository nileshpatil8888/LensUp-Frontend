export enum NotificationType {
  LIKE = 'LIKE',
  COMMENT = 'COMMENT',
  FOLLOW = 'FOLLOW',
  SAVE = 'SAVE',
  SHARE = 'SHARE',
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
