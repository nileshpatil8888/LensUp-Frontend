import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search, Send, ArrowLeft, Check, CheckCheck, MessageSquare, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Navbar from "@/components/Navbar";
import PageMeta from "@/components/PageMeta";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import messagingService from "@/services/messaging.service";
import { userProfileService } from "@/services/user-profile.service";
import type { ConversationResponse, MessageResponse } from "@/types/messaging.types";
import type { UserProfile } from "@/types/user-profile.types";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { createLogger } from "@/lib/logger";

const log = createLogger("Messages");

const Messages = () => {
  const [searchParams] = useSearchParams();
  const recipientParam = searchParams.get("user");
  const photographerUuidParam = searchParams.get("photographerUuid");
  const { user } = useAuth();
  const { toast } = useToast();

  const [conversations, setConversations] = useState<ConversationResponse[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageResponse[]>([]);
  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval>>();
  const stompClientRef = useRef<Client | null>(null);

  // Fetch user profile by ID (cached)
  const fetchUserProfile = useCallback(async (userId: string) => {
    if (userProfiles[userId]) return;
    try {
      const profile = await userProfileService.getUserProfile(userId);
      setUserProfiles((prev) => ({ ...prev, [userId]: profile }));
    } catch {
      // Silently ignore — fallback initials will show
    }
  }, [userProfiles]);

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      setLoadError(false);
      const convos = await messagingService.getConversations();
      setConversations(convos);
      convos.forEach((c) => fetchUserProfile(c.otherUserId));
    } catch (err) {
      log.error("Failed to load conversations", err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [fetchUserProfile]);

  // Initial load
  useEffect(() => {
    loadConversations();
  }, []);

  // Handle deep link: ?user=123 — create/find conversation with that user (numeric userId)
  useEffect(() => {
    if (!recipientParam || !user) return;
    const recipientId = recipientParam;
    if (recipientId === String(user.userId)) return;

    (async () => {
      try {
        const convo = await messagingService.getOrCreateConversation(recipientId);
        fetchUserProfile(recipientId);
        setActiveChatId(convo.id);
        loadConversations();
      } catch (err) {
        log.error("Failed to create conversation", err);
        toast({ title: "Error", description: "Could not open conversation. Please try again.", variant: "destructive" });
      }
    })();
  }, [recipientParam, user]);

  // Handle deep link: ?photographerUuid=<uuid> — open/create conversation with photographer by UUID
  useEffect(() => {
    if (!photographerUuidParam || !user) return;

    (async () => {
      try {
        const convo = await messagingService.getOrCreateConversationWithPhotographer(photographerUuidParam);
        fetchUserProfile(String(convo.otherUserId));
        setActiveChatId(convo.id);
        loadConversations();
      } catch (err) {
        log.error("Failed to create conversation with photographer", err);
        toast({ title: "Error", description: "Could not open conversation. Please try again.", variant: "destructive" });
      }
    })();
  }, [photographerUuidParam, user]);

  // Load messages when active chat changes
  useEffect(() => {
    if (!activeChatId) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      setLoadingMessages(true);
      try {
        const page = await messagingService.getMessages(activeChatId);
        // Reverse so oldest is first (API returns newest first)
        setMessages([...page.content].reverse());
        // Mark as read
        messagingService.markAsRead(activeChatId);
        // Update unread count in sidebar
        setConversations((prev) =>
          prev.map((c) => (c.id === activeChatId ? { ...c, unreadCount: 0 } : c))
        );
      } catch (err) {
        log.error("Failed to load messages", err);
        toast({ title: "Error", description: "Could not load messages.", variant: "destructive" });
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();

    // Connect to WebSocket for real-time messages
    const wsBaseUrl = import.meta.env.VITE_WS_CHAT_URL || import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';
    const client = new Client({
      webSocketFactory: () => new SockJS(`${wsBaseUrl}/ws/chat`),
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        client.subscribe(`/topic/chat/${activeChatId}`, (frame) => {
          try {
            const incoming: MessageResponse = JSON.parse(frame.body);
            // Only add if not sent by us (we already add it optimistically)
            if (String(incoming.senderId) !== String(user?.userId)) {
              setMessages((prev) => [...prev, incoming]);
              messagingService.markAsRead(activeChatId);
              setConversations((prev) =>
                prev.map((c) => (c.id === activeChatId ? { ...c, unreadCount: 0, lastMessage: incoming.content, lastMessageAt: incoming.createdAt } : c))
              );
            }
          } catch {
            // ignore parse errors
          }
        });
      },
    });
    client.activate();
    stompClientRef.current = client;

    // Fallback poll every 30s in case WebSocket disconnects
    pollRef.current = setInterval(async () => {
      if (client.connected) return; // skip if WS is live
      try {
        const page = await messagingService.getMessages(activeChatId, 0, 30);
        setMessages([...page.content].reverse());
      } catch {
        // Silently ignore polling errors
      }
    }, 30000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
      client.deactivate();
      stompClientRef.current = null;
    };
  }, [activeChatId, user?.userId]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSend = async () => {
    if (!newMessage.trim() || !activeChatId || sendingMessage) return;

    const content = newMessage.trim();
    setNewMessage("");
    setSendingMessage(true);

    try {
      const sent = await messagingService.sendMessage(activeChatId, content);
      setMessages((prev) => [...prev, sent]);

      // Update sidebar
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChatId
            ? { ...c, lastMessage: content, lastMessageAt: sent.createdAt }
            : c
        )
      );
    } catch (err) {
      log.error("Failed to send message", err);
      setNewMessage(content);
      toast({ title: "Send failed", description: "Message could not be sent. Please try again.", variant: "destructive" });
    } finally {
      setSendingMessage(false);
      inputRef.current?.focus();
    }
  };

  const getProfile = (userId: string) => userProfiles[userId];
  const getDisplayName = (userId: string) => {
    const p = getProfile(userId);
    return p ? `${p.firstName} ${p.lastName}` : `User ${userId}`;
  };
  const getInitials = (userId: string) => {
    const p = getProfile(userId);
    if (!p) return "U";
    return `${p.firstName?.[0] || ""}${p.lastName?.[0] || ""}`.toUpperCase();
  };

  const activeConvo = conversations.find((c) => c.id === activeChatId);
  const filteredConversations = conversations.filter((c) =>
    getDisplayName(c.otherUserId).toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (dateStr: string | null) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    if (isToday) return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta title="Messages" description="Your conversations on SnapzEra." />
      <Navbar />

      <section className="pt-16 h-screen">
        <div className="flex h-[calc(100vh-4rem)]">
          {/* Sidebar - conversation list */}
          <div
            className={`w-full border-r border-border bg-card flex flex-col md:w-80 lg:w-96 ${
              activeChatId ? "hidden md:flex" : "flex"
            }`}
          >
            <div className="p-4 border-b border-border">
              <h2 className="font-display text-xl font-bold text-foreground">Messages</h2>
              <div className="mt-3 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 bg-background border-border text-foreground font-body text-sm"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : loadError ? (
                <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                  <MessageSquare className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="font-body text-sm font-medium text-foreground">Could not load messages</p>
                  <p className="mt-1 font-body text-xs text-muted-foreground">Check your connection and try again.</p>
                  <Button variant="outline" size="sm" className="mt-4 font-body text-xs" onClick={loadConversations}>
                    Retry
                  </Button>
                </div>
              ) : filteredConversations.length > 0 ? (
                filteredConversations.map((convo) => {
                  const profile = getProfile(convo.otherUserId);
                  return (
                    <button
                      key={convo.id}
                      onClick={() => setActiveChatId(convo.id)}
                      className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-accent/50 ${
                        activeChatId === convo.id ? "bg-accent" : ""
                      }`}
                    >
                      <Avatar className="h-12 w-12 shrink-0">
                        <AvatarImage src={profile?.avatarUrl || undefined} className="object-cover" />
                        <AvatarFallback className="bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display text-sm">
                          {getInitials(convo.otherUserId)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-body text-sm font-semibold text-foreground">
                            {getDisplayName(convo.otherUserId)}
                          </span>
                          <span className="font-body text-[10px] text-muted-foreground">
                            {formatTime(convo.lastMessageAt)}
                          </span>
                        </div>
                        <p className="font-body text-xs text-muted-foreground truncate mt-0.5">
                          {convo.lastMessage || "No messages yet"}
                        </p>
                      </div>
                      {convo.unreadCount > 0 && (
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                          <span className="font-body text-[10px] font-bold text-primary-foreground">
                            {convo.unreadCount}
                          </span>
                        </div>
                      )}
                    </button>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent">
                    <MessageSquare className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-body text-sm font-medium text-foreground">No conversations yet</p>
                  <p className="mt-1 font-body text-xs text-muted-foreground text-center">
                    Start a conversation by messaging a photographer from their profile.
                  </p>
                  <Link to="/browse">
                    <Button variant="outline" size="sm" className="mt-4 font-body text-xs">
                      Browse Photographers
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Chat area */}
          {activeConvo ? (
            <div className={`flex-1 flex flex-col ${!activeChatId ? "hidden md:flex" : "flex"}`}>
              {/* Chat header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-card">
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveChatId(null)} className="md:hidden text-muted-foreground">
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Avatar className="h-10 w-10">
                    <AvatarImage
                      src={getProfile(activeConvo.otherUserId)?.avatarUrl || undefined}
                      className="object-cover"
                    />
                    <AvatarFallback className="bg-gradient-to-br from-amber-700/80 to-amber-900 text-amber-100 font-display text-sm">
                      {getInitials(activeConvo.otherUserId)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-body text-sm font-semibold text-foreground">
                      {getDisplayName(activeConvo.otherUserId)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full">
                    <p className="font-body text-sm text-muted-foreground">
                      No messages yet. Say hello!
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.senderId === String(user?.userId);
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                            isMe
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-card border border-border text-foreground rounded-bl-md"
                          }`}
                        >
                          <p className="font-body text-sm leading-relaxed">{msg.content}</p>
                          <div
                            className={`mt-1 flex items-center gap-1 justify-end ${
                              isMe ? "text-primary-foreground/60" : "text-muted-foreground"
                            }`}
                          >
                            <span className="font-body text-[10px]">
                              {formatTime(msg.createdAt)}
                            </span>
                            {isMe &&
                              (msg.read ? (
                                <CheckCheck className="h-3 w-3" />
                              ) : (
                                <Check className="h-3 w-3" />
                              ))}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border bg-card p-3">
                <div className="flex items-center gap-2">
                  <Input
                    ref={inputRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-background border-border text-foreground font-body text-sm"
                    maxLength={2000}
                  />
                  <Button
                    size="sm"
                    onClick={handleSend}
                    disabled={!newMessage.trim() || sendingMessage}
                    className="bg-gradient-warm text-primary-foreground h-9 w-9 p-0 rounded-full"
                  >
                    {sendingMessage ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex flex-1 items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent">
                  <MessageSquare className="h-7 w-7 text-muted-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">Your Messages</h3>
                <p className="mt-1 font-body text-sm text-muted-foreground">
                  Select a conversation to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Messages;
