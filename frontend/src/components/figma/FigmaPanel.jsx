import { useState, useCallback, useEffect } from "react";
import client from "@/api/client";

/**
 * Extract file key and optional node ID from a Figma URL or raw key.
 *
 * Supported URL formats:
 *   https://www.figma.com/file/ABC123/My-File
 *   https://www.figma.com/design/ABC123/My-File?node-id=0-1&...
 *   https://www.figma.com/proto/ABC123/...
 *   https://www.figma.com/board/ABC123/...
 *
 * If the input isn't a URL, treats it as a raw file key.
 *
 * Returns { fileKey: string, nodeId: string | null }
 */
function extractFigmaInfo(input) {
  const trimmed = (input || "").trim();
  if (!trimmed) return { fileKey: "", nodeId: null };

  // Try to match a Figma URL
  const urlPattern =
    /figma\.com\/(?:file|design|proto|board)\/([A-Za-z0-9]+)/i;
  const urlMatch = trimmed.match(urlPattern);

  if (urlMatch) {
    const fileKey = urlMatch[1];

    // Try to extract node-id from query params
    let nodeId = null;
    try {
      const url = new URL(trimmed);
      const rawNodeId = url.searchParams.get("node-id");
      if (rawNodeId) {
        // Figma URLs use dash (0-1), API uses colon (0:1)
        nodeId = rawNodeId.replace(/-/g, ":");
      }
    } catch {
      // Not a valid URL — just use the regex-extracted key
    }

    return { fileKey, nodeId };
  }

  // Not a URL — treat as raw file key
  return { fileKey: trimmed, nodeId: null };
}

/**
 * Produce a user-friendly error message from an API error.
 */
function friendlyError(err, rawInput) {
  const status = err.response?.status;
  const detail = err.response?.data?.detail || "";

  if (status === 400 && detail.toLowerCase().includes("token")) {
    return detail; // "No Figma token configured..." or "could not be decrypted..."
  }

  if (status === 403) {
    return "Access denied. Your Figma token may not have permission to access this file. Check that the token is valid and the file is shared with your account.";
  }

  if (status === 404) {
    // Check if user entered a long numeric string (likely a project/team ID)
    if (/^\d{10,}$/.test(rawInput?.trim())) {
      return "File not found. The value you entered looks like a numeric project or team ID. Figma file keys are short alphanumeric strings (e.g., \"8Bv0eMsXQ7\"). Try pasting the full URL from your browser instead.";
    }
    return "File not found. Please check that you pasted a valid Figma file URL or key, and that your Figma token has access to this file.";
  }

  if (detail) return detail;
  return err.message || "An unexpected error occurred.";
}

/**
 * Collapsible Figma panel for browsing a Figma file.
 * Shows file info, pages, components, design tokens, and allows exporting frames.
 *
 * Accepts full Figma URLs — automatically extracts the file key and node-id.
 */
export default function FigmaPanel({ onExport }) {
  const [open, setOpen] = useState(false);
  const [rawInput, setRawInput] = useState("");
  const [fileKey, setFileKey] = useState("");
  const [highlightNodeId, setHighlightNodeId] = useState(null);
  const [fileInfo, setFileInfo] = useState(null);
  const [pages, setPages] = useState(null);
  const [components, setComponents] = useState(null);
  const [tokens, setTokens] = useState(null);
  const [activeTab, setActiveTab] = useState("info");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(null); // node_id being exported

  // Show a preview of what was extracted from the input
  const parsed = extractFigmaInfo(rawInput);
  const parsedPreview =
    rawInput.trim() && parsed.fileKey && parsed.fileKey !== rawInput.trim()
      ? parsed
      : null;

  const fetchFileInfo = useCallback(async () => {
    const { fileKey: key, nodeId } = extractFigmaInfo(rawInput);
    if (!key) return;

    setFileKey(key);
    setHighlightNodeId(nodeId);
    setLoading(true);
    setError(null);
    setFileInfo(null);
    setPages(null);
    setComponents(null);
    setTokens(null);

    try {
      const res = await client.get(`/figma/file/${key}`);
      setFileInfo(res.data);
      setPages(res.data.pages || []);

      // If a node-id was in the URL and it matches a page, switch to Pages tab
      if (nodeId && res.data.pages?.some((p) => p.id === nodeId)) {
        setActiveTab("pages");
      }
    } catch (err) {
      setError(friendlyError(err, rawInput));
    } finally {
      setLoading(false);
    }
  }, [rawInput]);

  const fetchComponents = useCallback(async () => {
    if (!fileKey) return;
    setLoading(true);
    setError(null);
    try {
      const res = await client.get(`/figma/file/${fileKey}/components`);
      setComponents(res.data.components || []);
    } catch (err) {
      setError(friendlyError(err, rawInput));
    } finally {
      setLoading(false);
    }
  }, [fileKey, rawInput]);

  const fetchTokens = useCallback(async () => {
    if (!fileKey) return;
    setLoading(true);
    setError(null);
    try {
      const res = await client.get(`/figma/file/${fileKey}/tokens`);
      setTokens(res.data);
    } catch (err) {
      setError(friendlyError(err, rawInput));
    } finally {
      setLoading(false);
    }
  }, [fileKey, rawInput]);

  const handleExport = useCallback(
    async (nodeId, format = "png", scale = 2) => {
      setExporting(nodeId);
      setError(null);
      try {
        const res = await client.post(`/figma/file/${fileKey}/export`, {
          node_id: nodeId,
          format,
          scale,
        });
        if (onExport) onExport(res.data);
      } catch (err) {
        setError(friendlyError(err, rawInput));
      } finally {
        setExporting(null);
      }
    },
    [fileKey, onExport, rawInput]
  );

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === "components" && !components) fetchComponents();
    if (tab === "tokens" && !tokens) fetchTokens();
  };

  const tabClass = (tab) =>
    `px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
      activeTab === tab
        ? "bg-indigo-100 text-indigo-700"
        : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
    }`;

  const isHighlighted = (nodeId) => highlightNodeId && nodeId === highlightNodeId;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setOpen(!open)}
        className={`fixed top-1/2 -translate-y-1/2 z-30 px-1.5 py-6 rounded-l-lg text-xs font-medium
                   transition-all duration-200 shadow-md ${
                     open
                       ? "right-80 bg-indigo-600 text-white"
                       : "right-0 bg-white text-gray-600 border border-r-0 border-gray-200 hover:bg-gray-50"
                   }`}
        title={open ? "Close Figma panel" : "Open Figma panel"}
        style={{ writingMode: "vertical-rl" }}
      >
        Figma
      </button>

      {/* Panel */}
      <div
        className={`fixed top-14 right-0 bottom-0 z-20 bg-white border-l border-gray-200 shadow-xl
                   transition-transform duration-200 w-80 flex flex-col
                   ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-sm font-semibold text-gray-900 mb-2">
            Figma File Browser
          </h2>
          <div className="flex gap-2">
            <input
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="Paste Figma URL or file key..."
              className="flex-1 text-xs border border-gray-300 rounded-lg px-3 py-2
                         focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 focus:outline-none"
              onKeyDown={(e) => {
                if (e.key === "Enter") fetchFileInfo();
              }}
            />
            <button
              onClick={fetchFileInfo}
              disabled={!rawInput.trim() || loading}
              className="text-xs bg-indigo-600 text-white px-3 py-2 rounded-lg
                         hover:bg-indigo-700 disabled:opacity-40 transition-colors"
            >
              Load
            </button>
          </div>

          {/* Parsed preview — shows what was extracted from a URL */}
          {parsedPreview && (
            <div className="mt-1.5 text-[10px] text-indigo-600 bg-indigo-50 rounded px-2 py-1">
              <span className="text-gray-500">Key:</span>{" "}
              <span className="font-mono font-medium">{parsedPreview.fileKey}</span>
              {parsedPreview.nodeId && (
                <>
                  {" "}
                  <span className="text-gray-500 ml-1">Node:</span>{" "}
                  <span className="font-mono font-medium">{parsedPreview.nodeId}</span>
                </>
              )}
            </div>
          )}

          <p className="text-[10px] text-gray-400 mt-1">
            Paste a full Figma URL (e.g., figma.com/design/ABC123/...) or just the file key.
            The key is the alphanumeric string after /file/ or /design/ in the URL.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mt-2 text-xs text-red-600 bg-red-50 rounded-lg p-2.5 leading-relaxed">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center p-8 text-gray-400 text-sm">
            Loading...
          </div>
        )}

        {/* Content */}
        {fileInfo && !loading && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Tabs */}
            <div className="flex gap-1 p-3 border-b border-gray-100">
              <button className={tabClass("info")} onClick={() => handleTabChange("info")}>
                Info
              </button>
              <button className={tabClass("pages")} onClick={() => handleTabChange("pages")}>
                Pages
              </button>
              <button
                className={tabClass("components")}
                onClick={() => handleTabChange("components")}
              >
                Components
              </button>
              <button className={tabClass("tokens")} onClick={() => handleTabChange("tokens")}>
                Tokens
              </button>
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-4 text-xs">
              {activeTab === "info" && (
                <div className="space-y-2">
                  <div>
                    <span className="text-gray-500">Name:</span>{" "}
                    <span className="font-medium">{fileInfo.name}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Last modified:</span>{" "}
                    {fileInfo.last_modified}
                  </div>
                  <div>
                    <span className="text-gray-500">Version:</span>{" "}
                    {fileInfo.version}
                  </div>
                  <div>
                    <span className="text-gray-500">Pages:</span>{" "}
                    {fileInfo.page_count}
                  </div>
                  {highlightNodeId && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="text-gray-500 mb-1.5">Linked node from URL:</div>
                      <div className="flex items-center justify-between p-2 bg-indigo-50 rounded-lg border border-indigo-200">
                        <span className="font-mono font-medium text-indigo-700">
                          {highlightNodeId}
                        </span>
                        <button
                          onClick={() => handleExport(highlightNodeId)}
                          disabled={exporting === highlightNodeId}
                          className="text-[10px] bg-indigo-600 text-white px-2 py-1 rounded
                                     hover:bg-indigo-700 disabled:opacity-40 transition-colors"
                        >
                          {exporting === highlightNodeId ? "..." : "Export"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "pages" && pages && (
                <div className="space-y-4">
                  {pages.map((page) => (
                    <div key={page.id}>
                      {/* Page header */}
                      <div className={`flex items-center gap-2 mb-1.5 px-1 ${
                        isHighlighted(page.id) ? "text-indigo-700" : "text-gray-700"
                      }`}>
                        <span className="font-semibold">{page.name}</span>
                        {isHighlighted(page.id) && (
                          <span className="text-[9px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full">
                            linked
                          </span>
                        )}
                        <span className="text-gray-400 text-[10px]">({(page.frames || []).length} frames)</span>
                      </div>

                      {/* Frames within the page */}
                      {(page.frames || []).length === 0 ? (
                        <p className="text-gray-400 text-[10px] px-2 py-1">
                          No frames found in this page.
                        </p>
                      ) : (
                        <div className="space-y-1.5">
                          {(page.frames || []).map((frame) => (
                            <div
                              key={frame.id}
                              className={`flex items-center justify-between p-2 rounded-lg ${
                                isHighlighted(frame.id)
                                  ? "bg-indigo-50 border border-indigo-200"
                                  : "bg-gray-50"
                              }`}
                            >
                              <div className="min-w-0 mr-2">
                                <div className="font-medium truncate">
                                  {frame.name}
                                  {isHighlighted(frame.id) && (
                                    <span className="ml-1.5 text-[9px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full">
                                      linked
                                    </span>
                                  )}
                                </div>
                                <div className="text-gray-400 text-[10px]">
                                  {frame.type} &middot; {frame.id}
                                </div>
                              </div>
                              <button
                                onClick={() => handleExport(frame.id)}
                                disabled={exporting === frame.id}
                                className={`text-[10px] px-2 py-1 rounded transition-colors disabled:opacity-40 shrink-0 ${
                                  isHighlighted(frame.id)
                                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                                    : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                                }`}
                              >
                                {exporting === frame.id ? "..." : "Export"}
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "components" && components && (
                <div className="space-y-2">
                  {components.length === 0 ? (
                    <p className="text-gray-400">
                      No published components. Components must be published to
                      the team library.
                    </p>
                  ) : (
                    components.map((comp, i) => (
                      <div
                        key={i}
                        className={`p-2 rounded-lg ${
                          isHighlighted(comp.node_id)
                            ? "bg-indigo-50 border border-indigo-200"
                            : "bg-gray-50"
                        }`}
                      >
                        <div className="font-medium">
                          {comp.name}
                          {isHighlighted(comp.node_id) && (
                            <span className="ml-1.5 text-[9px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full">
                              linked
                            </span>
                          )}
                        </div>
                        {comp.containing_frame && (
                          <div className="text-gray-400">
                            Frame: {comp.containing_frame}
                          </div>
                        )}
                        {comp.description && (
                          <div className="text-gray-400 mt-0.5">
                            {comp.description}
                          </div>
                        )}
                        <button
                          onClick={() => handleExport(comp.node_id)}
                          disabled={exporting === comp.node_id}
                          className={`mt-1 text-[10px] px-2 py-1 rounded transition-colors disabled:opacity-40 ${
                            isHighlighted(comp.node_id)
                              ? "bg-indigo-600 text-white hover:bg-indigo-700"
                              : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100"
                          }`}
                        >
                          {exporting === comp.node_id ? "..." : "Export PNG"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "tokens" && tokens && (
                <div className="space-y-4">
                  {/* Colors */}
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Colors ({tokens.colors?.length || 0})
                    </h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(tokens.colors || []).map((c, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 p-1.5 bg-gray-50 rounded"
                        >
                          <div
                            className="w-5 h-5 rounded border border-gray-200 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div className="min-w-0">
                            <div className="font-mono text-[10px]">{c.hex}</div>
                            <div className="text-gray-400 truncate text-[10px]">
                              {c.name}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Typography */}
                  <div>
                    <h3 className="font-semibold text-gray-700 mb-2">
                      Typography ({tokens.text_styles?.length || 0})
                    </h3>
                    <div className="space-y-1.5">
                      {(tokens.text_styles || []).map((s, i) => (
                        <div key={i} className="p-1.5 bg-gray-50 rounded">
                          <div className="font-medium">{s.name}</div>
                          <div className="text-gray-400">
                            {s.fontFamily} {s.fontSize}px w{s.fontWeight}
                            {s.lineHeightPx
                              ? ` / ${Math.round(s.lineHeightPx)}px`
                              : ""}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
