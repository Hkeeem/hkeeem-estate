import React from 'react';
import { PROPERTY_TYPES_LIST } from '../data/mockProperties';
import { useApp } from '../context/AppContext';
import { 
  Building2, Home, Castle, MapPin, Store, Briefcase, Trees,
  Sparkles, Clock, ArrowDownNarrowWide, ArrowUpWideNarrow, Zap, Tag, Flame
} from 'lucide-react';

export const CategoryFilter: React.FC = () => {
  const { filters, setFilters, language } = useApp();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Home': return <Home className="w-4 h-4" />;
      case 'Castle': return <Castle className="w-4 h-4" />;
      case 'MapPin': return <MapPin className="w-4 h-4" />;
      case 'Store': return <Store className="w-4 h-4" />;
      case 'Briefcase': return <Briefcase className="w-4 h-4" />;
      case 'Trees': return <Trees className="w-4 h-4" />;
      default: return <Building2 className="w-4 h-4" />;
    }
  };

  const quickSelectOptions = [
    {
      id: 'newest',
      labelAr: 'الأحدث تداولاً',
      labelEn: 'Newest',
      icon: <Clock className="w-3.5 h-3.5" />,
      action: () => setFilters((prev) => ({ ...prev, sortBy: 'newest' })),
      isActive: filters.sortBy === 'newest',
    },
    {
      id: 'ai_score',
      labelAr: 'أعلى تقييم ذكي',
      labelEn: 'High AI Score',
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-400" />,
      action: () => setFilters((prev) => ({ ...prev, sortBy: 'ai_score' })),
      isActive: filters.sortBy === 'ai_score',
      highlight: true,
    },
    {
      id: 'price_asc',
      labelAr: 'الأقل سعراً',
      labelEn: 'Lowest Price',
      icon: <ArrowDownNarrowWide className="w-3.5 h-3.5" />,
      action: () => setFilters((prev) => ({ ...prev, sortBy: 'price_asc' })),
      isActive: filters.sortBy === 'price_asc',
    },
    {
      id: 'price_desc',
      labelAr: 'الأعلى سعراً',
      labelEn: 'Highest Price',
      icon: <ArrowUpWideNarrow className="w-3.5 h-3.5" />,
      action: () => setFilters((prev) => ({ ...prev, sortBy: 'price_desc' })),
      isActive: filters.sortBy === 'price_desc',
    }
  ];

  return (
    <div className="space-y-2.5">
      {/* Quick Select Pills Bar (وصول سريع) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] font-black shrink-0">
          <Zap className="w-3.5 h-3.5 fill-amber-500" />
          <span>{language === 'ar' ? 'وصول سريع:' : 'Quick Select:'}</span>
        </div>

        {quickSelectOptions.map((opt) => {
          const label = language === 'ar' ? opt.labelAr : opt.labelEn;
          return (
            <button
              key={opt.id}
              onClick={opt.action}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap text-xs font-bold transition-all cursor-pointer border shrink-0 ${
                opt.isActive
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 font-black scale-[1.02]'
                  : opt.highlight
                    ? 'bg-slate-900/80 dark:bg-slate-800 text-amber-400 border-amber-500/40 hover:bg-amber-500/10'
                    : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-700/80 hover:border-amber-400/60'
              }`}
            >
              {opt.icon}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Property Types Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar scroll-smooth">
        {PROPERTY_TYPES_LIST.map((item) => {
          const isSelected = filters.type === item.id;
          const label = language === 'ar' ? item.labelAr : item.labelEn;

          return (
            <button
              key={item.id}
              onClick={() => setFilters((prev) => ({ ...prev, type: item.id as any }))}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-2xl whitespace-nowrap text-xs font-bold transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20 scale-[1.02]'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500'
              }`}
            >
              {getIcon(item.iconName)}
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

