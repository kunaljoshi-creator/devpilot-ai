"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/contexts/AuthContext";
import {
  ConversationWithMessages,
  Message,
  createConversation,
  getConversation,
  addMessage,
} from "@/lib/api/conversation";
import { showToast } from "@/components/ui/Toast";
import { ConversationList } from "@/components/chat/ConversationList";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { MessageInput } from "@/components/chat/MessageInput";
import { Sidebar } from "@/components/dashboard/layout/Sidebar";
import { useSidebar } from "@/lib/contexts/SidebarContext";
import { Loader2, MessageSquare } from "lucide-react";

export default function ChatPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { sidebarWidth } = useSidebar();
  const [darkMode, setDarkMode] = useState(true);
  const [conversations, setConversations] = useState<ConversationWithMessages[]>([]);
  const [currentConversation, setCurrentConversation] = useState<ConversationWithMessages | null>(null);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentConversation?.messages]);

  const handleNewConversation = async () => {
    try {
      setLoading(true);
      const conversation = await createConversation({
        title: "New Conversation",
      });
      setCurrentConversation(conversation);
      setSelectedConversationId(conversation.id);
      showToast("New conversation created", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to create conversation", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectConversation = async (id: string) => {
    if (selectedConversationId === id) return;

    try {
      setLoading(true);
      const conversation = await getConversation(id);
      setCurrentConversation(conversation);
      setSelectedConversationId(id);
    } catch (error: any) {
      showToast(error.message || "Failed to load conversation", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    if (!content.trim()) return;

    // If no conversation exists, create one
    if (!currentConversation) {
      try {
        setSending(true);
        const newConversation = await createConversation({
          firstMessage: {
            role: "user",
            content: content.trim(),
          },
        });
        setCurrentConversation(newConversation);
        setSelectedConversationId(newConversation.id);
        
        // Generate AI response
        await generateAIResponse(newConversation.id, content.trim());
      } catch (error: any) {
        showToast(error.message || "Failed to send message", "error");
      } finally {
        setSending(false);
      }
      return;
    }

    // Add user message optimistically
    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId: currentConversation.id,
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setCurrentConversation((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        messages: [...prev.messages, userMessage],
      };
    });

    try {
      setSending(true);
      const message = await addMessage(currentConversation.id, {
        role: "user",
        content: content.trim(),
      });

      // Replace temp message with real one
      setCurrentConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === userMessage.id ? message : m
          ),
        };
      });

      // Generate AI response
      await generateAIResponse(currentConversation.id, content.trim());
    } catch (error: any) {
      showToast(error.message || "Failed to send message", "error");
      // Remove failed message
      setCurrentConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.filter((m) => m.id !== userMessage.id),
        };
      });
    } finally {
      setSending(false);
    }
  };

  const generateAIResponse = async (conversationId: string, userMessage: string) => {
    // Build conversation context from previous messages
    const conversation = currentConversation || await getConversation(conversationId);
    const conversationHistory = conversation.messages
      .map((msg) => `${msg.role}: ${msg.content}`)
      .join("\n");

    const prompt = conversationHistory
      ? `${conversationHistory}\nuser: ${userMessage}\nassistant:`
      : `You are a helpful AI assistant. Answer the following question:\n\n${userMessage}`;

    // Add loading AI message
    const loadingMessage: Message = {
      id: `temp-ai-${Date.now()}`,
      conversationId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
    };

    setCurrentConversation((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        messages: [...prev.messages, loadingMessage],
      };
    });

    try {
      // Call AI API to generate response
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3006'}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("devpilot_auth_token")}`,
        },
        body: JSON.stringify({
          prompt,
          conversationId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate AI response");
      }

      const data = await response.json();
      const aiContent = data.response || data.message || "I apologize, but I couldn't generate a response.";

      // Save AI response
      const aiMessage = await addMessage(conversationId, {
        role: "assistant",
        content: aiContent,
      });

      // Replace loading message with real AI response
      setCurrentConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === loadingMessage.id ? aiMessage : m
          ),
        };
      });
    } catch (error: any) {
      showToast(error.message || "Failed to generate AI response", "error");
      // Remove loading message on error
      setCurrentConversation((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          messages: prev.messages.filter((m) => m.id !== loadingMessage.id),
        };
      });
    }
  };

  const handleConversationDeleted = () => {
    setCurrentConversation(null);
    setSelectedConversationId(null);
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      <Sidebar />

      <div 
        className="flex-1 flex flex-col transition-all duration-300 ease-in-out"
        style={{ marginLeft: `${sidebarWidth}px` }}
      >
        <div className="flex-1 flex overflow-hidden">
          {/* Conversation List Sidebar */}
          <ConversationList
            selectedConversationId={selectedConversationId}
            onSelectConversation={handleSelectConversation}
            onNewConversation={handleNewConversation}
            onConversationDeleted={handleConversationDeleted}
          />

          {/* Chat Area */}
          <div className="flex-1 flex flex-col">
            {loading && !currentConversation ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
                  <p className="text-white/60">Loading conversation...</p>
                </div>
              </div>
            ) : !currentConversation ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center max-w-md">
                  <MessageSquare className="w-16 h-16 text-[#00E8FF] mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">
                    Start a Conversation
                  </h2>
                  <p className="text-white/60 mb-6">
                    Select an existing conversation or create a new one to get started
                  </p>
                  <button
                    onClick={handleNewConversation}
                    className="px-6 py-3 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all"
                  >
                    New Conversation
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4">
                  <div className="max-w-4xl mx-auto space-y-4">
                    {currentConversation.messages.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageSquare className="w-12 h-12 text-white/40 mx-auto mb-4" />
                        <p className="text-white/60">No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      currentConversation.messages.map((message) => (
                        <MessageBubble key={message.id} message={message} />
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                {/* Message Input */}
                <MessageInput
                  onSend={handleSendMessage}
                  loading={sending}
                  disabled={loading}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
