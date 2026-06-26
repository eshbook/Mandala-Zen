import React, { useState } from "react";
import { useColoringStore } from "../../store/useColoringStore";
import { useTranslation } from "../../hooks/useTranslation";

const PALETTES = [
  {
    nameKey: "vibrant",
    colors: [
      "#ef4444",
      "#f97316",
      "#f59e0b",
      "#84cc16",
      "#10b981",
      "#06b6d4",
      "#3b82f6",
      "#8b5cf6",
      "#d946ef",
      "#f43f5e",
    ],
  },
  {
    nameKey: "pastels",
    colors: [
      "#fca5a5",
      "#fdba74",
      "#fcd34d",
      "#bef264",
      "#6ee7b7",
      "#67e8f9",
      "#93c5fd",
      "#c4b5fd",
      "#f0abfc",
      "#fda4af",
    ],
  },
  {
    nameKey: "earth",
    colors: [
      "#78350f",
      "#92400e",
      "#b45309",
      "#d97706",
      "#f59e0b",
      "#166534",
      "#15803d",
      "#16a34a",
      "#4d7c0f",
      "#3f6212",
    ],
  },
  {
    nameKey: "ocean",
    colors: [
      "#082f49",
      "#0c4a6e",
      "#0369a1",
      "#0284c7",
      "#0ea5e9",
      "#38bdf8",
      "#7dd3fc",
      "#bae6fd",
      "#e0f2fe",
      "#0f766e",
    ],
  },
  {
    nameKey: "monochrome",
    colors: [
      "#0f172a",
      "#1e293b",
      "#334155",
      "#475569",
      "#64748b",
      "#94a3b8",
      "#cbd5e1",
      "#e2e8f0",
      "#f1f5f9",
      "#ffffff",
    ],
  },
];

export default function ColorPalette() {
  const { selectedColor, setColor, recentColors } = useColoringStore();
  const [activePaletteIndex, setActivePaletteIndex] = useState(1); // 0 is Recent, 1 is Vibrant
  const { t } = useTranslation();

  const displayPalettes = [
    { name: t("recent"), colors: recentColors },
    ...PALETTES.map((p) => ({
      name: t(p.nameKey as any) || p.nameKey,
      colors: p.colors,
    })),
  ];

  return (
    <div className="w-full bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex flex-col z-20 pb-safe">
      {/* Palette Selector Tabs */}
      <div className="flex overflow-x-auto no-scrollbar border-b border-slate-100 dark:border-slate-700/50">
        {displayPalettes.map((palette, idx) => (
          <button
            key={palette.name}
            onClick={() => setActivePaletteIndex(idx)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activePaletteIndex === idx
                ? "border-brand-forest text-brand-forest dark:text-brand-sun dark:border-brand-sun"
                : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {palette.name}
          </button>
        ))}
      </div>

      {/* Colors List */}
      <div className="p-4 flex overflow-x-auto no-scrollbar space-x-3 items-center min-h-[80px]">
        {displayPalettes[activePaletteIndex].colors.length === 0 ? (
          <div className="w-full text-center text-sm text-slate-400 dark:text-slate-500 italic">
            {t("selectColors")}
          </div>
        ) : (
          displayPalettes[activePaletteIndex].colors.map((color, colorIdx) => (
            <button
              key={`${color}-${colorIdx}`}
              onClick={() => setColor(color)}
              className={`flex-shrink-0 w-12 h-12 rounded-full shadow-sm hover:scale-110 transition-transform flex items-center justify-center ${
                selectedColor === color
                  ? "ring-2 ring-offset-2 ring-slate-800 dark:ring-slate-200 dark:ring-offset-slate-800 scale-110"
                  : ""
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
            >
              {selectedColor === color && (
                <div className="w-3.5 h-3.5 bg-white/40 rounded-full" />
              )}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
