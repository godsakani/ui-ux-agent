import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "./Header.jsx";
import Sidebar from "./Sidebar.jsx";
import SettingsModal from "@/components/settings/SettingsModal.jsx";
import { useAuthStore } from "@/stores/authStore";

export default function AppLayout() {
  const fetchProfile = useAuthStore((s) => s.fetchProfile);
  const profile = useAuthStore((s) => s.profile);
  const profileLoading = useAuthStore((s) => s.profileLoading);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const needsAiKey =
    !profileLoading && profile !== null && profile.has_ai_key === false;

  return (
    <div className="h-screen flex flex-col">
      <Header onOpenSettings={() => setSettingsOpen(true)} />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-hidden bg-gray-50 relative">
          {needsAiKey && (
            <div
              className="absolute inset-0 z-60 bg-gray-50/95 backdrop-blur-[1px] flex flex-col
                         items-center justify-center px-6 text-center"
            >
              <p className="text-sm font-medium text-gray-900 max-w-md">
                Add your AI API key in Settings to use the design agent.
              </p>
              <p className="mt-2 text-xs text-gray-500 max-w-md">
                Use your CMU LiteLLM gateway key, or switch to OpenRouter and
                paste your OpenRouter API key.
              </p>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="mt-4 text-sm bg-indigo-600 text-white px-5 py-2.5 rounded-lg
                           hover:bg-indigo-700 transition-colors"
              >
                Open Settings
              </button>
            </div>
          )}
          {profileLoading && !needsAiKey && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-gray-50/80 text-sm text-gray-500">
              Loading…
            </div>
          )}
          <Outlet />
        </main>
      </div>
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
