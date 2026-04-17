import { useState } from "react";
import MarkdownRenderer from "./MarkdownRenderer.jsx";
import ApprovalCard from "./ApprovalCard.jsx";

export default function MessageBubble({
  message,
  messageIndex,
  conversationId,
  onApprove,
  onRequestRevision,
  onSendToChat,
}) {
  const isUser = message.role === "user";
  const isAssistant = message.role === "assistant";
  const [lightboxSrc, setLightboxSrc] = useState(null);

  // Show approval actions on assistant messages when we have a conversation
  const showApproval = isAssistant && !!conversationId;

  const attachments = message.attachments || [];

  // Widen assistant messages that contain a design canvas
  const hasDesignCanvas =
    !isUser &&
    message.content &&
    (message.content.includes("```fabricjs") ||
      message.content.includes("```design"));

  return (
    <>
      <div
        className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
      >
        <div
          className={`${hasDesignCanvas ? "max-w-[95%]" : "max-w-[80%]"} rounded-2xl px-4 py-3 text-sm leading-relaxed
            ${
              isUser
                ? "bg-indigo-600 text-white rounded-br-md"
                : "bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm"
            }`}
        >
          {/* Attachment images */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {attachments.map((att) => (
                <button
                  key={att.file_id}
                  type="button"
                  onClick={() =>
                    setLightboxSrc(att.previewUrl || att.url)
                  }
                  className="block rounded-lg overflow-hidden border border-white/20 hover:ring-2 hover:ring-indigo-300 transition-shadow"
                >
                  <img
                    src={att.previewUrl || att.url}
                    alt={att.filename}
                    className="h-24 max-w-[200px] object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}

          {isUser ? (
            <div className="whitespace-pre-wrap break-words">
              {message.content}
            </div>
          ) : (
            <MarkdownRenderer content={message.content} onSendToChat={onSendToChat} />
          )}
          {message.timestamp && (
            <div
              className={`mt-1 text-xs ${
                isUser ? "text-indigo-200" : "text-gray-400"
              }`}
            >
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          )}

          {showApproval && (
            <ApprovalCard
              messageIndex={messageIndex}
              conversationId={conversationId}
              approvalStatus={message.approval_status || null}
              onApprove={onApprove}
              onRequestRevision={onRequestRevision}
            />
          )}
        </div>
      </div>

      {/* Lightbox overlay */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-8 cursor-pointer"
          onClick={() => setLightboxSrc(null)}
        >
          <img
            src={lightboxSrc}
            alt="Full size"
            className="max-h-full max-w-full object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="absolute top-4 right-4 text-white bg-black/50 rounded-full w-10 h-10 flex items-center justify-center text-xl hover:bg-black/80 transition-colors"
            onClick={() => setLightboxSrc(null)}
          >
            x
          </button>
        </div>
      )}
    </>
  );
}
