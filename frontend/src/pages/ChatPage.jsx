import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useChatStore } from "@/stores/chatStore";
import ChatPanel from "@/components/chat/ChatPanel.jsx";
import FigmaPanel from "@/components/figma/FigmaPanel.jsx";

export default function ChatPage() {
  const { conversationId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loadConversation, clearCurrentChat, currentConversation } =
    useChatStore();
  const [ready, setReady] = useState(false);
  const [figmaExports, setFigmaExports] = useState([]);

  // Task type from URL query param (when clicking a dashboard card)
  const taskFromQuery = searchParams.get("task");

  useEffect(() => {
    if (conversationId) {
      loadConversation(conversationId).then(() => setReady(true));
    } else {
      clearCurrentChat();
      setReady(true);
    }
  }, [conversationId]);

  const handleConversationCreated = (newId) => {
    // Update URL to include the new conversation ID without full reload
    navigate(`/chat/${newId}`, { replace: true });
  };

  // When a Figma export is completed, store the file metadata
  // so ChatPanel can reference it as an attachment
  const handleFigmaExport = useCallback((fileMeta) => {
    setFigmaExports((prev) => [...prev, fileMeta]);
  }, []);

  if (!ready) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400 text-sm">
        Loading conversation...
      </div>
    );
  }

  // Priority: conversation's stored task type > URL query param > default "general"
  const initialTaskType =
    currentConversation?.task_type || taskFromQuery || "general";

  return (
    <div className="relative h-full">
      <ChatPanel
        conversationId={conversationId}
        onConversationCreated={handleConversationCreated}
        initialTaskType={initialTaskType}
        figmaExports={figmaExports}
        onClearFigmaExports={() => setFigmaExports([])}
      />
      <FigmaPanel onExport={handleFigmaExport} />
    </div>
  );
}
