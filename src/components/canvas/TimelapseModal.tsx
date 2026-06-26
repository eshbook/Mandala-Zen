import React, { useEffect, useState } from "react";
import { X, Download, Loader2 } from "lucide-react";
import { MandalaDefinition, ColoringHistoryEntry } from "../../types";
import { generateTimelapse } from "./generateTimelapse";
import { useTranslation } from "../../hooks/useTranslation";

interface TimelapseModalProps {
  mandala: MandalaDefinition;
  history: ColoringHistoryEntry[];
  onClose: () => void;
}

export function TimelapseModal({
  mandala,
  history,
  onClose,
}: TimelapseModalProps) {
  const { t } = useTranslation();
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  useEffect(() => {
    let active = true;

    async function create() {
      setIsGenerating(true);
      try {
        const url = await generateTimelapse(mandala, history);
        if (active) {
          setVideoUrl(url);
          setIsGenerating(false);
        }
      } catch (e) {
        console.error("Failed to generate timelapse:", e);
        if (active) setIsGenerating(false);
      }
    }

    create();

    return () => {
      active = false;
    };
  }, [mandala, history]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl max-w-lg w-full overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-lg text-slate-800 dark:text-white">
            Coloring Timelapse
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col items-center justify-center min-h-[300px]">
          {isGenerating ? (
            <div className="flex flex-col items-center space-y-4 text-brand-forest dark:text-brand-sun">
              <Loader2 className="w-10 h-10 animate-spin" />
              <p className="font-medium">Generating your timelapse...</p>
            </div>
          ) : videoUrl ? (
            <div className="w-full flex flex-col space-y-4">
              <video
                src={videoUrl}
                controls
                autoPlay
                loop
                className="w-full aspect-square bg-slate-100 dark:bg-slate-800 rounded-2xl shadow-inner object-cover"
              />
              <a
                href={videoUrl}
                download={`${mandala.name}-timelapse.webm`}
                className="flex items-center justify-center space-x-2 w-full py-3 bg-brand-forest hover:bg-brand-forest/90 text-white rounded-xl font-medium transition-colors"
              >
                <Download className="w-5 h-5" />
                <span>Download Video</span>
              </a>
            </div>
          ) : (
            <div className="text-slate-500 dark:text-slate-400">
              Failed to generate video.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
