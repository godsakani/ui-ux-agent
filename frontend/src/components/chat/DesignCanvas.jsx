import { useRef, useEffect, useCallback, useState } from "react";
import { useDesignCanvas } from "@/hooks/useDesignCanvas";

/**
 * DesignCanvas — Interactive Fabric.js canvas for AI-generated designs.
 *
 * Renders a Fabric.js canvas from JSON, with toolbar for zoom, export, undo/redo.
 * Users can select, move, and resize elements interactively.
 *
 * Props:
 *  - designJson: string | object — The Fabric.js JSON to render
 *  - onSendToChat: (json, pngDataUrl) => void — Send canvas state back to AI
 *  - canvasWidth: number — Canvas width (default 1200)
 *  - canvasHeight: number — Canvas height (default 800)
 */
export default function DesignCanvas({
  designJson,
  onSendToChat,
  canvasWidth = 1200,
  canvasHeight = 800,
}) {
  const canvasElRef = useRef(null);
  const wrapperRef = useRef(null);
  const initializedRef = useRef(false);
  const [renderError, setRenderError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    initCanvas,
    disposeCanvas,
    loadDesign,
    fitToContent,
    zoom,
    zoomIn,
    zoomOut,
    resetZoom,
    exportAsPng,
    exportAsSvg,
    getDesignJson,
    undo,
    redo,
    deleteSelected,
    canUndo,
    canRedo,
  } = useDesignCanvas();

  // Initialize canvas on mount
  useEffect(() => {
    if (canvasElRef.current && !initializedRef.current) {
      initCanvas(canvasElRef.current, canvasWidth, canvasHeight);
      initializedRef.current = true;
    }
    return () => {
      initializedRef.current = false;
      disposeCanvas();
    };
  }, []);

  // Load design when JSON changes
  useEffect(() => {
    if (!designJson || !initializedRef.current) return;

    // Try to parse — during streaming, the JSON may be incomplete
    try {
      const data =
        typeof designJson === "string" ? JSON.parse(designJson) : designJson;
      setRenderError(null);
      loadDesign(data);
    } catch {
      // During streaming, JSON is incomplete — show placeholder
      setRenderError("loading");
    }
  }, [designJson, loadDesign]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle if canvas wrapper is focused or contains focus
      if (!wrapperRef.current?.contains(document.activeElement) &&
          document.activeElement !== wrapperRef.current) {
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
        e.preventDefault();
        undo();
      }
      if (e.key === "z" && (e.ctrlKey || e.metaKey) && e.shiftKey) {
        e.preventDefault();
        redo();
      }
      if (e.key === "=" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        zoomIn();
      }
      if (e.key === "-" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        zoomOut();
      }
      if (e.key === "0" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        fitToContent();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteSelected, undo, redo, zoomIn, zoomOut, fitToContent]);

  // Mouse wheel zoom
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) zoomIn();
        else zoomOut();
      }
    };

    wrapper.addEventListener("wheel", handleWheel, { passive: false });
    return () => wrapper.removeEventListener("wheel", handleWheel);
  }, [zoomIn, zoomOut]);

  const handleExportPng = useCallback(() => {
    const dataUrl = exportAsPng();
    if (!dataUrl) return;

    const link = document.createElement("a");
    link.download = "design-export.png";
    link.href = dataUrl;
    link.click();
  }, [exportAsPng]);

  const handleExportSvg = useCallback(() => {
    const svg = exportAsSvg();
    if (!svg) return;

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = "design-export.svg";
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  }, [exportAsSvg]);

  const handleSendToChat = useCallback(() => {
    if (!onSendToChat) return;
    const json = getDesignJson();
    const pngDataUrl = exportAsPng();
    onSendToChat(json, pngDataUrl);
  }, [onSendToChat, getDesignJson, exportAsPng]);

  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => !prev);
  }, []);

  // If the JSON is still streaming (can't parse), show a placeholder
  if (renderError === "loading") {
    return (
      <div className="my-3 rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-8">
        <div className="flex items-center justify-center gap-3 text-indigo-500">
          <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
            <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-75" />
          </svg>
          <span className="text-sm font-medium">Rendering design...</span>
        </div>
      </div>
    );
  }

  const containerClass = isFullscreen
    ? "fixed inset-0 z-[90] bg-white flex flex-col"
    : "my-3 rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden";

  return (
    <div className={containerClass} ref={wrapperRef} tabIndex={0}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
        {/* Zoom controls */}
        <div className="flex items-center gap-1 mr-2">
          <ToolbarButton onClick={zoomOut} title="Zoom out (Ctrl+-)">
            <MinusIcon />
          </ToolbarButton>
          <span className="text-xs text-gray-500 font-mono w-12 text-center select-none">
            {Math.round(zoom * 100)}%
          </span>
          <ToolbarButton onClick={zoomIn} title="Zoom in (Ctrl+=)">
            <PlusIcon />
          </ToolbarButton>
          <ToolbarButton onClick={fitToContent} title="Fit to content (Ctrl+0)">
            <FitIcon />
          </ToolbarButton>
          <ToolbarButton onClick={resetZoom} title="Reset zoom">
            <ResetIcon />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-gray-300 mx-1" />

        {/* History controls */}
        <div className="flex items-center gap-1 mr-2">
          <ToolbarButton onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
            <UndoIcon />
          </ToolbarButton>
          <ToolbarButton onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
            <RedoIcon />
          </ToolbarButton>
          <ToolbarButton onClick={deleteSelected} title="Delete selected (Del)">
            <TrashIcon />
          </ToolbarButton>
        </div>

        <div className="w-px h-5 bg-gray-300 mx-1" />

        {/* Export controls */}
        <div className="flex items-center gap-1">
          <ToolbarButton onClick={handleExportPng} title="Export as PNG">
            <span className="text-[10px] font-bold">PNG</span>
          </ToolbarButton>
          <ToolbarButton onClick={handleExportSvg} title="Export as SVG">
            <span className="text-[10px] font-bold">SVG</span>
          </ToolbarButton>
        </div>

        <div className="flex-1" />

        {/* Send to AI + Fullscreen */}
        <div className="flex items-center gap-1">
          {onSendToChat && (
            <button
              onClick={handleSendToChat}
              className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-indigo-600
                         bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
              title="Send current design to AI for feedback"
            >
              <SendIcon />
              Send to AI
            </button>
          )}
          <ToolbarButton onClick={toggleFullscreen} title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}>
            {isFullscreen ? <ShrinkIcon /> : <ExpandIcon />}
          </ToolbarButton>
        </div>
      </div>

      {/* Canvas */}
      <div
        className={`relative bg-gray-100 overflow-hidden ${
          isFullscreen ? "flex-1" : ""
        }`}
        style={isFullscreen ? {} : { height: `${Math.min(canvasHeight, 600)}px` }}
      >
        <canvas ref={canvasElRef} />
      </div>
    </div>
  );
}

/* ── Toolbar button wrapper ── */
function ToolbarButton({ onClick, disabled, title, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="p-1.5 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-200
                 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
    >
      {children}
    </button>
  );
}

/* ── SVG Icons (inline, tiny) ── */
function MinusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function FitIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}
function ResetIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
    </svg>
  );
}
function UndoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
    </svg>
  );
}
function RedoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}
function SendIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}
function ExpandIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
    </svg>
  );
}
function ShrinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
    </svg>
  );
}
