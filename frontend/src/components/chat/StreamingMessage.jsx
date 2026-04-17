import MarkdownRenderer from "./MarkdownRenderer.jsx";

export default function StreamingMessage({ content, onSendToChat }) {
  if (!content) {
    return (
      <div className="flex justify-start mb-4">
        <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
          </div>
        </div>
      </div>
    );
  }

  // Widen for design canvas content
  const hasDesignCanvas =
    content.includes("```fabricjs") || content.includes("```design");
  const maxWidth = hasDesignCanvas ? "max-w-[95%]" : "max-w-[80%]";

  return (
    <div className="flex justify-start mb-4">
      <div className={`${maxWidth} bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm`}>
        <div className="text-sm text-gray-800 leading-relaxed">
          <MarkdownRenderer content={content} onSendToChat={onSendToChat} />
          <span className="inline-block w-2 h-4 ml-0.5 bg-indigo-500 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
