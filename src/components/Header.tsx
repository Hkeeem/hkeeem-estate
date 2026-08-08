import React from 'react';
import { Building2, Sparkles, Sun, Moon, Globe, Bot, ShieldCheck, Bell, Zap, Layers, Flame, Store, Landmark, LayoutDashboard, FileText, Lock, Menu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GlobalSearchBar } from './GlobalSearchBar';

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
    setActiveTab,
    savedBuyerProfile,
    triggerMatchNotificationDemo,
    studyStreak,
    t 
  } = useApp();

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-white/85 dark:bg-slate-900/85 border-b border-slate-200/80 dark:border-slate-800 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        
        {/* Left Side: Sidebar Toggle Menu Button & Brand Logo */}
        <div className="flex items-center gap-2">
          
          {/* Main Sidebar Toggle Button */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-2.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer flex items-center gap-2 group shadow-2xs"
            title="افتح القائمة الجانبية المنسقة"
          >
            <Menu className="w-5 h-5 stroke-[2.5] group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline text-xs font-black">القائمة</span>
          </button>

          {/* Brand Logo & Name */}
          <div 
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0 mr-1"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-white">
                  {t('appName')}
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 flex items-center gap-0.5">
                  <Sparkles className="w-3 h-3" /> AI
                </span>
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 hidden lg:block">
                {t('appTagline')}
              </p>
            </div>
          </div>

        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md mx-2 hidden md:block">
          <GlobalSearchBar />
        </div>

        {/* Right Action Bar Controls */}
        <div className="flex items-center gap-2">
          
          {/* Buyer Request Notification Bell */}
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

          {/* Daily Study Streak Counter Badge */}
          <button
            onClick={() => setActiveTab('deck_builder')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500/15 via-amber-500/15 to-yellow-500/15 hover:from-orange-500/25 hover:to-yellow-500/25 text-amber-500 border border-amber-500/40 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs group"
            title={`تتابع الدراسة اليومية: ${studyStreak} أيام متتالية`}
          >
            <Flame className="w-4 h-4 text-amber-500 group-hover:scale-125 transition-transform animate-pulse" />
            <span className="text-xs font-black text-amber-600 dark:text-amber-400">
              {studyStreak} {language === 'ar' ? 'أيام' : 'Days'}
            </span>
          </button>

          {/* Admin Dashboard Quick Button */}
          <button
            onClick={() => setActiveTab('dashboard')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-indigo-600/15 hover:from-indigo-500/25 hover:to-purple-500/25 text-indigo-600 dark:text-indigo-400 border border-indigo-500/40 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs group"
            title="لوحة التحكم الإدارية"
          >
            <LayoutDashboard className="w-4 h-4 text-indigo-500 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline text-xs font-black">لوحة التحكم</span>
          </button>

          {/* Saudi Official Ecosystem Services Button */}
          <button
            onClick={() => setActiveTab('saudi_services')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-emerald-600/15 hover:from-emerald-500/25 hover:to-teal-500/25 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs group"
            title="منظومة الخدمات الحكومية العقارية (الهيئة، سكني، عقود الوساطة، إيجار)"
          >
            <Landmark className="w-4 h-4 text-emerald-500 group-hover:scale-110 transition-transform" />
            <span className="hidden xl:inline text-xs font-black">الخدمات الحكومية</span>
          </button>

          {/* Terms & Conditions Button */}
          <button
            onClick={() => setActiveTab('terms')}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer flex items-center gap-1"
            title="الشروط والأحكام وسياسة الخصوصية"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            <span className="hidden lg:inline text-xs font-semibold">الشروط والخصوصية</span>
          </button>

          {/* Alhkmy Store Quick Button */}
          <button
            onClick={() => setActiveTab('alhkmy_store')}
            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/15 via-yellow-500/15 to-orange-500/15 hover:from-amber-500/25 hover:to-orange-500/25 text-amber-500 border border-amber-500/40 transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs group"
            title="متجر الحكيمي الإلكتروني (Alhkmy Store)"
          >
            <Store className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="hidden sm:inline text-xs font-extrabold text-amber-600 dark:text-amber-300">متجر الحكيمي</span>
          </button>

          {/* Deck Builder Flashcards Quick Button */}
          <button
            onClick={() => setActiveTab('deck_builder')}
            className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5"
            title="منشئ البطاقات التعليمية (Deck Builder)"
          >
            <Layers className="w-4 h-4" />
            <span className="hidden lg:inline text-xs font-bold">البطاقات التعليمية</span>
          </button>

          {/* AI Assistant Button */}
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200/80 dark:border-slate-700 transition-all cursor-pointer shadow-2xs"
          >
            <Bot className="w-4 h-4 text-emerald-500" />
            <span className="hidden md:inline">{t('aiAssistantTitle')}</span>
          </button>

          {/* Pro Subscription Badge */}
          <button
            onClick={() => setIsSubscriptionOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs ${
              isPro
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-amber-500/20'
                : 'bg-emerald-600 text-white hover:bg-emerald-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isPro ? t('proPlan') : t('upgradeToPro')}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-800 transition-colors cursor-pointer text-xs font-bold flex items-center gap-1"
            title="تغيير اللغة / Change Language"
          >
            <Globe className="w-4 h-4" />
            <span className="uppercase">{language}</span>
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
    </header>
  );
};

