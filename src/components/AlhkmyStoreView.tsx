import React, { useState } from 'react';
import { 
  ShoppingBag, ExternalLink, RefreshCw, Sparkles, ShieldCheck, 
  Store, Maximize2, Minimize2, CheckCircle2, ArrowRight, Zap, 
  Globe, Award, Tag, ShoppingCart
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AlhkmyStoreView: React.FC = () => {
  const { language, setActiveTab, showToast } = useApp();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const storeUrl = 'https://alhkmystore.lovable.app';

  const handleRefresh = () => {
    setIframeKey((prev) => prev + 1);
    setIsLoading(true);
    showToast('🔄 جاري إعادة تحميل متجر حكيم AI...');
  };

  const handleOpenExternal = () => {
    window.open(storeUrl, '_blank', 'noopener,noreferrer');
    showToast('🚀 تم فتح متجر حكيم AI في نافذة جديدة.');
  };

  return (
    <div className={`space-y-6 animate-fade-in pb-12 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 sm:p-6 overflow-y-auto' : 'max-w-7xl mx-auto'}`}>
      
      {/* Top Store Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/90 rounded-3xl p-6 sm:p-7 border border-amber-500/30 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-xl shadow-amber-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Store className="w-7 h-7 text-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-amber-300">
                  {language === 'ar' ? 'متجر حكيم AI 🛍️' : 'Hakeem AI Store'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-black border border-emerald-500/40 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  <span>متجر عقاري ذكي معتمد</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1 max-w-2xl">
                {language === 'ar'
                  ? 'منصة حكيم الذكية لاستكشاف أقرب العروض العقارية الموثقة والمنتجات والحلول والتثمين والخدمات التدريبية القريبة منك.'
                  : 'Hakeem smart platform for nearby verified real estate deals, products, appraisal tools, and consulting.'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-start md:justify-end">
            
            <button
              type="button"
              onClick={handleRefresh}
              className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title="إعادة تحميل المتجر"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              title={isFullscreen ? 'خروج من ملء الشاشة' : 'تكبير الشاشة'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden sm:inline">{isFullscreen ? 'تصغير' : 'ملء الشاشة'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpenExternal}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:scale-105 transition-all cursor-pointer flex items-center gap-2"
            >
              <ExternalLink className="w-4 h-4 stroke-[2.5]" />
              <span>فتح المتجر المباشر</span>
            </button>

          </div>

        </div>
      </div>

      {/* Feature Highlights Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900 dark:text-white">عروض وتخفيضات</div>
            <div className="text-[10px] text-slate-500">باقات تقييم مخصصة</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900 dark:text-white">بطاقات ودورات</div>
            <div className="text-[10px] text-slate-500">تطوير مهني مستمر</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900 dark:text-white">دفع آمن 100%</div>
            <div className="text-[10px] text-slate-500">منظومة موثقة</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-purple-500/10 text-purple-500">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-black text-slate-900 dark:text-white">تسليم فوري</div>
            <div className="text-[10px] text-slate-500">استجابة سريعة للطلبات</div>
          </div>
        </div>
      </div>

      {/* Embedded Web Frame Container */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden relative min-h-[600px] flex flex-col">
        
        {/* Frame Top Browser Bar */}
        <div className="bg-slate-100 dark:bg-slate-950 px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
            </div>
            <span className="text-slate-400 font-mono text-[11px] mr-2">https://alhkmystore.lovable.app</span>
          </div>

          <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs font-bold">
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              <span>اتصال آمن SSL</span>
            </span>
            <button 
              onClick={handleOpenExternal}
              className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>فتح النافذة</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Loading Spinner Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/40 flex items-center justify-center animate-spin">
              <RefreshCw className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                جاري الاتصال بـ متجر حكيم AI...
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                تطبيق alhkmystore.lovable.app قيد التحميل في الإطار المباشر
              </p>
            </div>
          </div>
        )}

        {/* The Live Interactive iFrame */}
        <iframe
          key={iframeKey}
          src={storeUrl}
          title="Hakeem AI Store - متجر حكيم AI"
          className="w-full flex-1 min-h-[650px] border-0"
          onLoad={() => setIsLoading(false)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        />

      </div>

    </div>
  );
};
