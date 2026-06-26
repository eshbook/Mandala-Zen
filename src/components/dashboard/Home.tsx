import React, { useState } from "react";
import { mandalas, generateRandomMandala } from "../../data/mandalas";
import { Play, Star, Clock, Shuffle, LayoutGrid } from "lucide-react";
import { format } from "date-fns";
import { useTranslation } from "../../hooks/useTranslation";
import { twMerge } from "tailwind-merge";

const CATEGORIES = [
  "all",
  "geometric",
  "floral",
  "star",
  "abstract",
  "crystal",
] as const;

const LEVELS = ["all", "easy", "medium", "hard"] as const;

export default function Home({ onSelect }: { onSelect: (id: string) => void }) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeLevel, setActiveLevel] = useState<string>("all");

  // Simulate a daily curated mandala
  const today = new Date();
  const start = new Date(today.getFullYear(), 0, 0);
  const diff = today.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const dayIndex = dayOfYear % mandalas.length;
  const dailyMandala = mandalas[dayIndex];

  const filteredMandalas = mandalas.filter((m) => {
    const categoryMatch =
      activeCategory === "all" || m.category === activeCategory;
    const levelMatch = activeLevel === "all" || m.difficulty === activeLevel;
    return categoryMatch && levelMatch;
  });

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full h-full overflow-y-auto">
      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
          {t("discoverColor")}
        </h1>
        <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 mt-2">
          {t("findZen")}
        </p>
      </div>

      {/* Daily Challenge Hero */}
      <div className="bg-gradient-to-br from-brand-forest to-brand-leaf rounded-2xl md:rounded-3xl p-6 md:p-12 text-white shadow-xl mb-8 md:mb-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
        <div className="relative z-10 w-full max-w-lg mb-8 md:mb-0">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium mb-6">
            <Star className="w-4 h-4 text-yellow-300" />
            <span>
              {t("dailyMandala")} • {format(today, "MMM d")}
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            {dailyMandala.name}
          </h2>
          <p className="text-brand-sun text-base md:text-lg mb-8 font-medium">
            Take 10 minutes today to focus on your breathing and color this
            intricate pattern.
          </p>
          <button
            onClick={() => onSelect(dailyMandala.id)}
            className="bg-white text-brand-forest w-full md:w-auto justify-center px-8 py-4 rounded-xl font-bold text-lg hover:bg-slate-100 transition-colors shadow-lg flex items-center space-x-3"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{t("startColoring")}</span>
          </button>
        </div>

        {/* Abstract graphic representing the mandala */}
        <div className="relative z-10 w-48 h-48 md:w-80 md:h-80 opacity-90 drop-shadow-2xl self-center">
          <svg viewBox="0 0 1000 1000" className="w-full h-full">
            <g>
              {dailyMandala.paths.map((path, i) => (
                <path
                  key={path.id}
                  d={path.d}
                  fill={
                    i % 2 === 0
                      ? "rgba(255,255,255,0.2)"
                      : "rgba(255,255,255,0.4)"
                  }
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth="2"
                />
              ))}
            </g>
          </svg>
        </div>

        {/* Background blobs */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-brand-sky rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000" />
      </div>

      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
          {t("allPatterns")}
        </h3>
        <button
          onClick={() => onSelect(generateRandomMandala())}
          className="flex items-center justify-center space-x-2 bg-brand-forest hover:bg-brand-forest/90 text-white px-4 py-2.5 rounded-xl transition-colors text-sm font-medium w-full md:w-auto"
        >
          <Shuffle className="w-4 h-4" />
          <span>{t("generateRandom")}</span>
        </button>
      </div>

      {/* Categories and Levels Filter */}
      <div className="mb-6 flex flex-col space-y-3">
        <div className="overflow-x-auto no-scrollbar flex space-x-2 pb-1">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={twMerge(
                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors border",
                activeCategory === category
                  ? "bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:border-slate-200"
                  : "bg-transparent text-slate-600 border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800",
              )}
            >
              {t(`cat_${category}` as any)}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto no-scrollbar flex space-x-2 pb-1">
          {LEVELS.map((level) => (
            <button
              key={`level-${level}`}
              onClick={() => setActiveLevel(level)}
              className={twMerge(
                "px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                activeLevel === level
                  ? "bg-brand-forest/10 text-brand-forest dark:bg-brand-forest/20 dark:text-brand-sun"
                  : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
              )}
            >
              {level === "all" ? t("cat_all" as any) : t(level as any)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredMandalas.map((mandala) => (
          <div
            key={mandala.id}
            onClick={() => onSelect(mandala.id)}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 md:p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all cursor-pointer flex flex-col"
          >
            <div className="aspect-square bg-slate-50 dark:bg-slate-900 rounded-xl mb-4 md:mb-6 flex items-center justify-center p-2 md:p-4">
              <svg
                viewBox="0 0 1000 1000"
                className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity"
              >
                <g>
                  {mandala.paths.map(
                    (
                      path, // render all paths
                    ) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill="transparent"
                        stroke="#94a3b8"
                        strokeWidth="4"
                      />
                    ),
                  )}
                </g>
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-base md:text-lg text-slate-900 dark:text-white mb-1 truncate">
                {mandala.name}
              </h4>
              <div className="flex flex-col md:flex-row md:items-center space-y-1 md:space-y-0 md:space-x-3 text-xs md:text-sm font-medium">
                <span
                  className={`px-2 py-0.5 rounded-md self-start ${
                    mandala.difficulty === "easy"
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : mandala.difficulty === "medium"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  }`}
                >
                  {t(mandala.difficulty as "easy" | "medium" | "hard")}
                </span>
                <span className="flex items-center text-slate-500 dark:text-slate-400">
                  <Clock className="w-3 md:w-3.5 h-3 md:h-3.5 mr-1" />
                  {mandala.difficulty === "easy"
                    ? "5-10m"
                    : mandala.difficulty === "medium"
                      ? "15-20m"
                      : "30m+"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
