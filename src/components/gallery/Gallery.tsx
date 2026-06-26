import React, { useEffect, useState } from 'react';
import { db } from '../../db/db';
import { mandalas } from '../../data/mandalas';
import { UserArtwork } from '../../types';
import { format } from 'date-fns';

export default function Gallery({ userId, onSelect }: { userId: string, onSelect: (id: string) => void }) {
  const [artworks, setArtworks] = useState<(UserArtwork & { name: string })[]>([]);

  useEffect(() => {
    const loadGallery = async () => {
      const userArt = await db.artworks.where({ userId }).toArray();
      const enriched = userArt.map(art => {
        const m = mandalas.find(m => m.id === art.mandalaId);
        return {
          ...art,
          name: m ? m.name : 'Unknown Mandala'
        };
      }).sort((a, b) => b.updatedAt - a.updatedAt);
      setArtworks(enriched);
    };
    loadGallery();
  }, [userId]);

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full h-full overflow-y-auto">
      <div className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Your Gallery</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 md:mt-2 text-sm md:text-base">A collection of all your beautiful creations.</p>
      </div>

      {artworks.length === 0 ? (
        <div className="text-center py-16 md:py-20 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 mx-2 md:mx-0">
          <p className="text-slate-500 dark:text-slate-400 px-4">Your gallery is empty. Start coloring to fill it up!</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
          {artworks.map(art => (
            <div 
              key={art.id} 
              className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden cursor-pointer hover:shadow-md transition-shadow group flex flex-col"
              onClick={() => onSelect(art.mandalaId)}
            >
              <div className="aspect-square bg-slate-50 dark:bg-slate-900 p-4 md:p-6 flex items-center justify-center relative">
                {/* Minimal preview using the actual SVG but scaled down. For performance in a real app, this might be a rasterized thumbnail. */}
                <svg viewBox="0 0 1000 1000" className="w-full h-full opacity-90 group-hover:opacity-100 transition-opacity group-hover:scale-105 duration-500">
                  <g>
                    {mandalas.find(m => m.id === art.mandalaId)?.paths.map(path => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill={art.colors[path.id] || '#ffffff'}
                        stroke="#1e293b"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                </svg>
                {art.completed && (
                  <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-green-500 text-white text-[10px] md:text-xs font-bold px-1.5 md:px-2 py-0.5 md:py-1 rounded-full shadow-sm">
                    Completed
                  </div>
                )}
              </div>
              <div className="p-3 md:p-5 border-t border-slate-100 dark:border-slate-700 flex-1 flex flex-col justify-center">
                <h3 className="font-semibold text-sm md:text-lg text-slate-900 dark:text-white truncate">{art.name}</h3>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-0.5 md:mt-1">
                  {format(art.updatedAt, 'MMM d, yyyy')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
