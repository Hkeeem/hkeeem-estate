import React from 'react';
import { Home, Sparkles, Map, PlusCircle, Heart, BarChart3, User, Layers, Store, Landmark, LayoutDashboard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewTab } from '../types';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, favorites, decks, t } = useApp();

  const navItems: { id: ViewTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: t('home'), icon: <Home className="w-5 h-5" /> },
    { id: 'dashboard', label: 'لوحة التحكم', icon: <LayoutDashboard className="w-5 h-5 text-indigo-500" /> },
    { id: 'saudi_services', label: 'الخدمات الحكومية', icon: <Landmark className="w-5 h-5 text-emerald-500" /> },
    { id: 'alhkmy_store', label: 'متجر حكيم AI', icon: <Store className="w-5 h-5 text-amber-500" /> },
    { id: 'smart_search', label: 'البحث الذكي', icon: <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" /> },
    { id: 'deck_builder', label: 'البطاقات', icon: <Layers className="w-5 h-5 text-amber-500" />, badge: decks.length },
    { id: 'map', label: t('map'), icon: <Map className="w-5 h-5" /> },
    { id: 'add', label: t('add'), icon: <PlusCircle className="w-6 h-6 text-emerald-500" /> },
    { id: 'favorites', label: t('favorites'), icon: <Heart className="w-5 h-5" />, badge: favorites.length },
    { id: 'profile', label: t('profile'), icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 transition-colors shadow-lg">
      <div className="max-w-md mx-auto px-4 h-16 flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center w-14 py-1 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-0.5 truncate max-w-full">
                {item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-1 rounded-full bg-emerald-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
