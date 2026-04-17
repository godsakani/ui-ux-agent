import { useState, useEffect, useCallback } from "react";
import client from "@/api/client";
import { useAuthStore } from "@/stores/authStore";

export default function SettingsModal({ open, onClose }) {
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  const [figmaToken, setFigmaToken] = useState("");
  const [hasFigmaToken, setHasFigmaToken] = useState(false);

  const [aiProvider, setAiProvider] = useState("litellm_cmu");
  const [aiApiKey, setAiApiKey] = useState("");
  const [hasAiKey, setHasAiKey] = useState(false);

  const [saving, setSaving] = useState(false);
  const [savingAi, setSavingAi] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setMessage(null);
    setFigmaToken("");
    setAiApiKey("");

    client
      .get("/auth/profile")
      .then((res) => {
        setHasFigmaToken(res.data.has_figma_token || false);
        setHasAiKey(res.data.has_ai_key || false);
        setAiProvider(res.data.ai_provider || "litellm_cmu");
      })
      .catch(() => {
        setMessage({ type: "error", text: "Failed to load profile" });
      })
      .finally(() => setLoading(false));
  }, [open]);

  const handleSaveFigma = useCallback(async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await client.put("/auth/profile", {
        figma_token: figmaToken,
      });
      setHasFigmaToken(res.data.has_figma_token || false);
      setFigmaToken("");
      await fetchProfile();
      setMessage({ type: "success", text: "Figma token saved" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to save",
      });
    } finally {
      setSaving(false);
    }
  }, [figmaToken, fetchProfile]);

  const handleRemoveFigma = useCallback(async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await client.put("/auth/profile", {
        figma_token: "",
      });
      setHasFigmaToken(res.data.has_figma_token || false);
      setFigmaToken("");
      await fetchProfile();
      setMessage({ type: "success", text: "Figma token removed" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to remove",
      });
    } finally {
      setSaving(false);
    }
  }, [fetchProfile]);

  const handleSaveAi = useCallback(async () => {
    if (!aiApiKey.trim()) return;
    setSavingAi(true);
    setMessage(null);
    try {
      const res = await client.put("/auth/profile", {
        ai_api_key: aiApiKey,
        ai_provider: aiProvider,
      });
      setHasAiKey(res.data.has_ai_key || false);
      setAiApiKey("");
      await fetchProfile();
      setMessage({ type: "success", text: "AI API key saved" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to save",
      });
    } finally {
      setSavingAi(false);
    }
  }, [aiApiKey, aiProvider, fetchProfile]);

  const handleRemoveAi = useCallback(async () => {
    setSavingAi(true);
    setMessage(null);
    try {
      const res = await client.put("/auth/profile", {
        ai_api_key: "",
      });
      setHasAiKey(res.data.has_ai_key || false);
      setAiProvider("litellm_cmu");
      setAiApiKey("");
      await fetchProfile();
      setMessage({ type: "success", text: "AI API key removed" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to remove",
      });
    } finally {
      setSavingAi(false);
    }
  }, [fetchProfile]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-90 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-xl leading-none transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-gray-400 text-sm text-center py-4">
              Loading...
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  AI API key
                </h3>
                <p className="text-xs text-gray-500 mb-3">
                  Stored encrypted per account. Required before chat. Choose
                  CMU LiteLLM gateway or{" "}
                  <a
                    href="https://openrouter.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 hover:underline"
                  >
                    OpenRouter
                  </a>{" "}
                  and paste the matching API key.
                </p>

                <fieldset className="space-y-2 mb-3">
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      name="aiProvider"
                      checked={aiProvider === "litellm_cmu"}
                      onChange={() => setAiProvider("litellm_cmu")}
                      className="text-indigo-600"
                    />
                    CMU LiteLLM gateway
                  </label>
                  <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                    <input
                      type="radio"
                      name="aiProvider"
                      checked={aiProvider === "openrouter"}
                      onChange={() => setAiProvider("openrouter")}
                      className="text-indigo-600"
                    />
                    OpenRouter (paste your OpenRouter API key below)
                  </label>
                </fieldset>

                <div className="flex items-center gap-2 mb-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      hasAiKey ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                  <span className="text-xs text-gray-600">
                    {hasAiKey ? "API key configured" : "No API key yet"}
                  </span>
                </div>

                {aiProvider === "openrouter" && (
                  <p className="text-xs text-amber-800 bg-amber-50 rounded-lg px-2 py-1.5 mb-2">
                    OpenRouter: use the API key from your OpenRouter account
                    (starts with{" "}
                    <code className="text-[11px]">sk-or-...</code>).
                  </p>
                )}

                <div className="flex gap-2">
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder={
                      hasAiKey
                        ? "Enter new key to replace…"
                        : aiProvider === "openrouter"
                          ? "OpenRouter API key…"
                          : "CMU / LiteLLM API key…"
                    }
                    autoComplete="off"
                    className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2
                               focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveAi}
                    disabled={!aiApiKey.trim() || savingAi}
                    className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg
                               hover:bg-indigo-700 disabled:opacity-40 transition-colors shrink-0"
                  >
                    {savingAi ? "…" : "Save"}
                  </button>
                </div>
                {hasAiKey && (
                  <button
                    type="button"
                    onClick={handleRemoveAi}
                    disabled={savingAi}
                    className="mt-2 text-xs text-red-500 hover:text-red-600 transition-colors"
                  >
                    Remove AI API key
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">
                  Figma Personal Access Token
                </h3>
                <p className="text-xs text-gray-500 mb-3">
                  Generate at Figma → Settings → Account → Personal Access
                  Tokens. Stored encrypted.
                </p>

                <div className="flex items-center gap-2 mb-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      hasFigmaToken ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                  <span className="text-xs text-gray-600">
                    {hasFigmaToken ? "Token configured" : "No token configured"}
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="password"
                    value={figmaToken}
                    onChange={(e) => setFigmaToken(e.target.value)}
                    placeholder={
                      hasFigmaToken
                        ? "Enter new token to replace..."
                        : "Paste your Figma token..."
                    }
                    className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-2
                               focus:border-indigo-500 focus:ring-1 focus:ring-indigo-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveFigma}
                    disabled={!figmaToken.trim() || saving}
                    className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg
                               hover:bg-indigo-700 disabled:opacity-40 transition-colors shrink-0"
                  >
                    {saving ? "…" : "Save"}
                  </button>
                </div>

                {hasFigmaToken && (
                  <button
                    type="button"
                    onClick={handleRemoveFigma}
                    disabled={saving}
                    className="mt-2 text-xs text-red-500 hover:text-red-600 transition-colors"
                  >
                    Remove token
                  </button>
                )}
              </div>

              {message && (
                <div
                  className={`text-xs rounded-lg p-2 ${
                    message.type === "success"
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-500"
                  }`}
                >
                  {message.text}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-700 px-4 py-2 rounded-lg
                       hover:bg-gray-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
