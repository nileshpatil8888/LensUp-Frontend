import { useState, useRef, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search, Send, Phone, Video, MoreVertical, ArrowLeft, Image as ImageIcon,
  Smile, Camera, MapPin, Calendar, Paperclip, Check, CheckCheck, MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";

interface ChatMessage {
  id: string;
  sender: "user" | "photographer";
  text: string;
  time: string;
  read: boolean;
}

interface Conversation {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  online: boolean;
  messages: ChatMessage[];
}

const Messages = () => {
  const [searchParams] = useSearchParams();
  const chatParam = searchParams.get("chat");
  const [activeChatId, setActiveChatId] = useState<string | null>(chatParam || null);
  const [searchQuery, setSearchQuery] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [localConversations, setLocalConversations] = useState<Conversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeChat = localConversations.find((c) => c.id === activeChatId);

  const filteredConversations = localConversations.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages.length]);

  const handleSend = () => {
    if (!newMessage.trim() || !activeChatId) return;

    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "user",
      text: newMessage.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      read: false,
    };

    setLocalConversations((prev) =>
      prev.map((c) =>
        c.id === activeChatId
          ? { ...c, messages: [...c.messages, msg], lastMessage: msg.text, lastTime: "Just now" }
          : c
      )
    );
    setNewMessage("");
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-background">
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
              {filteredConversations.length > 0 ? (
                filteredConversations.map((convo) => (
                  <button
                    key={convo.id}
                    onClick={() => setActiveChatId(convo.id)}
                    className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-accent/50 ${
                      activeChatId === convo.id ? "bg-accent" : ""
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={convo.avatar}
                        alt={convo.name}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      {convo.online && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-card bg-green-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-body text-sm font-semibold text-foreground">{convo.name}</span>
                        <span className="font-body text-[10px] text-muted-foreground">{convo.lastTime}</span>
                      </div>
                      <p className="font-body text-xs text-muted-foreground truncate mt-0.5">{convo.lastMessage}</p>
                    </div>
                    {convo.unread > 0 && (
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary">
                        <span className="font-body text-[10px] font-bold text-primary-foreground">{convo.unread}</span>
                      </div>
                    )}
                  </button>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 px-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent">
                    <MessageSquare className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="font-body text-sm font-medium text-foreground">No conversations yet</p>
                  <p className="mt-1 font-body text-xs text-muted-foreground text-center">
                    Messaging is coming soon. Browse photographers and book directly for now.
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
          {activeChat ? (
            <div className={`flex-1 flex flex-col ${!activeChatId ? "hidden md:flex" : "flex"}`}>
              {/* Chat header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-card">
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveChatId(null)} className="md:hidden text-muted-foreground">
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <Link to={`/photographer/${activeChat.id}`} className="flex items-center gap-3">
                    <div className="relative">
                      <img src={activeChat.avatar} alt={activeChat.name} className="h-10 w-10 rounded-full object-cover" />
                      {activeChat.online && (
                        <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-card bg-green-500" />
                      )}
                    </div>
                    <div>
                      <p className="font-body text-sm font-semibold text-foreground">{activeChat.name}</p>
                      <p className="font-body text-xs text-muted-foreground">
                        {activeChat.online ? "Active now" : "Offline"} · {activeChat.specialty}
                      </p>
                    </div>
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <Phone className="h-4 w-4" />
                  </button>
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <Video className="h-4 w-4" />
                  </button>
                  <Link to={`/book/${activeChat.id}`}>
                    <Button size="sm" className="bg-gradient-warm font-body text-xs text-primary-foreground">
                      <Calendar className="mr-1 h-3 w-3" /> Book
                    </Button>
                  </Link>
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeChat.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
                        msg.sender === "user"
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-card border border-border text-foreground rounded-bl-md"
                      }`}
                    >
                      <p className="font-body text-sm leading-relaxed">{msg.text}</p>
                      <div className={`mt-1 flex items-center gap-1 justify-end ${
                        msg.sender === "user" ? "text-primary-foreground/60" : "text-muted-foreground"
                      }`}>
                        <span className="font-body text-[10px]">{msg.time}</span>
                        {msg.sender === "user" && (
                          msg.read
                            ? <CheckCheck className="h-3 w-3" />
                            : <Check className="h-3 w-3" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-border bg-card p-3">
                <div className="flex items-center gap-2">
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <Paperclip className="h-5 w-5" />
                  </button>
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <ImageIcon className="h-5 w-5" />
                  </button>
                  <Input
                    ref={inputRef}
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 bg-background border-border text-foreground font-body text-sm"
                  />
                  <button className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                    <Smile className="h-5 w-5" />
                  </button>
                  <Button
                    size="sm"
                    onClick={handleSend}
                    disabled={!newMessage.trim()}
                    className="bg-gradient-warm text-primary-foreground h-9 w-9 p-0 rounded-full"
                  >
                    <Send className="h-4 w-4" />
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
                  Direct messaging is coming soon. Use booking requests to connect with photographers.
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
