import { useState, useCallback, useEffect, useRef } from 'react';
import { Bell, Check, CheckCheck, Trash2, Heart, MessageCircle, UserPlus, Bookmark, Share2, CalendarCheck, CalendarX, CreditCard, IndianRupee, RotateCcw, Mail } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { notificationService } from '@/services/notification.service';
import { useMyProfile } from '@/hooks/useProfile';
import { useToast } from '@/hooks/use-toast';
import { NotificationType } from '@/types/notification.types';
import type { NotificationItem } from '@/types/notification.types';
import { createStompClient } from '@/lib/websocket';
import type { Client } from '@stomp/stompjs';

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case NotificationType.LIKE:
      return <Heart className="h-4 w-4 text-red-500 fill-red-500" />;
    case NotificationType.COMMENT:
      return <MessageCircle className="h-4 w-4 text-blue-500" />;
    case NotificationType.FOLLOW:
      return <UserPlus className="h-4 w-4 text-green-500" />;
    case NotificationType.SAVE:
      return <Bookmark className="h-4 w-4 text-amber-500 fill-amber-500" />;
    case NotificationType.SHARE:
      return <Share2 className="h-4 w-4 text-purple-500" />;
    case NotificationType.BOOKING_REQUEST:
    case NotificationType.BOOKING_CONFIRMED:
    case NotificationType.BOOKING_COMPLETED:
      return <CalendarCheck className="h-4 w-4 text-green-500" />;
    case NotificationType.BOOKING_REJECTED:
    case NotificationType.BOOKING_CANCELLED:
      return <CalendarX className="h-4 w-4 text-red-500" />;
    case NotificationType.PAYMENT_SUCCESS:
      return <IndianRupee className="h-4 w-4 text-green-500" />;
    case NotificationType.PAYMENT_FAILED:
      return <CreditCard className="h-4 w-4 text-red-500" />;
    case NotificationType.REFUND_PROCESSED:
      return <RotateCcw className="h-4 w-4 text-amber-500" />;
    case NotificationType.NEW_MESSAGE:
      return <Mail className="h-4 w-4 text-blue-500" />;
    default:
      return <Bell className="h-4 w-4 text-muted-foreground" />;
  }
}

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: profile } = useMyProfile();
  const profileId = profile?.id;
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stompRef = useRef<Client | null>(null);
  const { toast } = useToast();

  // WebSocket connection for real-time notifications
  useEffect(() => {
    if (!profileId) return;

    const client = createStompClient((notification: NotificationItem) => {
      // Invalidate queries so UI updates
      queryClient.invalidateQueries({ queryKey: ['notifications'] });

      // Show toast for real-time notification
      toast({
        title: notification.actorName || 'Notification',
        description: notification.message,
      });
    }, profileId);

    client.activate();
    stompRef.current = client;

    return () => {
      client.deactivate();
      stompRef.current = null;
    };
  }, [profileId, queryClient, toast]);

  // Unread count — poll every 30s
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['notifications', 'unread', profileId],
    queryFn: () => notificationService.getUnreadCount(),
    enabled: !!profileId,
    refetchInterval: 30_000,
    staleTime: 10_000,
  });

  // Notification list — only fetch when popover is open
  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', 'list', profileId],
    queryFn: () => notificationService.getNotifications(0, 30),
    enabled: !!profileId && isOpen,
    staleTime: 15_000,
  });

  // Mark single as read
  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) =>
      notificationService.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read
  const markAllReadMutation = useMutation({
    mutationFn: () => notificationService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Clear all
  const clearAllMutation = useMutation({
    mutationFn: () => notificationService.clearAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const handleMarkRead = useCallback(
    (id: string) => {
      markReadMutation.mutate(id);
    },
    [markReadMutation]
  );

  // When popover opens, refetch notifications
  useEffect(() => {
    if (isOpen && profileId) {
      queryClient.invalidateQueries({
        queryKey: ['notifications', 'list', profileId],
      });
    }
  }, [isOpen, profileId, queryClient]);

  // Cleanup poll on unmount
  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  if (!profileId) return null;

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9 rounded-full"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 min-w-[20px] flex items-center justify-center rounded-full px-1 text-[10px] font-bold"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-[380px] p-0"
        align="end"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <h3 className="font-display text-sm font-semibold">Notifications</h3>
          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
              >
                <CheckCheck className="h-3.5 w-3.5 mr-1" />
                Read all
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => clearAllMutation.mutate()}
                disabled={clearAllMutation.isPending}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Notification list */}
        <ScrollArea className="max-h-[400px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="h-8 w-8 mb-2 opacity-40" />
              <p className="text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification: NotificationItem) => (
                <button
                  key={notification.id}
                  className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 ${
                    !notification.isRead ? 'bg-primary/5' : ''
                  }`}
                  onClick={() => {
                    if (!notification.isRead) {
                      handleMarkRead(notification.id);
                    }
                  }}
                >
                  {/* Actor avatar */}
                  <Avatar className="h-9 w-9 shrink-0 mt-0.5">
                    <AvatarImage src={notification.actorAvatar || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 text-xs font-medium">
                      {notification.actorName
                        ? notification.actorName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)
                        : '?'}
                    </AvatarFallback>
                  </Avatar>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-snug">
                      <span className="font-medium">
                        {notification.actorName || 'Someone'}
                      </span>{' '}
                      <span className="text-muted-foreground">
                        {notification.message?.replace(
                          notification.actorName || '',
                          ''
                        ).trim() || getDefaultAction(notification.type)}
                      </span>
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      {getNotificationIcon(notification.type)}
                      <span className="text-xs text-muted-foreground">
                        {timeAgo(notification.createdAt)}
                      </span>
                    </div>
                  </div>

                  {/* Unread indicator */}
                  {!notification.isRead && (
                    <div className="shrink-0 mt-2">
                      <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function getDefaultAction(type: NotificationType): string {
  switch (type) {
    case NotificationType.LIKE:
      return 'liked your content';
    case NotificationType.COMMENT:
      return 'commented on your content';
    case NotificationType.FOLLOW:
      return 'started following you';
    case NotificationType.SAVE:
      return 'saved your content';
    case NotificationType.SHARE:
      return 'shared your content';
    case NotificationType.BOOKING_REQUEST:
      return 'sent you a booking request';
    case NotificationType.BOOKING_CONFIRMED:
      return 'confirmed your booking';
    case NotificationType.BOOKING_REJECTED:
      return 'declined your booking request';
    case NotificationType.BOOKING_CANCELLED:
      return 'cancelled the booking';
    case NotificationType.BOOKING_COMPLETED:
      return 'marked your booking as completed';
    case NotificationType.PAYMENT_SUCCESS:
      return 'payment received';
    case NotificationType.PAYMENT_FAILED:
      return 'payment failed';
    case NotificationType.REFUND_PROCESSED:
      return 'refund processed';
    case NotificationType.NEW_MESSAGE:
      return 'sent you a message';
    default:
      return 'interacted with your content';
  }
}
