import React, { useEffect, useState } from "react";
import { db } from "../../db/db";
import { UserProgress } from "../../types";
import { Trophy, Flame, Calendar, Activity } from "lucide-react";
import { format } from "date-fns";
import { useTranslation } from "../../hooks/useTranslation";

export default function ProgressDashboard({ userId }: { userId: string }) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const loadProgress = async () => {
      let data = await db.progress.get(userId);
      if (!data) {
        data = {
          userId,
          totalCompleted: 0,
          currentStreak: 0,
          lastActivity: Date.now(),
          dailyChallengeCompleted: false,
        };
      }
      setProgress(data);
    };
    loadProgress();
  }, [userId]);

  if (!progress) return null;

  const stats = [
    {
      label: t("completedMandalas"),
      value: progress.totalCompleted,
      icon: Trophy,
      color: "text-amber-500",
      bg: "bg-amber-100 dark:bg-amber-500/20",
    },
    {
      label: t("currentStreak"),
      value: `${progress.currentStreak} ${t("days")}`,
      icon: Flame,
      color: "text-orange-500",
      bg: "bg-orange-100 dark:bg-orange-500/20",
    },
    {
      label: t("lastActivity"),
      value: format(progress.lastActivity, "MMM d, yyyy"),
      icon: Calendar,
      color: "text-blue-500",
      bg: "bg-blue-100 dark:bg-blue-500/20",
    },
    {
      label: t("dailyChallenge"),
      value: progress.dailyChallengeCompleted ? t("done") : t("pending"),
      icon: Activity,
      color: progress.dailyChallengeCompleted
        ? "text-green-500"
        : "text-slate-500",
      bg: progress.dailyChallengeCompleted
        ? "bg-green-100 dark:bg-green-500/20"
        : "bg-slate-100 dark:bg-slate-500/20",
    },
  ];

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto w-full h-full overflow-y-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
          {t("yourProgress")}
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 md:mt-2 text-sm md:text-base">
          {t("trackJourney")}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 md:p-6 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center space-x-4"
          >
            <div className={`p-3 md:p-4 rounded-xl ${stat.bg}`}>
              <stat.icon className={`w-5 h-5 md:w-6 md:h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400">
                {stat.label}
              </p>
              <p className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-700">
        <h2 className="text-lg md:text-xl font-semibold text-slate-900 dark:text-white mb-4 md:mb-6">
          {t("activityTrends")}
        </h2>
        <div className="h-48 md:h-64 flex items-center justify-center text-slate-400 dark:text-slate-500 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
          {/* We would use Recharts here for a real trend line if we had historic data array */}
          <div className="text-center px-4">
            <Activity className="w-6 h-6 md:w-8 md:h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm md:text-base">
              Keep coloring to generate your activity chart!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
