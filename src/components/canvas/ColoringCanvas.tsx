import React, { useEffect, useMemo } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { mandalas } from '../../data/mandalas';
import { useColoringStore } from '../../store/useColoringStore';
import { ZoomIn, ZoomOut, Maximize, Undo, Redo, Share2, Save, CheckCircle2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ColoringCanvasProps {
  mandalaId: string;
  userId: string;
}

export default function ColoringCanvas({ mandalaId, userId }: ColoringCanvasProps) {
  const { 
    currentArtwork, 
    loadArtwork, 
    applyColor, 
    undo, 
    redo,
    historyIndex,
    history,
    markCompleted
  } = useColoringStore();

  const mandala = useMemo(() => mandalas.find(m => m.id === mandalaId), [mandalaId]);

  useEffect(() => {
    loadArtwork(mandalaId, userId);
  }, [mandalaId, userId, loadArtwork]);

  if (!mandala || !currentArtwork) {
    return <div className="flex items-center justify-center h-full">Loading Canvas...</div>;
  }

  const handlePathClick = (pathId: string) => {
    applyColor(pathId);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Mandala Artwork',
          text: 'Check out the mandala I colored!',
          url: window.location.href, // or app URL
        });
      } catch (err) {
        console.error('Error sharing', err);
      }
    } else {
      alert('Sharing is not supported on this browser.');
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden relative">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 md:p-4 bg-white dark:bg-slate-800 shadow-sm z-10 border-b border-slate-200 dark:border-slate-700">
        <h2 className="text-base md:text-xl font-medium text-slate-800 dark:text-slate-100 truncate mr-2">{mandala.name}</h2>
        <div className="flex items-center space-x-1 md:space-x-2 shrink-0">
          <button 
            onClick={undo} 
            disabled={historyIndex <= 0}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md disabled:opacity-50"
            title="Undo"
          >
            <Undo className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <button 
            onClick={redo} 
            disabled={historyIndex >= history.length - 1}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md disabled:opacity-50"
            title="Redo"
          >
            <Redo className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <div className="w-px h-5 md:h-6 bg-slate-300 dark:bg-slate-600 mx-1 md:mx-2" />
          <button 
            onClick={handleShare}
            className="p-1.5 md:p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md hidden sm:flex"
            title="Share"
          >
            <Share2 className="w-4 h-4 md:w-5 md:h-5" />
          </button>
          <button 
            onClick={markCompleted}
            className={twMerge(
              "flex items-center space-x-1 px-3 py-1.5 md:px-4 md:py-2 rounded-md font-medium text-xs md:text-sm transition-colors",
              currentArtwork.completed 
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600"
            )}
          >
            <CheckCircle2 className="w-3.5 h-3.5 md:w-4 md:h-4" />
            <span>{currentArtwork.completed ? 'Done' : 'Finish'}</span>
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
                <button onClick={() => zoomIn()} className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105">
                  <ZoomIn className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                <button onClick={() => zoomOut()} className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105">
                  <ZoomOut className="w-4 h-4 md:w-5 md:h-5" />
                </button>
                <button onClick={() => resetTransform()} className="p-2.5 md:p-3 bg-white dark:bg-slate-800 rounded-full shadow-lg text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-transform hover:scale-105">
                  <Maximize className="w-4 h-4 md:w-5 md:h-5" />
                </button>
              </div>

              <TransformComponent wrapperClass="w-full h-full flex items-center justify-center" contentClass="cursor-crosshair">
                <svg
                  viewBox={mandala.viewBox}
                  className="w-full h-full max-w-[800px] max-h-[800px] drop-shadow-xl p-4 md:p-0"
                  style={{ touchAction: 'none' }}
                >
                  <g>
                    {mandala.paths.map((path) => (
                      <path
                        key={path.id}
                        d={path.d}
                        fill={currentArtwork.colors[path.id] || '#ffffff'}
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
    </div>
  );
}
