import { useState, useCallback, useRef } from "react";
import { useChatStore } from "@/stores/chatStore";
import { API_BASE_URL } from "@/api/baseUrl.js";

/**
 * Custom hook for SSE-based chat streaming.
 * Sends a message to the backend, reads the SSE stream, and updates the chat store in real time.
 */
export function useChat() {
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const { addMessage, updateLastAssistantMessage, updateConversationInList } =
    useChatStore.getState();

  const sendMessage = useCallback(
    async ({
      message,
      conversationId,
      taskType = "general",
      model = null,
      attachments = null,
    }) => {
      setStreaming(true);
      setError(null);

      // Add user message to store immediately (include attachments for display)
      addMessage({
        role: "user",
        content: message,
        timestamp: new Date().toISOString(),
        ...(attachments ? { attachments } : {}),
      });

      // Add a placeholder assistant message
      addMessage({
        role: "assistant",
        content: "",
        timestamp: new Date().toISOString(),
      });

      const token = localStorage.getItem("token");
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`${API_BASE_URL}/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message,
            conversation_id: conversationId || null,
            task_type: taskType,
            model,
            ...(attachments ? { attachments } : {}),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.detail || `Request failed: ${res.status}`);
        }

        // Get conversation ID from response header
        const newConversationId = res.headers.get("X-Conversation-Id");

        // Read SSE stream
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullContent = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const data = line.slice(6).trim();
              if (data === "[DONE]") continue;

              try {
                const parsed = JSON.parse(data);
                const delta = parsed.choices?.[0]?.delta?.content || "";
                if (delta) {
                  fullContent += delta;
                  updateLastAssistantMessage(fullContent);
                }
              } catch {
                // Skip unparseable chunks
              }
            }
          }
        }

        // Update conversation in sidebar list
        if (newConversationId) {
          updateConversationInList({
            id: newConversationId,
            title: message.slice(0, 100),
            task_type: taskType,
            updated_at: new Date().toISOString(),
          });
        }

        setStreaming(false);
        return newConversationId;
      } catch (err) {
        if (err.name === "AbortError") {
          setStreaming(false);
          return null;
        }
        setError(err.message);
        updateLastAssistantMessage(
          "Sorry, something went wrong. Please try again."
        );
        setStreaming(false);
        return null;
      }
    },
    []
  );

  const cancelStream = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  }, []);

  return { sendMessage, streaming, error, cancelStream };
}
