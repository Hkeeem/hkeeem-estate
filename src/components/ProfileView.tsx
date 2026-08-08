import React from 'react';
import { 
  User, ShieldCheck, Heart, Building2, Globe, Sun, Moon, 
  MessageCircle, Sparkles, LogOut, ChevronLeft, Award, Flame, Layers, Store, ExternalLink,
  LayoutDashboard, FileText, Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DailyStudyChart } from './DailyStudyChart';
import { BadgeSystem } from './BadgeSystem';

export const ProfileView: React.FC = () => {
  const { 
    properties, 
    favorites, 
    isPro, 
    setIsSubscriptionOpen, 
    setIsFeedbackOpen, 
    language, 
    setLanguage, 
    theme, 
    toggleTheme, 
    setActiveTab, 
    studyStreak,
    t 
  } = useApp();

  const userProperties = properties.filter(p => p.seller.phone === '+966500000000');

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* User Info Header Card */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col sm:flex-row items-center gap-5">
        <div className="relative">
          <img
            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80"
            alt="المستخدم"
            className="w-20 h-20 rounded-3xl object-cover border-4 border-emerald-500 shadow-md"
          />
          <div className="absolute -bottom-1 -right-1 p-1 rounded-full bg-emerald-500 text-white">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="text-center sm:text-right space-y-1 flex-1">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              عبدالله السليمان
            </h2>
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-300 dark:border-emerald-800">
              حساب موثق
            </span>
          </div>
          <p className="text-xs text-slate-500">
            مستثمر وعضو في منصة الذكاء العقاري • +966501234567
          </p>
        </div>

        <button
          onClick={() => setIsSubscriptionOpen(true)}
          className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-md cursor-pointer ${
            isPro
              ? 'bg-amber-500 text-white'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>{isPro ? 'عضوية Pro نشطة' : 'ترقية الحساب'}</span>
        </button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div 
          onClick={() => setActiveTab('deck_builder')}
          className="bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-slate-800/20 p-4 rounded-2xl border border-amber-500/30 shadow-2xs text-center cursor-pointer hover:border-amber-400 transition-all group"
          title="انقر للانتقال إلى مجموعات البطاقات والتمرن"
        >
          <Flame className="w-5 h-5 text-amber-500 mx-auto mb-1 group-hover:scale-125 transition-transform animate-pulse" />
          <span className="text-lg font-black text-amber-500 dark:text-amber-400 block">
            {studyStreak} أيام
          </span>
          <span className="text-[11px] font-bold text-amber-600 dark:text-amber-300">تتابع الدراسة 🔥</span>
        </div>

        <div 
          onClick={() => setActiveTab('favorites')}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-2xs text-center cursor-pointer hover:border-emerald-500 transition-colors"
        >
          <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
          <span className="text-lg font-black text-slate-900 dark:text-white block">
            {favorites.length}
          </span>
          <span className="text-[11px] text-slate-500">{t('favorites')}</span>
        </div>

        <div 
          onClick={() => setActiveTab('add')}
          className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-2xs text-center cursor-pointer hover:border-emerald-500 transition-colors"
        >
          <Building2 className="w-5 h-5 text-emerald-500 mx-auto mb-1" />
          <span className="text-lg font-black text-slate-900 dark:text-white block">
            {userProperties.length}
          </span>
          <span className="text-[11px] text-slate-500">عقاراتي المعلنة</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-2xs text-center">
          <Sparkles className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <span className="text-lg font-black text-slate-900 dark:text-white block">
            24
          </span>
          <span className="text-[11px] text-slate-500">تقييمات الذكاء</span>
        </div>
      </div>

      {/* Alhkmy Store Banner Card */}
      <div 
        onClick={() => setActiveTab('alhkmy_store')}
        className="bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-orange-500/15 p-5 rounded-3xl border border-amber-500/40 shadow-sm flex items-center justify-between gap-4 cursor-pointer hover:border-amber-400 transition-all group"
      >
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 group-hover:scale-110 transition-transform">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black text-sm text-slate-900 dark:text-white">
                متجر الحكيمي الإلكتروني (Alhkmy Store)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[10px] font-black">
                جديد
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              تصفح العروض والمنتجات والدورات والخدمات التقييمية الخاصة بمتجر الحكيمي
            </p>
          </div>
        </div>
        <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1 shrink-0 group-hover:translate-x-[-2px] transition-transform">
          <span>تصفح</span>
          <ChevronLeft className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
        </div>
      </div>

      {/* Daily Study Activity Recharts Chart */}
      <DailyStudyChart />

      {/* Flashcard & Study Goal Reward Badge System */}
      <BadgeSystem />

      {/* Settings List */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-1 text-xs font-bold text-slate-800 dark:text-slate-200">
        
        {/* Language option */}
        <div 
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <Globe className="w-4 h-4 text-emerald-500" />
            <span>لغة التطبيق / Language</span>
          </div>
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 uppercase">
            {language}
          </span>
        </div>

        {/* Theme option */}
        <div 
          onClick={toggleTheme}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            <span>الوضع الداكن / النهار</span>
          </div>
          <span className="text-xs font-extrabold text-slate-500">
            {theme === 'dark' ? 'داكن' : 'فاتح'}
          </span>
        </div>

        {/* Feedback option */}
        <div 
          onClick={() => setIsFeedbackOpen(true)}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-4 h-4 text-teal-500" />
            <span>إرسال تقييم أو ملحوظة</span>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </div>

        {/* Admin Dashboard */}
        <div 
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-4 h-4 text-indigo-500" />
            <span>لوحة التحكم الإدارية</span>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </div>

        {/* Terms and Conditions */}
        <div 
          onClick={() => setActiveTab('terms')}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <FileText className="w-4 h-4 text-emerald-500" />
            <span>الشروط والأحكام</span>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </div>

        {/* Privacy Policy */}
        <div 
          onClick={() => setActiveTab('privacy')}
          className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <Lock className="w-4 h-4 text-teal-500" />
            <span>سياسة الخصوصية</span>
          </div>
          <ChevronLeft className="w-4 h-4 text-slate-400" />
        </div>

      </div>

    </div>
  );
};
