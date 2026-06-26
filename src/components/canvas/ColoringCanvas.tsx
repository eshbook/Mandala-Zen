import React, { useEffect, useMemo, useState } from "react";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";
import { getMandalaById } from "../../data/mandalas";
import { useColoringStore } from "../../store/useColoringStore";
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Undo,
  Redo,
  Share2,
  Save,
  CheckCircle2,
  Volume2,
  VolumeX,
  Video,
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useSoundscape } from "../../hooks/useSoundscape";
import { useTranslation } from "../../hooks/useTranslation";
import confetti from "canvas-confetti";
import { TimelapseModal } from "./TimelapseModal";

interface ColoringCanvasProps {
  mandalaId: string;
  userId: string;
}

export default function ColoringCanvas({
  mandalaId,
  userId,
}: ColoringCanvasProps) {
  const {
    currentArtwork,
    loadArtwork,
    applyColor,
    undo,
    redo,
    historyIndex,
    history,
    markCompleted,
  } = useColoringStore();

  const { isPlaying: isSoundPlaying, toggleSound } = useSoundscape();
  const { t } = useTranslation();
  const [hasCelebrated, setHasCelebrated] = useState(false);
  const [showTimelapse, setShowTimelapse] = useState(false);

  const mandala = useMemo(() => getMandalaById(mandalaId), [mandalaId]);

  useEffect(() => {
    loadArtwork(mandalaId, userId);
    setHasCelebrated(false); // Reset celebration state when loading new artwork
  }, [mandalaId, userId, loadArtwork]);

  useEffect(() => {
    if (!mandala || !currentArtwork) return;

    const totalPaths = mandala.paths.length;
    // Count paths that actually have a color (not transparent/deleted)
    const coloredPaths = Object.keys(currentArtwork.colors).filter(
      (k) => currentArtwork.colors[k] && currentArtwork.colors[k] !== "#ffffff",
    ).length;

    // We consider it complete if all paths have a color, or just length matches.
    // The instructions say "when a user completes 100% of a mandala"
    if (
      !currentArtwork.completed &&
      Object.keys(currentArtwork.colors).length === totalPaths &&
      totalPaths > 0 &&
      !hasCelebrated
    ) {
      setHasCelebrated(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"],
      });

      // Optionally auto-mark as complete
      if (!currentArtwork.completed) {
        markCompleted();
      }

      // Give a slight delay before showing timelapse modal so they see the confetti
      setTimeout(() => setShowTimelapse(true), 2500);
    }
  }, [mandala, currentArtwork, hasCelebrated, markCompleted]);

  if (!mandala || !currentArtwork) {
    return (
      <div className="flex items-center justify-center h-full">
        Loading Canvas...
      </div>
    );
  }

  const handlePathClick = (pathId: string) => {
    applyColor(pathId);
  };

  const handleShare = async () => {
    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="${mandala.viewBox}" width="1000" height="1000">
        <rect width="1000" height="1000" fill="#ffffff" />
        <g>
          ${mandala.paths
            .map(
              (path) => `
            <path d="${path.d}" fill="${currentArtwork.colors[path.id] || "#ffffff"}" stroke="#1e293b" stroke-width="2" />
          `,
            )
            .join("")}
        </g>
      </svg>
    `;

    const svgBlob = new Blob([svgContent], {
      type: "image/svg+xml;charset=utf-8",
    });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1000;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 1000, 1000);
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(async (blob) => {
          if (!blob) return;

          const filename = `${mandala.name.replace(/\\s+/g, "-").toLowerCase()}-mandala.png`;
          const file = new File([blob], filename, { type: "image/png" });

          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
              await navigator.share({
                title: "My Mandala Artwork",
                text: "Check out the mandala I colored!",
                files: [file],
              });
            } catch (err) {
              console.error("Error sharing", err);
            }
          } else {
            const pngUrl = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.href = pngUrl;
            downloadLink.download = filename;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
          }
        }, "image/png");
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 md:p-4 bg-white dark:bg-slate-800 shadow-sm z-10 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-base md:text-xl font-medium text-slate-800 dark:text-slate-100 truncate mr-2">
          {mandala.name}
        </h2>
        <div className="flex items-center space-x-1 md:space-x-2 shrink-0">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md disabled:opacity-50"
            title={t("undo")}
          >
            <Undo className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md disabled:opacity-50"
            title={t("redo")}
          >
            <Redo className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <div className="w-px h-5 md:h-6 bg-slate-300 dark:bg-slate-600 mx-1 md:mx-2" />
          <button
            onClick={toggleSound}
            className={`p-1.5 md:p-2 rounded-md transition-colors ${
              isSoundPlaying
                ? "text-brand-forest bg-brand-leaf/20 dark:text-brand-sun dark:bg-brand-earth/50"
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
            title={t("toggleSound")}
          >
            {isSoundPlaying ? (
              <Volume2 className="w-4 h-4 md:w-5 md:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 md:w-5 md:h-5" />
            )}
          </button>
          <button
            onClick={handleShare}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md hidden sm:flex"
            title={t("share")}
          >
            <Share2 className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          {currentArtwork.coloringHistory &&
            currentArtwork.coloringHistory.length > 0 && (
              <button
                onClick={() => setShowTimelapse(true)}
                className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md hidden sm:flex"
                title="View Timelapse"
              >
                <Video className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            )}
          <button
            onClick={markCompleted}
            className={twMerge(
              "flex items-center space-x-1 px-3 py-1.5 md:px-4 md:py-2 rounded-md font-medium text-xs md:text-sm transition-colors",
              currentArtwork.completed
                ? "bg-brand-leaf/20 text-brand-forest dark:bg-brand-leaf/30 dark:text-brand-sun"
                : "bg-brand-forest text-white hover:bg-brand-forest/90 dark:bg-brand-forest dark:hover:bg-brand-forest/90",
            )}
          >
            <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span>
              {currentArtwork.completed ? t("done") : t("markComplete")}
            </span>
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center bg-slate-100 dark:bg-slate-950">
        <TransformWrapper
          initialScale={1}
          minScale={0.5}
          maxScale={5}
          centerOnInit
          wheel={{ step: 0.1 }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              {/* Zoom Controls */}
              <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 flex flex-col space-y-2 z-10">
                <button
                  onClick={() => zoomIn()}
                  title={t("zoomIn")}
                  className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105"
                >
                  <ZoomIn className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                <button
                  onClick={() => zoomOut()}
                  title={t("zoomOut")}
                  className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105"
                >
                  <ZoomOut className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                <button
                  onClick={() => resetTransform()}
                  title={t("resetZoom")}
                  className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105"
                >
                  <Maximize className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </div>

              <TransformComponent
                wrapperClass="w-full h-full flex items-center justify-center"
                contentClass="cursor-crosshair"
              >
                <svg
                  viewBox={mandala.viewBox}
                  className="w-full h-full max-w-[800px] max-h-[800px] drop-shadow-xl p-4 md:p-0"
                  style={{ touchAction: "none" }}
                >
                  <g>
                    {mandala.paths.map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill={currentArtwork.colors[path.id] || "#ffffff"}
                        stroke="#1e293b" // slate-800
                        strokeWidth="2"
                        className="transition-colors duration-200 ease-in-out hover:opacity-80"
                        onClick={() => handlePathClick(path.id)}
                      />
                    ))}
                  </g>
                </svg>
              </TransformComponent>
            </>
          )}
        </TransformWrapper>
      </div>

      {showTimelapse && currentArtwork.coloringHistory && (
        <TimelapseModal
          mandala={mandala}
          history={currentArtwork.coloringHistory}
          onClose={() => setShowTimelapse(false)}
        />
      )}
    </div>
  );
}
