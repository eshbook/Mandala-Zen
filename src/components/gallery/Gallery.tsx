import React, { useEffect, useState } from "react";
import { db } from "../../db/db";
import { mandalas, getMandalaById } from "../../data/mandalas";
import { UserArtwork } from "../../types";
import { format } from "date-fns";
import { Download, Video } from "lucide-react";
import { useTranslation } from "../../hooks/useTranslation";
import { TimelapseModal } from "../canvas/TimelapseModal";

export default function Gallery({
  userId,
  onSelect,
}: {
  userId: string;
  onSelect: (id: string) => void;
}) {
  const [artworks, setArtworks] = useState<(UserArtwork & { name: string })[]>(
    [],
  );
  const [timelapseArt, setTimelapseArt] = useState<UserArtwork | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const loadGallery = async () => {
      const userArt = await db.artworks.where({ userId }).toArray();
      const enriched = userArt
        .map((art) => {
          const m = getMandalaById(art.mandalaId);
          return {
            ...art,
            name: m ? m.name : "Unknown Mandala",
          };
        })
        .sort((a, b) => b.updatedAt - a.updatedAt);
      setArtworks(enriched);
    };
    loadGallery();
  }, [userId]);

  const handleExport = (
    e: React.MouseEvent,
    art: UserArtwork & { name: string },
  ) => {
    e.stopPropagation();

    const mandala = getMandalaById(art.mandalaId);
    if (!mandala) return;

    const svgContent = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000">
        <rect width="1000" height="1000" fill="#ffffff" />
        <g>
          ${mandala.paths
            .map(
              (path) => `
            <path d="${path.d}" fill="${art.colors[path.id] || "#ffffff"}" stroke="#1e293b" stroke-width="2" />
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

          const filename = `${art.name.replace(/\\s+/g, "-").toLowerCase()}-mandala.png`;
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
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full h-full overflow-y-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">
          {t("myGallery")}
        </h1>
      </div>

      {artworks.length === 0 ? (
        <div className="text-center py-16 md:py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 mx-2 md:mx-0">
          <p className="text-slate-500 dark:text-slate-400 px-4">
            {t("galleryEmpty")}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {artworks.map((art) => (
            <div
              key={art.id}
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden cursor-pointer hover:shadow-md transition-shadow group flex flex-col"
              onClick={() => onSelect(art.mandalaId)}
            >
              <div className="aspect-square bg-slate-50 dark:bg-slate-900 p-4 md:p-6 flex items-center justify-center relative">
                {/* Minimal preview using the actual SVG but scaled down. For performance in a real app, this might be a rasterized thumbnail. */}
                <svg
                  viewBox="0 0 1000 1000"
                  className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity group-hover:scale-105 duration-500"
                >
                  <g>
                    {getMandalaById(art.mandalaId)?.paths.map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill={art.colors[path.id] || "#ffffff"}
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                </svg>
                {art.completed && (
                  <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-green-500 text-white text-[10px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 md:py-1 rounded-full shadow-sm">
                    {t("completed")}
                  </div>
                )}
              </div>
              <div className="p-3 md:p-5 border-t border-slate-100 dark:border-slate-700 flex-1 flex flex-row items-center justify-between">
                <div className="flex flex-col justify-center min-w-0 mr-2">
                  <h3 className="font-semibold text-sm md:text-lg text-slate-900 dark:text-white truncate">
                    {art.name}
                  </h3>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5 md:mt-1">
                    {format(art.updatedAt, "MMM d, yyyy")}
                  </p>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  {art.coloringHistory && art.coloringHistory.length > 0 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTimelapseArt(art);
                      }}
                      className="p-2 text-slate-400 hover:text-brand-forest dark:hover:text-brand-sun bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                      aria-label="View Timelapse"
                      title="View Timelapse"
                    >
                      <Video className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  )}
                  <button
                    onClick={(e) => handleExport(e, art)}
                    className="p-2 text-slate-400 hover:text-brand-forest dark:hover:text-brand-sun bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                    aria-label="Export as Image"
                    title="Export as Image"
                  >
                    <Download className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {timelapseArt &&
        timelapseArt.coloringHistory &&
        getMandalaById(timelapseArt.mandalaId) && (
          <TimelapseModal
            mandala={getMandalaById(timelapseArt.mandalaId)!}
            history={timelapseArt.coloringHistory}
            onClose={() => setTimelapseArt(null)}
          />
        )}
    </div>
  );
}
