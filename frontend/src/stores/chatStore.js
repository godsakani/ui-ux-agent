import { create } from "zustand";
import client from "@/api/client";

export const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  loadingConversations: false,

  loadConversations: async () => {
    set({ loadingConversations: true });
    try {
      const res = await client.get("/chat/conversations");
      set({
        conversations: res.data.conversations,
        loadingConversations: false,
      });
    } catch {
      set({ loadingConversations: false });
    }
  },

  loadConversation: async (conversationId) => {
    try {
      const res = await client.get(`/chat/conversations/${conversationId}`);
      set({
        currentConversation: res.data,
        messages: res.data.messages || [],
      });
    } catch {
      // Conversation not found — reset
      set({ currentConversation: null, messages: [] });
    }
  },

  setCurrentConversation: (conversation) => {
    set({
      currentConversation: conversation,
      messages: conversation?.messages || [],
    });
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  updateLastAssistantMessage: (content) => {
    set((state) => {
      const msgs = [...state.messages];
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === "assistant") {
        msgs[lastIdx] = { ...msgs[lastIdx], content };
      }
      return { messages: msgs };
    });
  },

  clearCurrentChat: () => {
    set({ currentConversation: null, messages: [] });
  },

  // Update conversation list after a new message (add or update entry)
  updateConversationInList: (convData) => {
    set((state) => {
      const existing = state.conversations.find((c) => c.id === convData.id);
      if (existing) {
        return {
          conversations: state.conversations.map((c) =>
            c.id === convData.id ? { ...c, ...convData } : c
          ),
        };
      }
      return {
        conversations: [convData, ...state.conversations],
      };
    });
  },

  // Approval workflow — update a message's approval status locally
  updateMessageApproval: (messageIndex, approvalStatus) => {
    set((state) => {
      const msgs = [...state.messages];
      if (messageIndex >= 0 && messageIndex < msgs.length) {
        msgs[messageIndex] = {
          ...msgs[messageIndex],
          approval_status: approvalStatus,
        };
      }
      return { messages: msgs };
    });
  },

  // Approval workflow — call backend to persist approval
  approveMessage: async (conversationId, messageIndex, action, feedback) => {
    try {
      await client.put(
        `/chat/conversations/${conversationId}/messages/${messageIndex}/approve`,
        { action, feedback: feedback || null }
      );
      // Update local state
      get().updateMessageApproval(messageIndex, action);
    } catch (err) {
      console.error("Failed to approve message:", err);
      throw err;
    }
  },
}));
