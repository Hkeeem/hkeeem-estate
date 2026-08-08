import React, { useEffect } from 'react';
import { 
  X, Building2, Home, Sparkles, Map, PlusCircle, Heart, LineChart, 
  Store, Landmark, BookOpen, LayoutDashboard, User, FileText, 
  ShieldCheck, MessageSquare, Sun, Moon, Flame, Crown, ChevronLeft, Bot, ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewTab } from '../types';

export const Sidebar: React.FC = () => {
  const { 
    isSidebarOpen, 
    setIsSidebarOpen, 
    activeTab, 
    setActiveTab, 
    theme, 
    toggleTheme, 
    isPro, 
    setIsSubscriptionOpen, 
    setIsAssistantOpen,
    setIsFeedbackOpen,
    studyStreak,
    savedBuyerProfile
  } = useApp();

  // Close sidebar on ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen, setIsSidebarOpen]);

  if (!isSidebarOpen) return null;

  const handleNavClick = (tab: ViewTab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  };

  const navCategories = [
    {
      title: 'الرئيسية والاستكشاف',
      items: [
        { id: 'home' as ViewTab, label: 'استكشاف العقارات', icon: Home, badge: null, desc: 'عروض ومزاد العقارات الموثقة' },
        { id: 'smart_search' as ViewTab, label: 'المطابقة الذكية للطلبات', icon: Sparkles, badge: savedBuyerProfile.notificationsEnabled ? 'تنشيط 🔔' : null, desc: 'مطابقة العروض والطلبات آلياً' },
        { id: 'map' as ViewTab, label: 'الخريطة التفاعلية', icon: Map, badge: null, desc: 'استكشاف بالأحياء والموقع' },
        { id: 'add' as ViewTab, label: 'إضافة عرض أو طلب', icon: PlusCircle, badge: 'مجاناً', desc: 'إعلان موثق بترخيص الهيئة' },
        { id: 'favorites' as ViewTab, label: 'العقارات المفضلة', icon: Heart, badge: null, desc: 'العقارات المحفوظة للمراجعة' },
      ]
    },
    {
      title: 'أدوات وتحليلات السوق الذكية',
      items: [
        { id: 'statistics' as ViewTab, label: 'مؤشرات وتقارير السوق', icon: LineChart, badge: 'AI', desc: 'تحليل أسعار أمتار الأحياء والنمو' },
        { id: 'alhkmy_store' as ViewTab, label: 'متجر حكيم الذكي', icon: Store, badge: 'جديد', desc: 'خدمات التقييم والتسويق الاحترافي والحلول الذكية' },
        { id: 'saudi_services' as ViewTab, label: 'المنصات والخدمات الحكومية', icon: Landmark, badge: 'معتمد', desc: 'سكني، إيجار، بلدي، وافي، الملاك' },
        { id: 'deck_builder' as ViewTab, label: 'البطاقات واختبارات المعرفة', icon: BookOpen, badge: `${studyStreak} أيام 🔥`, desc: 'منشئ البطاقات التقييمية ومراجعة الأنظمة' },
        { id: 'dashboard' as ViewTab, label: 'لوحة التحكم والمؤشرات', icon: LayoutDashboard, badge: 'إدارة', desc: 'إحصائيات المنصة والعمليات' },
      ]
    },
    {
      title: 'الحساب والأمان',
      items: [
        { id: 'profile' as ViewTab, label: 'الملف الشخصي والتفضيلات', icon: User, badge: null, desc: 'بيانات الحساب وتراخيص الفال' },
        { id: 'terms' as ViewTab, label: 'الشروط والأحكام', icon: FileText, badge: null, desc: 'ضوابط استخدام المنصة والإعلانات' },
        { id: 'privacy' as ViewTab, label: 'سياسة الخصوصية والأمان', icon: ShieldCheck, badge: null, desc: 'حماية وتشفير البيانات العقارية' },
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden dir-rtl">
      
      {/* Backdrop */}
      <div 
        onClick={() => setIsSidebarOpen(false)}
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity animate-fade-in"
      />

      {/* Drawer Container */}
      <div className="fixed inset-y-0 right-0 max-w-full flex">
        <div className="w-screen max-w-sm bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-200/80 dark:border-slate-800 flex flex-col justify-between animate-slide-left">
          
          {/* TOP SIDEBAR HEADER */}
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>منصة الحكمي</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/20">
                      AI 2026
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    المرجع العقاري الذكي والحلول الموثوقة
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User Account / Membership Summary Card */}
            <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 font-black text-sm flex items-center justify-center shadow-xs">
                  A
                </div>
                <div>
                  <span className="text-xs font-black text-slate-900 dark:text-white block">
                    مستثمر موثق
                  </span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <Crown className="w-3 h-3 text-amber-500" />
                    عضوية برو المتقدمة
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsSubscriptionOpen(true);
                  setIsSidebarOpen(false);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-[11px] font-black transition-all cursor-pointer"
              >
                ترقية
              </button>
            </div>
          </div>

          {/* SIDEBAR NAVIGATION LINKS BODY */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
            
            {navCategories.map((cat, idx) => (
              <div key={idx} className="space-y-2">
                <h3 className="text-[11px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-2">
                  {cat.title}
                </h3>

                <div className="space-y-1">
                  {cat.items.map((item) => {
                    const IconComp = item.icon;
                    const isActive = activeTab === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full p-2.5 rounded-2xl transition-all flex items-center justify-between text-right cursor-pointer group ${
                          isActive
                            ? 'bg-emerald-600 text-white font-black shadow-md shadow-emerald-600/20'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl transition-colors ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400'
                          }`}>
                            <IconComp className="w-4 h-4" />
                          </div>

                          <div>
                            <span className="text-xs font-bold block">
                              {item.label}
                            </span>
                            <span className={`text-[10px] line-clamp-1 ${
                              isActive ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'
                            }`}>
                              {item.desc}
                            </span>
                          </div>
                        </div>

                        {item.badge && (
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                            isActive 
                              ? 'bg-white/20 text-white' 
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* AI Assistant Direct Launcher inside Sidebar */}
            <div className="p-4 rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white space-y-3 border border-emerald-500/30">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs text-white">
                    مساعد الحكمي العقاري الذكي
                  </h4>
                  <p className="text-[10px] text-slate-300">
                    استفسر عن التقييم، التمويل، وأنظمة عقار
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsAssistantOpen(true);
                  setIsSidebarOpen(false);
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" />
                <span>بدء المحادثة الذكية الآن</span>
              </button>
            </div>

          </div>

          {/* SIDEBAR FOOTER ACTIONS */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
            
            {/* Quick Actions Bar */}
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              
              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-400" />
                    <span>الوضع النهارِي</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-indigo-500" />
                    <span>الوضع الليلة</span>
                  </>
                )}
              </button>

              {/* Support & Feedback Button */}
              <button
                onClick={() => {
                  setIsFeedbackOpen(true);
                  setIsSidebarOpen(false);
                }}
                className="p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-emerald-500" />
                <span>الملاحظات</span>
              </button>

            </div>

            <div className="text-center pt-1">
              <span className="text-[10px] text-slate-400 dark:text-slate-600 block">
                تطبيق الحكمي العقاري v2.6 • معتمد وموثق
              </span>
            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
