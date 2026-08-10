import React from 'react';
import { 
  Building2, Sparkles, Sun, Moon, Globe, Bot, ShieldCheck, Bell, Zap, Layers, Flame, 
  Store, Landmark, LayoutDashboard, FileText, Menu, Search, MapPin, Home, BarChart3
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlobalSearchBar } from './GlobalSearchBar';
import { ViewTab } from '../types';

export const Header: React.FC = () => {
  const { 
    language, 
    setLanguage, 
    theme, 
    toggleTheme, 
    isPro, 
    setIsSubscriptionOpen, 
    setIsAssistantOpen,
    setIsSidebarOpen,
    activeTab,
    setActiveTab,
    savedBuyerProfile,
    studyStreak,
    t 
  } = useApp();

  const navItems: { id: ViewTab; label: string; icon: React.FC<{ className?: string }>; badge?: string }[] = [
    { id: 'home', label: language === 'ar' ? 'الرئيسية والعقارات' : 'Home & Properties', icon: Home },
    { id: 'map', label: language === 'ar' ? 'الخريطة الذكية والأسعار' : 'Smart Map', icon: MapPin },
    { id: 'alhkmy_store', label: language === 'ar' ? 'متجر حكيم AI' : 'Hakeem AI Store', icon: Store, badge: 'جديد' },
    { id: 'statistics', label: language === 'ar' ? 'تقارير ومؤشرات السوق' : 'Market Intelligence', icon: BarChart3 },
    { id: 'saudi_services', label: language === 'ar' ? 'الخدمات الحكومية' : 'Gov Services', icon: Landmark, badge: 'معتمد' },
    { id: 'deck_builder', label: language === 'ar' ? 'البطاقات والأنظمة' : 'Flashcards & Rules', icon: Layers, badge: `${studyStreak}d 🔥` },
    { id: 'dashboard', label: language === 'ar' ? 'لوحة التحكم' : 'Admin Panel', icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800 transition-colors shadow-xs">
      
      {/* Top Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Left Side: Sidebar Toggle & Brand Logo */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Main Sidebar Toggle Button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer flex items-center gap-2 group shadow-2xs"
            title="افتح القائمة الجانبية الشاملة"
          >
            <Menu className="w-5 h-5 stroke-[2.5] group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline text-xs font-black">القائمة</span>
          </button>

          {/* Brand Logo & Title */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                  {t('appName')}
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-black rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 flex items-center gap-0.5">
                  <Sparkles className="w-3 h-3 text-emerald-500" /> AI
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden lg:block font-medium">
                {t('appTagline')}
              </p>
            </div>
          </div>

        </div>

        {/* Global Search Bar (Desktop) */}
        <div className="flex-1 max-w-md mx-2 hidden md:block">
          <GlobalSearchBar />
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Buyer Requests Notification Bell */}
          <button
            onClick={() => setActiveTab('smart_search')}
            className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 transition-all cursor-pointer relative"
            title={`تنبيهات الطلب العقاري المحفوظ: ${savedBuyerProfile.title}`}
          >
            <Bell className="w-4 h-4" />
            {savedBuyerProfile.notificationsEnabled && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
            )}
          </button>

          {/* Daily Study Streak Badge */}
          <button
            onClick={() => setActiveTab('deck_builder')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-yellow-500/15 hover:from-orange-500/25 hover:to-yellow-500/25 text-amber-500 border border-amber-500/40 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs group"
            title={`تتابع الدراسة اليومية: ${studyStreak} أيام متتالية`}
          >
            <Flame className="w-4 h-4 text-amber-500 group-hover:scale-125 transition-transform animate-pulse" />
            <span className="text-xs font-black text-amber-600 dark:text-amber-400">
              {studyStreak} {language === 'ar' ? 'أيام' : 'd'}
            </span>
          </button>

          {/* AI Assistant Trigger Button */}
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer shadow-2xs"
          >
            <Bot className="w-4 h-4 text-emerald-500" />
            <span className="hidden sm:inline">{t('aiAssistantTitle')}</span>
          </button>

          {/* Upgrade Pro Plan Badge */}
          <button
            onClick={() => setIsSubscriptionOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-black rounded-xl transition-all cursor-pointer shadow-xs ${
              isPro
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-amber-500/20'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden xs:inline">{isPro ? t('proPlan') : t('upgradeToPro')}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 transition-colors cursor-pointer text-xs font-bold flex items-center gap-1"
            title="تغيير اللغة / Switch Language"
          >
            <Globe className="w-4 h-4" />
            <span className="uppercase font-mono">{language}</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 transition-colors cursor-pointer"
            title="الوضع الليلي/النهاري"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>

      </div>

      {/* Navigation Menu Tab Bar */}
      <div className="border-t border-slate-200/60 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-1 py-1.5 overflow-x-auto no-scrollbar scroll-smooth">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 text-[9px] rounded-full font-black ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

    </header>
  );
};


