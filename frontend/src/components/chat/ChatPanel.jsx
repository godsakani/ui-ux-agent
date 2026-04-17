import { useState, useRef, useEffect, useCallback } from "react";
import { useChatStore } from "@/stores/chatStore";
import { useChat } from "@/hooks/useChat";
import { useTaskTypes } from "@/hooks/useTaskTypes";
import { useFileUpload } from "@/hooks/useFileUpload";
import MessageBubble from "./MessageBubble.jsx";
import StreamingMessage from "./StreamingMessage.jsx";

/**
 * Convert a data URL (e.g. from canvas export) to a File object.
 */
function dataUrlToFile(dataUrl, filename = "design-canvas.png") {
  const [header, base64Data] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/png";
  const binary = atob(base64Data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new File([bytes], filename, { type: mime });
}

export default function ChatPanel({
  conversationId,
  onConversationCreated,
  initialTaskType = "general",
  figmaExports = [],
  onClearFigmaExports,
}) {
  const [input, setInput] = useState("");
  const [taskType, setTaskType] = useState(initialTaskType);
  const [isDragOver, setIsDragOver] = useState(false);
  const messages = useChatStore((state) => state.messages);
  const approveMessage = useChatStore((state) => state.approveMessage);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const { sendMessage, streaming, cancelStream } = useChat();
  const { taskTypes } = useTaskTypes();
  const {
    pendingFiles,
    addFiles,
    addFileMeta,
    removeFile,
    clearFiles,
    getAttachments,
    uploading,
    error: uploadError,
  } = useFileUpload();

  // Track the actual conversation ID (may change if a new one is created)
  const [activeConvId, setActiveConvId] = useState(conversationId || null);

  // Sync task type when initialTaskType changes (e.g. loading a conversation)
  useEffect(() => {
    setTaskType(initialTaskType);
  }, [initialTaskType]);

  // Sync activeConvId when conversationId prop changes
  useEffect(() => {
    if (conversationId) setActiveConvId(conversationId);
  }, [conversationId]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Auto-add Figma exports as pending files
  useEffect(() => {
    if (figmaExports.length === 0) return;
    for (const exp of figmaExports) {
      addFileMeta(exp);
    }
    if (onClearFigmaExports) onClearFigmaExports();
  }, [figmaExports]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if ((!trimmed && pendingFiles.length === 0) || streaming || uploading)
      return;

    const attachments = getAttachments();
    setInput("");
    clearFiles();

    const newConvId = await sendMessage({
      message: trimmed || "(attached image)",
      conversationId: activeConvId,
      taskType,
      attachments,
    });

    // If a new conversation was created, update tracking and notify parent
    if (newConvId && !activeConvId) {
      setActiveConvId(newConvId);
      if (onConversationCreated) {
        onConversationCreated(newConvId);
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Approval handlers
  const handleApprove = useCallback(
    async (messageIndex, action, feedback) => {
      if (!activeConvId) return;
      await approveMessage(activeConvId, messageIndex, action, feedback);
    },
    [activeConvId, approveMessage]
  );

  const handleRequestRevision = useCallback(
    async (feedback) => {
      // Send revision feedback as a new user message
      const revisionMessage = `Please revise the above design based on this feedback:\n\n${feedback}`;
      await sendMessage({
        message: revisionMessage,
        conversationId: activeConvId,
        taskType,
      });
    },
    [activeConvId, taskType, sendMessage]
  );

  // "Send to AI" handler from DesignCanvas — uploads the screenshot and
  // pre-fills the input with the canvas JSON so the user can add instructions.
  const handleSendDesignToChat = useCallback(
    async (designJson, pngDataUrl) => {
      // Upload the PNG screenshot as an attachment
      if (pngDataUrl) {
        const file = dataUrlToFile(pngDataUrl, "design-canvas.png");
        await addFiles([file]);
      }

      // Pre-fill input with design context (user can edit/add instructions)
      const jsonStr =
        typeof designJson === "string"
          ? designJson
          : JSON.stringify(designJson, null, 2);

      // Truncate if very large to keep the input manageable
      const truncated =
        jsonStr.length > 3000
          ? jsonStr.slice(0, 3000) + "\n... (truncated)"
          : jsonStr;

      setInput(
        `Here is my current design canvas state. Please review and suggest improvements:\n\n\`\`\`json\n${truncated}\n\`\`\`\n\n`
      );

      // Focus the input so user can add their own instructions
      inputRef.current?.focus();
    },
    [addFiles]
  );

  // Find the current task type's pill color
  const getPillClass = (typeValue) => {
    if (taskType === typeValue) {
      const meta = taskTypes.find((t) => t.type === typeValue);
      return meta
        ? `${meta.pillColor} border`
        : "bg-indigo-100 text-indigo-700 border border-indigo-300";
    }
    return "bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200";
  };

  // Drag-and-drop handlers
  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      const files = e.dataTransfer?.files;
      if (files?.length) addFiles(files);
    },
    [addFiles]
  );

  // Paste image support
  const handlePaste = useCallback(
    (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) imageFiles.push(file);
        }
      }
      if (imageFiles.length > 0) {
        addFiles(imageFiles);
      }
    },
    [addFiles]
  );

  return (
    <div
      className="flex flex-col h-full relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-indigo-50/80 border-2 border-dashed border-indigo-400 rounded-lg">
          <div className="text-indigo-600 font-medium text-lg">
            Drop images here
          </div>
        </div>
      )}
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            Start a conversation by typing a message below.
          </div>
        )}

        {messages.map((msg, idx) => {
          // If it's the last message, an assistant, and we're streaming
          const isLastAssistant =
            idx === messages.length - 1 &&
            msg.role === "assistant" &&
            streaming;

          if (isLastAssistant) {
            return <StreamingMessage key={idx} content={msg.content} onSendToChat={handleSendDesignToChat} />;
          }

          return (
            <MessageBubble
              key={idx}
              message={msg}
              messageIndex={idx}
              conversationId={activeConvId}
              onApprove={handleApprove}
              onRequestRevision={handleRequestRevision}
              onSendToChat={handleSendDesignToChat}
            />
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t border-gray-200 bg-white p-4">
        {/* Task type selector */}
        <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-thin pb-1">
          {taskTypes.map((t) => (
            <button
              key={t.type}
              onClick={() => setTaskType(t.type)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition-colors ${getPillClass(t.type)}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Attachment previews */}
        {pendingFiles.length > 0 && (
          <div className="flex gap-2 mb-3 flex-wrap">
            {pendingFiles.map((f) => (
              <div key={f.file_id} className="relative group">
                <img
                  src={f.previewUrl}
                  alt={f.filename}
                  className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                />
                <button
                  type="button"
                  onClick={() => removeFile(f.file_id)}
                  className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full
                             w-5 h-5 flex items-center justify-center text-xs
                             opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Remove"
                >
                  x
                </button>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[9px] px-1 rounded-b-lg truncate">
                  {f.filename}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload error */}
        {uploadError && (
          <div className="mb-2 text-xs text-red-500">{uploadError}</div>
        )}

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          {/* Paperclip / attach button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="shrink-0 rounded-xl p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50
                       disabled:opacity-40 transition-colors"
            title="Attach image"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
            </svg>
          </button>

          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Describe your design task..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-gray-300 px-4 py-2.5 text-sm
                       focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none
                       transition-colors max-h-32"
            style={{ minHeight: "42px" }}
          />

          {streaming ? (
            <button
              type="button"
              onClick={cancelStream}
              className="shrink-0 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white
                         hover:bg-red-600 transition-colors"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              disabled={
                (!input.trim() && pendingFiles.length === 0) || uploading
              }
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white
                         hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed
                         transition-colors"
            >
              {uploading ? "Uploading..." : "Send"}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
