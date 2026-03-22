import SockJS from 'sockjs-client';
import { Client, IMessage } from '@stomp/stompjs';

const WS_BASE_URL = import.meta.env.VITE_WS_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

export function createStompClient(
  onNotification: (notification: any) => void,
  userId: string
): Client {
  const client = new Client({
    webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws/notifications`),
    reconnectDelay: 5000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    debug: (str) => {
      if (import.meta.env.DEV) {
        console.debug('[STOMP]', str);
      }
    },
    onConnect: () => {
      console.log('[WebSocket] Connected');
      client.subscribe(`/topic/notifications/${userId}`, (message: IMessage) => {
        try {
          const notification = JSON.parse(message.body);
          onNotification(notification);
        } catch (e) {
          console.error('[WebSocket] Failed to parse notification:', e);
        }
      });
    },
    onDisconnect: () => {
      console.log('[WebSocket] Disconnected');
    },
    onStompError: (frame) => {
      console.error('[WebSocket] STOMP error:', frame.headers['message']);
    },
  });

  return client;
}
