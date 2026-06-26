import React, { useState, useEffect } from "react";
import BottomNav from "./components/layout/BottomNav";
import TopBar from "./components/layout/TopBar";
import Home from "./components/dashboard/Home";
import Gallery from "./components/gallery/Gallery";
import ProgressDashboard from "./components/dashboard/ProgressDashboard";
import ColoringCanvas from "./components/canvas/ColoringCanvas";
import ColorPalette from "./components/canvas/ColorPalette";
import { useColoringStore } from "./store/useColoringStore";
import { useSettingsStore } from "./store/useSettingsStore";
import { useTranslation } from "./hooks/useTranslation";
import { syncFromCloud, syncToCloud } from "./firebase/sync";
import { auth } from "./firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import { v4 as uuidv4 } from "uuid";

export default function App() {
  const [currentView, setCurrentView] = useState("home"); // 'home', 'gallery', 'progress', 'canvas'
  const [activeMandalaId, setActiveMandalaId] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>("");
  const { setOffline } = useColoringStore();
  const { theme, language } = useSettingsStore();
  const { t } = useTranslation();

  useEffect(() => {
    // Apply Theme
    if (
      theme === "dark" ||
      (theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  useEffect(() => {
    // Apply Language Direction
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    // Listen for Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      let uid = user?.uid;

      // Fallback to local storage UUID if not signed in
      if (!uid) {
        uid = localStorage.getItem("mandala_user_id") || "";
        if (!uid) {
          uid = uuidv4();
          localStorage.setItem("mandala_user_id", uid);
        }
      }

      setUserId(uid);

      if (user) {
        // Initial sync if logged in
        await syncFromCloud(uid);
        await syncToCloud(uid);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Periodic sync
    const syncInterval = setInterval(() => {
      if (navigator.onLine && auth.currentUser) {
        syncToCloud(userId);
      }
    }, 30000); // 30 seconds

    // Online/Offline detection
    const handleOnline = () => {
      setOffline(false);
      if (userId && auth.currentUser) syncToCloud(userId);
    };
    const handleOffline = () => setOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(syncInterval);
    };
  }, [setOffline, userId]);

  const handleSelectMandala = (id: string) => {
    setActiveMandalaId(id);
    setCurrentView("canvas");
  };

  const handleBackToNav = () => {
    setActiveMandalaId(null);
    setCurrentView("home");
  };

  if (!userId) return null;

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Main App Layout */}
      {currentView !== "canvas" && (
        <div className="flex flex-col h-full w-full">
          <TopBar />
          <main className="flex-1 overflow-y-auto pb-20">
            {currentView === "home" && <Home onSelect={handleSelectMandala} />}
            {currentView === "gallery" && (
              <Gallery userId={userId} onSelect={handleSelectMandala} />
            )}
            {currentView === "progress" && (
              <ProgressDashboard userId={userId} />
            )}
          </main>
          <BottomNav currentView={currentView} onChangeView={setCurrentView} />
        </div>
      )}

      {/* Canvas Layout */}
      {currentView === "canvas" && activeMandalaId && (
        <div className="flex flex-col flex-1 w-full h-full">
          {/* Top minimal nav for canvas */}
          <div className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-4 shrink-0">
            <button
              onClick={handleBackToNav}
              className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 flex items-center"
            >
              {language === "ar" ? "→ " : "← "}
              {t("backToDashboard")}
            </button>
          </div>

          <div className="flex flex-col flex-1 overflow-hidden relative">
            <div className="flex-1 w-full relative">
              <ColoringCanvas mandalaId={activeMandalaId} userId={userId} />
            </div>
            <ColorPalette />
          </div>
        </div>
      )}
    </div>
  );
}
