import React from "react";
import { Home, Image as ImageIcon, BarChart3 } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";

interface BottomNavProps {
  currentView: string;
  onChangeView: (view: string) => void;
}

export default function BottomNav({
  currentView,
  onChangeView,
}: BottomNavProps) {
  const { t } = useTranslation();

  const navItems = [
    {
      id: "home",
      label: t("discoverColor").split(" ")[0] || "Discover",
      icon: Home,
    },
    { id: "gallery", label: t("gallery"), icon: ImageIcon },
    { id: "progress", label: t("progress"), icon: BarChart3 },
  ];

  return (
    <nav className="fixed bottom-0 w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-50 px-6 py-2 pb-safe">
      <div className="flex items-center justify-between max-w-md mx-auto">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex flex-col items-center justify-center space-y-1 p-2 w-20 transition-colors ${
                isActive
                  ? "text-brand-forest dark:text-brand-leaf"
                  : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
              }`}
            >
              <item.icon
                className={`w-6 h-6 ${isActive ? "fill-brand-leaf/30 dark:fill-brand-forest/50" : ""}`}
              />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
