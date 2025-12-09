"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Plus, Search, Trash2, Edit2, Check, X } from "lucide-react";
import {
  ConversationWithMessages,
  listConversations,
  deleteConversation,
  updateConversation,
  searchConversations,
} from "@/lib/api/conversation";
import { showToast } from "@/components/ui/Toast";

interface ConversationListProps {
  selectedConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onNewConversation: () => void;
  onConversationDeleted: () => void;
}

/**
 * Sidebar component displaying list of conversations
 */
export function ConversationList({
  selectedConversationId,
  onSelectConversation,
  onNewConversation,
  onConversationDeleted,
}: ConversationListProps) {
  const [conversations, setConversations] = useState<ConversationWithMessages[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);
      const result = await listConversations({ page: 1, limit: 50 });
      setConversations(result.conversations);
    } catch (error: any) {
      showToast(error.message || "Failed to load conversations", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      loadConversations();
      return;
    }

    try {
      setLoading(true);
      const results = await searchConversations(query);
      setConversations(results);
    } catch (error: any) {
      showToast(error.message || "Failed to search conversations", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this conversation?")) {
      return;
    }

    try {
      await deleteConversation(id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (selectedConversationId === id) {
        onConversationDeleted();
      }
      showToast("Conversation deleted", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to delete conversation", "error");
    }
  };

  const handleEditStart = (conversation: ConversationWithMessages, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conversation.id);
    setEditTitle(conversation.title);
  };

  const handleEditSave = async (id: string) => {
    if (!editTitle.trim()) {
      showToast("Title cannot be empty", "warning");
      return;
    }

    try {
      await updateConversation(id, { title: editTitle.trim() });
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: editTitle.trim() } : c))
      );
      setEditingId(null);
      setEditTitle("");
      showToast("Conversation updated", "success");
    } catch (error: any) {
      showToast(error.message || "Failed to update conversation", "error");
    }
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditTitle("");
  };

  return (
    <div className="w-80 glass-strong border-r border-white/10 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <button
          onClick={onNewConversation}
          className="w-full py-3 px-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-lg text-white font-semibold hover:shadow-neon-cyan transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          New Conversation
        </button>
      </div>

      {/* Search */}
      <div className="p-4 border-b border-white/10">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 glass rounded-lg text-white placeholder:text-white/40 text-sm outline-none border border-white/10 focus:border-[#00E8FF]/50"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-white/60 text-sm">Loading...</div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-white/60 text-sm">
            {searchQuery ? "No conversations found" : "No conversations yet"}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                className={`group relative p-3 rounded-lg cursor-pointer transition-all ${
                  selectedConversationId === conversation.id
                    ? "bg-gradient-to-r from-[#00E8FF]/20 to-[#9D6CFF]/20 border border-[#00E8FF]/30"
                    : "hover:bg-white/5 border border-transparent"
                }`}
              >
                {editingId === conversation.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleEditSave(conversation.id);
                        if (e.key === "Escape") handleEditCancel();
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 px-2 py-1 glass rounded text-white text-sm outline-none border border-[#00E8FF]/50"
                      autoFocus
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditSave(conversation.id);
                      }}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <Check className="w-4 h-4 text-green-400" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditCancel();
                      }}
                      className="p-1 hover:bg-white/10 rounded"
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <MessageSquare className="w-5 h-5 text-[#00E8FF] flex-shrink-0 mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-medium text-sm truncate">
                          {conversation.title}
                        </h3>
                        <p className="text-white/40 text-xs mt-1">
                          {conversation.messageCount || conversation.messages?.length || 0} messages
                        </p>
                      </div>
                    </div>
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <button
                        onClick={(e) => handleEditStart(conversation, e)}
                        className="p-1.5 hover:bg-white/10 rounded"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-white/60" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(conversation.id, e)}
                        className="p-1.5 hover:bg-white/10 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-400" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
