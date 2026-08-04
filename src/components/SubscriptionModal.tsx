import React, { useState } from 'react';
import { X, ShieldCheck, Check, Sparkles, Zap, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SubscriptionModal: React.FC = () => {
  const { isSubscriptionOpen, setIsSubscriptionOpen, setIsPro, showToast, t } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');

  if (!isSubscriptionOpen) return null;

  const handleSubscribe = () => {
    setIsPro(true);
    showToast('مبروك! تم تفعيل باقة الذكاء العقاري Pro بنجاح واستعراض الميزات الفائقة.');
    setIsSubscriptionOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-900 text-white rounded-3xl overflow-hidden border border-emerald-500/30 shadow-2xl p-6 space-y-6">
        
        {/* Close Button */}
        <button
          onClick={() => setIsSubscriptionOpen(false)}
          className="absolute top-4 left-4 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner */}
        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-extrabold border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>باقة الذكاء العقاري الذكية</span>
          </div>

          <h2 className="text-2xl font-black text-white">
            {t('upgradeToPro')}
          </h2>
          <p className="text-xs text-slate-300 max-w-sm mx-auto">
            احصل على تحليلات دقيقة وتقييم عادل غير محدود بالذكاء الاصطناعي مع فرز صفقات الفرص الاستثمارية تحت سعر السوق.
          </p>
        </div>

        {/* Billing Toggle (Monthly / Yearly) */}
        <div className="flex items-center justify-center gap-2 bg-slate-800/80 p-1.5 rounded-2xl max-w-xs mx-auto border border-slate-700">
          <button
            onClick={() => setBillingCycle('yearly')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            سنوي (خصم 30%)
          </button>
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            شهري
          </button>
        </div>

        {/* Price Tag */}
        <div className="text-center bg-black/30 p-4 rounded-2xl border border-white/5">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-4xl font-black text-emerald-400">
              {billingCycle === 'yearly' ? '79' : '99'}
            </span>
            <span className="text-sm font-bold text-slate-300">ر.س / شهرياً</span>
          </div>
          <span className="text-[11px] text-emerald-300 block mt-1">
            {billingCycle === 'yearly' ? 'تُدفع 948 ر.س سنوياً بدلاً من 1188 ر.س' : 'يمكن الإلغاء في أي وقت'}
          </span>
        </div>

        {/* Pro Features Checklist */}
        <div className="space-y-2 text-xs font-medium text-slate-200">
          <div className="flex items-center gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t('proFeature1')}</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t('proFeature2')}</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t('proFeature3')}</span>
          </div>
          <div className="flex items-center gap-2.5 bg-white/5 p-3 rounded-xl border border-white/5">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t('proFeature4')}</span>
          </div>
        </div>

        {/* CTA Subscribe Button */}
        <button
          onClick={handleSubscribe}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Zap className="w-5 h-5 fill-current" />
          <span>تفعيل باقة الذكاء العقاري Pro الآن</span>
        </button>

      </div>
    </div>
  );
};
