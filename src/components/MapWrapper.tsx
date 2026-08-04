import React, { useState } from 'react';
import { Property } from '../types';
import { MapPin, Navigation, Sparkles, Building2, Eye, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/mockProperties';

interface MapWrapperProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
}

export const MapWrapper: React.FC<MapWrapperProps> = ({ properties, onSelectProperty }) => {
  const { setSelectedProperty, t } = useApp();
  const [selectedPin, setSelectedPin] = useState<Property | null>(properties[0] || null);
  const [activeCity, setActiveCity] = useState<string>('الرياض');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);

  // Filter properties by active city on map
  const cityProperties = properties.filter(p => p.city === activeCity);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };

  // Helper to determine heat blob color and glow based on AI Score
  const getHeatStyle = (score: number) => {
    if (score >= 9.0) {
      return {
        bg: 'from-emerald-400/50 via-teal-500/30 to-transparent',
        border: 'border-emerald-400',
        badgeBg: 'bg-emerald-500 text-white',
        label: 'ممتاز جداً (9.0+)',
        size: 'w-48 h-48',
      };
    } else if (score >= 8.0) {
      return {
        bg: 'from-teal-400/40 via-cyan-500/25 to-transparent',
        border: 'border-teal-400',
        badgeBg: 'bg-teal-600 text-white',
        label: 'جيد جداً (8.0+)',
        size: 'w-40 h-40',
      };
    } else {
      return {
        bg: 'from-amber-400/40 via-yellow-500/20 to-transparent',
        border: 'border-amber-400',
        badgeBg: 'bg-amber-600 text-white',
        label: 'متوسط (7.0+)',
        size: 'w-32 h-32',
      };
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-10rem)] min-h-[520px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-lg bg-slate-950 flex flex-col">
      
      {/* Top Map Control Bar */}
      <div className="absolute top-4 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        
        {/* City Jump Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-md overflow-x-auto max-w-full no-scrollbar">
          {CITIES.filter(c => c.id !== 'all').map((city) => (
            <button
              key={city.id}
              onClick={() => setActiveCity(city.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeCity === city.id
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {city.nameAr}
            </button>
          ))}
        </div>

        {/* Heatmap & Info Toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-extrabold backdrop-blur-md transition-all border shadow-lg cursor-pointer ${
              showHeatmap
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 ring-2 ring-emerald-500/40'
                : 'bg-slate-900/80 text-slate-200 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${showHeatmap ? 'text-amber-300 animate-spin-slow' : 'text-slate-400'}`} />
            <span>خريطة تقييم الذكاء (AI Score Heatmap)</span>
            {showHeatmap && (
              <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
            )}
          </button>
        </div>

      </div>

      {/* Simulated Interactive Map Canvas */}
      <div className="relative flex-1 w-full h-full bg-slate-900 overflow-hidden">
        
        {/* Satellite Map Background Grid & Roads Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-60" />
        
        {/* Vector Simulated Roads */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-slate-800/80" strokeWidth="3" fill="none">
          <path d="M 0 120 Q 300 180, 600 100 T 1200 300" strokeWidth="8" className="stroke-slate-800" />
          <path d="M 200 0 Q 180 400, 450 800" strokeWidth="12" className="stroke-slate-800/90" />
          <path d="M 0 450 Q 500 500, 1000 420" strokeWidth="6" className="stroke-emerald-950/40" />
          <circle cx="450" cy="400" r="180" strokeWidth="2" strokeDasharray="6 6" className="stroke-emerald-500/30" />
        </svg>

        {/* Center Compass Icon */}
        <div className="absolute top-20 right-4 z-10 p-2.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 text-emerald-400">
          <Compass className="w-5 h-5 animate-spin-slow" />
        </div>

        {/* AI Score Heatmap Legend Box (Shown when showHeatmap is enabled) */}
        {showHeatmap && (
          <div className="absolute top-20 left-4 z-20 bg-slate-900/90 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-3 shadow-xl space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold pb-1.5 border-b border-slate-800">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>مقياس كثافة التقييم (AI Score)</span>
            </div>
            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                  <span className="text-slate-200 font-semibold">ممتاز جداً</span>
                </div>
                <span className="text-emerald-400 font-bold">9.0 - 10.0</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50" />
                  <span className="text-slate-200 font-semibold">جيد جداً</span>
                </div>
                <span className="text-teal-400 font-bold">8.0 - 8.9</span>
              </div>
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
                  <span className="text-slate-200 font-semibold">متوسط</span>
                </div>
                <span className="text-amber-400 font-bold">7.0 - 7.9</span>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Pins & AI Score Heat Blobs on Map */}
        <div className="absolute inset-0 flex items-center justify-center p-8">
          <div className="relative w-full max-w-2xl h-96">
            
            {/* Heatmap Overlay Blobs Layer */}
            {showHeatmap && cityProperties.map((prop, idx) => {
              const posX = 15 + ((idx * 37) % 70);
              const posY = 20 + ((idx * 43) % 65);
              const heat = getHeatStyle(prop.aiMetrics.aiScore);

              return (
                <div
                  key={`heat-${prop.id}`}
                  style={{ top: `${posY}%`, right: `${posX}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full bg-radial ${heat.bg} ${heat.size} blur-2xl opacity-90 transition-all duration-700`}
                />
              );
            })}

            {cityProperties.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-center p-6">
                <Building2 className="w-12 h-12 text-slate-600 mb-2" />
                <p className="font-bold">لا توجد عقارات مضافة في {activeCity} حتى الآن</p>
                <p className="text-xs text-slate-500 mt-1">قم بإضافة أول عقار بالذكاء الاصطناعي الآن</p>
              </div>
            ) : (
              cityProperties.map((prop, idx) => {
                // Determine mock position on canvas
                const posX = 15 + ((idx * 37) % 70);
                const posY = 20 + ((idx * 43) % 65);
                const isSelected = selectedPin?.id === prop.id;
                const heat = getHeatStyle(prop.aiMetrics.aiScore);

                return (
                  <div
                    key={prop.id}
                    onClick={() => {
                      setSelectedPin(prop);
                    }}
                    style={{ top: `${posY}%`, right: `${posX}%` }}
                    className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-all cursor-pointer group ${
                      isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                    }`}
                  >
                    {/* Pin Bubble */}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl shadow-xl border font-bold text-xs whitespace-nowrap backdrop-blur-md transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-white border-emerald-300 ring-4 ring-emerald-500/30'
                        : showHeatmap
                          ? 'bg-slate-900/95 text-white border-emerald-500/60 shadow-emerald-500/20 shadow-lg'
                          : 'bg-slate-900/90 text-slate-100 border-slate-700 hover:border-emerald-500'
                    }`}>
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      
                      {/* Show AI Score prominently when heatmap is enabled */}
                      {showHeatmap ? (
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${heat.badgeBg}`}>
                            {prop.aiMetrics.aiScore.toFixed(1)}/10
                          </span>
                          <span className="text-[11px] text-slate-200">{formatCurrency(prop.price)} ر.س</span>
                        </div>
                      ) : (
                        <span>{formatCurrency(prop.price)} ر.س</span>
                      )}
                    </div>

                    {/* Pulse Effect for selected pin */}
                    {isSelected && (
                      <span className="absolute -inset-1 rounded-2xl bg-emerald-400/40 animate-ping pointer-events-none" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Selected Property Preview Drawer at Bottom of Map */}
        {selectedPin && (
          <div className="absolute bottom-4 inset-x-4 z-20 pointer-events-auto">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <img
                  src={selectedPin.images[0]}
                  alt={selectedPin.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>تقييم الذكاء الاصطناعي: {selectedPin.aiMetrics.aiScore}/10</span>
                  </div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">
                    {selectedPin.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedPin.district} • {selectedPin.area} م² • {selectedPin.rooms} غرف
                  </p>
                  <p className="text-sm font-extrabold text-emerald-400 mt-1">
                    {formatCurrency(selectedPin.price)} ر.س
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={() => setSelectedProperty(selectedPin)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{t('details')}</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
