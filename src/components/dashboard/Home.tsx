import React from 'react';
import { mandalas } from '../../data/mandalas';
import { Play, Star, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function Home({ onSelect }: { onSelect: (id: string) => void }) {
  // Simulate a daily challenge
  const today = new Date();
  const dayIndex = today.getDate() % mandalas.length;
  const dailyMandala = mandalas[dayIndex];

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full h-full overflow-y-auto">
      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Discover & Color</h1>
        <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 mt-2">Find your zen through creative expression.</p>
      </div>

      {/* Daily Challenge Hero */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl md:rounded-3xl p-6 md:p-12 text-white shadow-xl mb-8 md:mb-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
        <div className="relative z-10 w-full max-w-lg mb-8 md:mb-0">
          <div className="inline-flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-medium mb-6">
            <Star className="w-4 h-4 text-yellow-300" />
            <span>Daily Challenge • {format(today, 'MMM d')}</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">{dailyMandala.name}</h2>
          <p className="text-indigo-100 text-base md:text-lg mb-8">Take 10 minutes today to focus on your breathing and color this intricate pattern.</p>
          <button 
            onClick={() => onSelect(dailyMandala.id)}
            className="bg-white text-indigo-600 w-full md:w-auto justify-center px-8 py-4 rounded-xl font-bold text-lg hover:bg-indigo-50 transition-colors shadow-lg flex items-center space-x-3"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Start Coloring</span>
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
                  fill={i % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.4)'}
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth="2"
                />
              ))}
            </g>
          </svg>
        </div>
        
        {/* Background blobs */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-indigo-400 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000" />
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">All Patterns</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {mandalas.map(mandala => (
          <div 
            key={mandala.id}
            onClick={() => onSelect(mandala.id)}
            className="group bg-white dark:bg-slate-800 rounded-2xl p-4 md:p-6 shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all cursor-pointer flex flex-col"
          >
            <div className="aspect-square bg-slate-50 dark:bg-slate-900 rounded-xl mb-4 md:mb-6 flex items-center justify-center p-2 md:p-4">
              <svg viewBox="0 0 1000 1000" className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity">
                <g>
                  {mandala.paths.slice(0, 20).map((path) => ( // only draw a few for thumbnail speed
                    <path
                      key={path.id}
                      d={path.d}
                      fill="transparent"
                      stroke="#94a3b8"
                      strokeWidth="4"
                    />
                  ))}
                </g>
              </svg>
            </div>
            <div>
              <h4 className="font-semibold text-base md:text-lg text-slate-900 dark:text-white mb-1 truncate">{mandala.name}</h4>
              <div className="flex flex-col md:flex-row md:items-center space-y-1 md:space-y-0 md:space-x-3 text-xs md:text-sm font-medium">
                <span className={`px-2 py-0.5 rounded-md self-start ${
                  mandala.difficulty === 'easy' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                  mandala.difficulty === 'medium' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                }`}>
                  {mandala.difficulty.charAt(0).toUpperCase() + mandala.difficulty.slice(1)}
                </span>
                <span className="flex items-center text-slate-500 dark:text-slate-400">
                  <Clock className="w-3 md:w-3.5 h-3 md:h-3.5 mr-1" />
                  {mandala.difficulty === 'easy' ? '5-10m' : mandala.difficulty === 'medium' ? '15-20m' : '30m+'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
