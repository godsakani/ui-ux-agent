import { useEffect, useRef, useId, lazy, Suspense } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import mermaid from "mermaid";

// Lazy-load DesignCanvas (it pulls in Fabric.js which is large)
const DesignCanvas = lazy(() => import("./DesignCanvas.jsx"));

// Initialize mermaid once
mermaid.initialize({
  startOnLoad: false,
  theme: "neutral",
  securityLevel: "loose",
  fontFamily: "inherit",
});

/**
 * Renders a mermaid diagram from a code string.
 * Uses useId for unique SVG container IDs.
 * Debounces render to avoid flicker during streaming.
 */
function MermaidBlock({ code }) {
  const containerRef = useRef(null);
  const uniqueId = useId();
  const mermaidId = `mermaid-${uniqueId.replace(/:/g, "")}`;
  const lastRenderedRef = useRef("");

  useEffect(() => {
    if (!containerRef.current || !code.trim()) return;

    // Skip re-render if the code hasn't meaningfully changed
    const trimmedCode = code.trim();
    if (trimmedCode === lastRenderedRef.current) return;

    let cancelled = false;

    // Debounce: wait a short time for streaming to settle
    const timer = setTimeout(() => {
      mermaid
        .render(mermaidId, trimmedCode)
        .then(({ svg }) => {
          if (!cancelled && containerRef.current) {
            containerRef.current.innerHTML = svg;
            lastRenderedRef.current = trimmedCode;
          }
        })
        .catch(() => {
          // During streaming, show a placeholder instead of an error
          if (!cancelled && containerRef.current && !lastRenderedRef.current) {
            containerRef.current.innerHTML = `<div class="text-xs text-gray-400 p-2 text-center">Rendering diagram...</div>`;
          }
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [code, mermaidId]);

  return (
    <div
      ref={containerRef}
      className="my-3 flex justify-center overflow-x-auto bg-white rounded-lg border border-gray-200 p-4"
    />
  );
}

/**
 * Custom code block renderer.
 * Handles mermaid, ascii/text blocks, and regular code with syntax styling.
 */
function CodeBlock({ className, children }) {
  const code = String(children).replace(/\n$/, "");
  const langMatch = className?.match(/language-(\w+)/);
  const lang = langMatch?.[1] || "";

  // Mermaid diagrams
  if (lang === "mermaid") {
    return <MermaidBlock code={code} />;
  }

  // Fabric.js design canvas — AI-generated visual designs
  if (lang === "fabricjs" || lang === "design") {
    return (
      <Suspense
        fallback={
          <div className="my-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-8">
            <div className="flex items-center justify-center gap-3 text-indigo-500">
              <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
              </svg>
              <span className="text-sm font-medium">Loading design canvas...</span>
            </div>
          </div>
        }
      >
        <DesignCanvas designJson={code} />
      </Suspense>
    );
  }

  // ASCII / text blocks — monospace with preserved whitespace
  if (lang === "ascii" || lang === "text" || lang === "plaintext") {
    return (
      <div className="my-3 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 overflow-x-auto">
        <pre className="text-xs font-mono text-gray-700 whitespace-pre leading-snug">
          {code}
        </pre>
      </div>
    );
  }

  // Regular code blocks
  return (
    <div className="my-3 rounded-lg bg-gray-900 overflow-x-auto">
      {lang && (
        <div className="flex items-center justify-between px-4 py-1.5 border-b border-gray-700">
          <span className="text-xs text-gray-400 font-mono">{lang}</span>
        </div>
      )}
      <pre className="p-4 text-xs font-mono text-gray-100 whitespace-pre overflow-x-auto leading-snug">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/**
 * Inline code renderer.
 */
function InlineCode({ children }) {
  return (
    <code className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 text-xs font-mono border border-gray-200">
      {children}
    </code>
  );
}

/**
 * Custom markdown component overrides for Tailwind styling.
 */
const markdownComponents = {
  // Headings
  h1: ({ children }) => (
    <h1 className="text-xl font-bold text-gray-900 mt-6 mb-3 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-lg font-bold text-gray-900 mt-5 mb-2 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base font-semibold text-gray-900 mt-4 mb-2 first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-sm font-semibold text-gray-900 mt-3 mb-1 first:mt-0">
      {children}
    </h4>
  ),

  // Paragraphs
  p: ({ children }) => (
    <p className="text-sm text-gray-800 leading-relaxed mb-3 last:mb-0">
      {children}
    </p>
  ),

  // Lists
  ul: ({ children }) => (
    <ul className="list-disc list-outside ml-5 mb-3 space-y-1 text-sm text-gray-800">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal list-outside ml-5 mb-3 space-y-1 text-sm text-gray-800">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,

  // Code — switch between block and inline
  // react-markdown wraps fenced code blocks in <pre><code>, so we check
  // the node's parent type or use className / newlines as indicators
  code: ({ className, children, node, ...props }) => {
    // Fenced code blocks always have className OR are wrapped in <pre>
    // (the parent <pre> is unwrapped by our pre override, but className persists)
    const hasLang = !!className;
    const isMultiLine = String(children).includes("\n");
    // Check if the node's parent is a <pre> element (fenced code block)
    const parentIsPre = node?.position?.start?.column === 1;
    const isBlock = hasLang || isMultiLine || parentIsPre;
    if (isBlock) {
      return <CodeBlock className={className}>{children}</CodeBlock>;
    }
    return <InlineCode>{children}</InlineCode>;
  },

  // Wrap code blocks — react-markdown wraps code in <pre>, we handle it in CodeBlock
  pre: ({ children }) => <>{children}</>,

  // Tables
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-gray-50 border-b border-gray-200">{children}</thead>
  ),
  tbody: ({ children }) => <tbody className="divide-y divide-gray-100">{children}</tbody>,
  tr: ({ children }) => <tr>{children}</tr>,
  th: ({ children }) => (
    <th className="px-3 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2 text-sm text-gray-700 whitespace-nowrap">
      {children}
    </td>
  ),

  // Blockquotes
  blockquote: ({ children }) => (
    <blockquote className="border-l-4 border-indigo-300 bg-indigo-50 pl-4 py-2 my-3 text-sm text-gray-700 italic rounded-r">
      {children}
    </blockquote>
  ),

  // Horizontal rule
  hr: () => <hr className="my-4 border-gray-200" />,

  // Links
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-600 hover:text-indigo-800 underline"
    >
      {children}
    </a>
  ),

  // Strong / emphasis
  strong: ({ children }) => (
    <strong className="font-semibold text-gray-900">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
};

/**
 * MarkdownRenderer — renders markdown content with:
 * - GitHub-flavored markdown (tables, strikethrough, etc.)
 * - Mermaid diagram support (```mermaid blocks)
 * - Fabric.js design canvas support (```fabricjs blocks)
 * - ASCII/text block support with monospace styling
 * - Tailwind-styled headings, lists, tables, code blocks
 *
 * Props:
 *  - content: string — the markdown text
 *  - onSendToChat: (json, pngDataUrl) => void — forwarded to DesignCanvas
 */
export default function MarkdownRenderer({ content, onSendToChat }) {
  if (!content) return null;

  // Build components with onSendToChat injected into code blocks
  const components = onSendToChat
    ? {
        ...markdownComponents,
        code: ({ className, children, node, ...props }) => {
          const code = String(children).replace(/\n$/, "");
          const langMatch = className?.match(/language-(\w+)/);
          const lang = langMatch?.[1] || "";

          // Fabric.js design canvas
          if (lang === "fabricjs" || lang === "design") {
            return (
              <Suspense
                fallback={
                  <div className="my-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-8">
                    <div className="flex items-center justify-center gap-3 text-indigo-500">
                      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                        <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
                      </svg>
                      <span className="text-sm font-medium">Loading design canvas...</span>
                    </div>
                  </div>
                }
              >
                <DesignCanvas designJson={code} onSendToChat={onSendToChat} />
              </Suspense>
            );
          }

          // Delegate everything else to the original code component
          const hasLang = !!className;
          const isMultiLine = String(children).includes("\n");
          const parentIsPre = node?.position?.start?.column === 1;
          const isBlock = hasLang || isMultiLine || parentIsPre;
          if (isBlock) {
            return <CodeBlock className={className}>{children}</CodeBlock>;
          }
          return <InlineCode>{children}</InlineCode>;
        },
      }
    : markdownComponents;

  return (
    <div className="markdown-content">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
