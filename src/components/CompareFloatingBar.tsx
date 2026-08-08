import React from 'react';
import { Scale, X, Sparkles, ArrowLeftRight, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CompareFloatingBar: React.FC = () => {
  const { 
    properties, 
    comparedPropertyIds, 
    toggleCompareProperty, 
    clearCompareProperties, 
    setIsCompareModalOpen 
  } = useApp();

  if (comparedPropertyIds.length === 0) return null;

  const selectedProperties = properties.filter(p => comparedPropertyIds.includes(p.id));

  return (
    <div className="fixed bottom-20 md:bottom-6 inset-x-4 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 z-40 max-w-xl mx-auto bg-slate-900/95 text-white p-3 sm:p-4 rounded-3xl border-2 border-amber-400/80 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-3 animate-slide-up dir-rtl">
      
      {/* Left side: Thumbnails & Title */}
      <div className="flex items-center gap-3 overflow-x-auto w-full sm:w-auto">
        <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30 shrink-0">
          <Scale className="w-5 h-5 animate-pulse" />
        </div>

        <div className="shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-xs sm:text-sm text-white">قائمة المقارنة</span>
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 font-black text-[10px]">
              {selectedProperties.length} / 4
            </span>
          </div>
          <span className="text-[11px] text-slate-300 hidden sm:block">
            حدّد حتى 4 عقارات للمقارنة المباشرة
          </span>
        </div>

        {/* Selected Properties Mini Thumbnails */}
        <div className="flex items-center -space-x-2 space-x-reverse shrink-0 pr-1">
          {selectedProperties.map((p) => (
            <div key={p.id} className="relative group shrink-0">
              <img
                src={p.images[0]}
                alt={p.title}
                className="w-9 h-9 rounded-xl object-cover border-2 border-slate-900 shadow-sm"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompareProperty(p.id);
                }}
                className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                title="إزالة من المقارنة"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Right side: Action Buttons */}
      <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
        <button
          type="button"
          onClick={() => setIsCompareModalOpen(true)}
          className="flex-1 sm:flex-none px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-amber-200 active:scale-95"
        >
          <ArrowLeftRight className="w-4 h-4" />
          <span>فتح المقارنة ({selectedProperties.length})</span>
        </button>

        <button
          type="button"
          onClick={clearCompareProperties}
          className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer border border-slate-700"
          title="إلغاء الكل"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
