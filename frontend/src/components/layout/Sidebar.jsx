import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useChatStore } from "@/stores/chatStore";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { conversations, loadConversations, loadingConversations, clearCurrentChat } =
    useChatStore();

  useEffect(() => {
    loadConversations();
  }, []);

  const handleNewChat = () => {
    clearCurrentChat();
    navigate("/chat");
  };

  const handleSelectConversation = (id) => {
    navigate(`/chat/${id}`);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="w-64 border-r border-gray-200 bg-white flex flex-col h-full">
      {/* Navigation */}
      <div className="p-3 space-y-1">
        <button
          onClick={() => navigate("/")}
          className={`w-full text-left rounded-lg px-3 py-2 text-sm font-medium transition-colors
            ${isActive("/") ? "bg-indigo-50 text-indigo-700" : "text-gray-700 hover:bg-gray-100"}`}
        >
          Dashboard
        </button>

        <button
          onClick={handleNewChat}
          className="w-full text-left rounded-lg px-3 py-2 text-sm font-medium
                     bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
        >
          + New Chat
        </button>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 scrollbar-thin">
        <div className="text-xs font-medium text-gray-400 uppercase tracking-wide px-3 py-2">
          Recent Conversations
        </div>

        {loadingConversations && (
          <div className="text-xs text-gray-400 px-3 py-2">Loading...</div>
        )}

        {!loadingConversations && conversations.length === 0 && (
          <div className="text-xs text-gray-400 px-3 py-2">
            No conversations yet.
          </div>
        )}

        {conversations.map((conv) => (
          <button
            key={conv.id}
            onClick={() => handleSelectConversation(conv.id)}
            className={`w-full text-left rounded-lg px-3 py-2 mb-0.5 text-sm transition-colors truncate
              ${
                isActive(`/chat/${conv.id}`)
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            title={conv.title}
          >
            <div className="truncate">{conv.title}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {conv.task_type_label || conv.task_type}
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
