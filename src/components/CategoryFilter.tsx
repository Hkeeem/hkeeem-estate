import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PROPERTY_TYPES_LIST } from '../data/mockProperties';
import { useApp } from '../context/AppContext';
import { 
  Building2, Home, Castle, MapPin, Store, Briefcase, Trees,
  Sparkles, Clock, ArrowDownNarrowWide, ArrowUpWideNarrow, Zap, RotateCcw, Filter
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

  const hasActiveCustomFilters = filters.type !== 'all' || filters.sortBy !== 'newest' || filters.city !== 'all' || filters.status !== 'all';

  const resetFilters = () => {
    setFilters({
      type: 'all',
      status: 'all',
      city: 'all',
      sortBy: 'newest',
    });
  };

  return (
    <div className="space-y-2.5">
      {/* Quick Select Pills Bar (وصول سريع) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scroll-smooth">
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[11px] font-black shrink-0">
          <Zap className="w-3.5 h-3.5 fill-amber-500 animate-pulse" />
          <span>{language === 'ar' ? 'وصول سريع:' : 'Quick Select:'}</span>
        </div>

        <div className="flex items-center gap-1.5 relative">
          {quickSelectOptions.map((opt) => {
            const label = language === 'ar' ? opt.labelAr : opt.labelEn;
            return (
              <motion.button
                key={opt.id}
                onClick={opt.action}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap text-xs font-bold cursor-pointer border shrink-0 transition-colors ${
                  opt.isActive
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20 font-black'
                    : opt.highlight
                      ? 'bg-slate-900/80 dark:bg-slate-800 text-amber-400 border-amber-500/40 hover:bg-amber-500/10'
                      : 'bg-white/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-700/80 hover:border-amber-400/60'
                }`}
              >
                {opt.isActive && (
                  <motion.div
                    layoutId="activeQuickSelectGlow"
                    className="absolute inset-0 rounded-xl bg-amber-400/20 pointer-events-none -z-10"
                    transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {opt.icon}
                  <span>{label}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Reset Filters Quick Button if customized */}
        <AnimatePresence>
          {hasActiveCustomFilters && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={resetFilters}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 text-xs font-bold cursor-pointer shrink-0 transition-colors"
              title={language === 'ar' ? 'إعادة ضبط التصفية' : 'Reset Filters'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'إعادة ضبط' : 'Reset'}</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Property Types Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar scroll-smooth">
        {PROPERTY_TYPES_LIST.map((item) => {
          const isSelected = filters.type === item.id;
          const label = language === 'ar' ? item.labelAr : item.labelEn;

          return (
            <motion.button
              key={item.id}
              onClick={() => setFilters((prev) => ({ ...prev, type: item.id as any }))}
              whileHover={{ scale: 1.04, y: -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className={`relative flex items-center gap-2 px-3.5 py-2 rounded-2xl whitespace-nowrap text-xs font-bold cursor-pointer border shrink-0 transition-colors ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/25 font-black'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500'
              }`}
            >
              {isSelected && (
                <motion.div
                  layoutId="activeCategoryPill"
                  className="absolute inset-0 rounded-2xl bg-emerald-600 -z-10 shadow-md shadow-emerald-600/30"
                  transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                {getIcon(item.iconName)}
                <span>{label}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};


