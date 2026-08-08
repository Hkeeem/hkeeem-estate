import React, { useState } from 'react';
import { 
  FileText, ShieldCheck, Lock, CheckCircle2, Scale, Building2, 
  HelpCircle, Eye, ChevronRight, Landmark, ExternalLink, Printer,
  FileCheck, AlertCircle
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TermsAndPrivacyView: React.FC<{ initialTab?: 'terms' | 'privacy' }> = ({ initialTab = 'terms' }) => {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialTab);

  const handlePrint = () => {
    window.print();
    showToast('🖨️ تم تجهيز الوثيقة الرسمية للطباعة');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20 animate-fade-in">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-700/80 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center font-black shadow-lg shadow-emerald-500/20 shrink-0">
              <Scale className="w-7 h-7 stroke-[2.2]" />
            </div>

            <div>
              <h1 className="text-xl sm:text-2xl font-black text-white">
                الوثائق القانونية والسياسات التنظيمية
              </h1>
              <p className="text-xs text-slate-300 mt-1 font-medium">
                مطابقة لأنظمة الهيئة العامة للعقار (REGA) ونظام حماية البيانات الشخصية (PDPL) بالمملكة
              </p>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-2xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-black transition-all flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>طباعة الوثيقة</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-2 pt-6 border-t border-white/10 mt-6">
          <button
            onClick={() => setActiveTab('terms')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'terms'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>الشروط والأحكام (Terms of Service)</span>
          </button>

          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-5 py-2.5 rounded-2xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'privacy'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>سياسة الخصوصية (Privacy Policy)</span>
          </button>
        </div>
      </div>

      {/* TERMS AND CONDITIONS CONTENT */}
      {activeTab === 'terms' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 leading-relaxed text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
          
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                اتفاقية الشروط والأحكام لاستخدام منصة الحكيمي العقارية
              </h2>
              <span className="text-[11px] text-slate-400 block mt-1">آخر تحديث: 1447 هـ / 2026 م</span>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-xs font-black">
              نسخة معتمدة نظامياً
            </span>
          </div>

          <div className="space-y-6">
            
            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-black">1</span>
                <span>المقدمة والالتزام بالتراخيص الحكومية</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                تُعد منصة الحكيمي العقارية تطبيقاً معتمداً وملتزماً بالأنظمة واللوائح الصادرة عن <strong>الهيئة العامة للعقار (REGA)</strong> بالمملكة العربية السعودية. باستخدامك لهذه المنصة، فإنك توافق التزامك التام بكافة الشروط الموضحة أدناه وأنك تخضع لنظام الوساطة العقارية ولائحته التنفيذية.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-black">2</span>
                <span>رخصة فال والترخيص الإعلاني</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                يُلزم جميع ممارسي التسويق والوساطة العقارية عبر المنصة بإدراج <strong>رخصة فال</strong> الخاصة بهم وكذلك الحصول على <strong>ترخيص إعلاني عقاري موثق</strong> لكل عقار معروض على المنصة. تُحظر الإعلانات الوهمية أو غير المرخصة وتتعرض للحجب الفوري والملاحقة النظامية.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-black">3</span>
                <span>عمولة الوساطة والعقود الإلكترونية</span>
              </h3>
              <ul className="list-disc pr-5 space-y-1 text-slate-600 dark:text-slate-400">
                <li>تحدد عمولة الوساطة بنسبة 2.5% كحد أقصى ما لم يتم الاتفاق كتابياً بخلاف ذلك وفقاً للوائح الهيئة العامة للعقار.</li>
                <li>يتم توثيق عقود الإيجار السكنية والتجارية عبر الربط مع <strong>منصة إيجار الوطنية</strong> الرسمية.</li>
                <li>يتم إبرام كافة صفقات البيع والشراء بموجب عقود وساطة عقارية إلكترونية موحدة.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-black">4</span>
                <span>إخلاء المسؤولية عن تقييمات الذكاء الاصطناعي</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                أدوات الذكاء الاصطناعي التنبؤية بالأسعار والتقييم الفوري المتاحة في المنصة (Gemini AI Predictor) تقدم مؤشرات استرشادية مبنية على بيانات السوق والذكاء الاصطناعي، ولا تُعتبر تثميناً رسمياً هندسياً أو صكاً قانونياً ملزماً إلا بعد اعتماد مقيم عقاري معتمد لدى الهيئة السعودية للمقيّمين المعتمدين (تقييم).
              </p>
            </section>

          </div>

          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between">
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              باستخدامك للتطبيق، فأنت تقر بموافقتك الكاملة على جميع هذه الشروط والأحكام.
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          </div>

        </div>
      )}

      {/* PRIVACY POLICY CONTENT */}
      {activeTab === 'privacy' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-8 leading-relaxed text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
          
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                سياسة الخصوصية وحماية البيانات الشخصية (PDPL)
              </h2>
              <span className="text-[11px] text-slate-400 block mt-1">وفقاً لنظام حماية البيانات الشخصية الصادر بالمرسوم الملكي</span>
            </div>

            <span className="px-3 py-1 rounded-full bg-teal-500/10 text-teal-600 dark:text-teal-400 border border-teal-500/20 text-xs font-black flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              <span>خصوصية محمية</span>
            </span>
          </div>

          <div className="space-y-6">
            
            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center text-xs font-black">1</span>
                <span>جمع البيانات الشخصية وطبيعتها</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                نقوم بجمع البيانات الضروية فقط لتقديم الخدمات العقارية، وتتضمن: الاسم، رقم التواصل، البريد الإلكتروني، تفاصيل العروض والطلبات العقارية، ورخصة فال أو الهوية عند توثيق العقود الرسمية عبر المنصات الحكومية.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center text-xs font-black">2</span>
                <span>أغراض استخدام البيانات</span>
              </h3>
              <ul className="list-disc pr-5 space-y-1 text-slate-600 dark:text-slate-400">
                <li>التحقق من التراخيص العقارية لدى الهيئة العامة للعقار.</li>
                <li>تسهيل إصدار عقود الوساطة وتوثيق عقود الإيجار.</li>
                <li>حساب استحقاق التمويل السكني التقديري عبر حاسبة سكني.</li>
                <li>تقديم خدمات التنبؤ بالأسعار والتوصيات المخصصة بواسطة الذكاء الاصطناعي.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center text-xs font-black">3</span>
                <span>مشاركة البيانات والأمان السيبراني</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                نلتزم بعدم بيع أو مشاركة بياناتك الشخصية مع أي أطراف ثالثة لأغراض تسويقية. تشارك البيانات فقط مع الجهات الحكومية والمنصات المعتمدة (مثل شبكة إيجار والهيئة العامة للعقار) عند طلبك لتوثيق العقود والتراخيص. وتُشفر جميع البيانات وفق أعلى معايير الأمان السيبراني.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-600 flex items-center justify-center text-xs font-black">4</span>
                <span>حقوق المستخدم في التحكم ببياناته</span>
              </h3>
              <p className="text-slate-600 dark:text-slate-400">
                يحق لك في أي وقت الوصول إلى بياناتك الشخصية، تعديلها، أو طلب حذف حسابك نهائياً من المنصة عبر التواصل مع فريق الدعم الفني لحماية البيانات.
              </p>
            </section>

          </div>

          <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-500/30 flex items-center justify-between">
            <span className="font-bold text-teal-800 dark:text-teal-300">
              بياناتك الشخصية محمية ومشفرة وفق أعلى المعايير الوطنية السعودية.
            </span>
            <Lock className="w-5 h-5 text-teal-500 shrink-0" />
          </div>

        </div>
      )}

    </div>
  );
};
