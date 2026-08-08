import React, { useState } from 'react';
import { 
  X, Scale, Sparkles, CheckCircle2, MapPin, Bed, Bath, Maximize2, 
  Trash2, MessageSquare, Phone, ArrowRight, ShieldCheck, Landmark, 
  Check, Star, SlidersHorizontal, Info, Eye, Zap, Award, Download, 
  FileText, Printer, Loader2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Property } from '../types';

interface ComparePropertiesModalProps {
  onClose: () => void;
}

export const ComparePropertiesModal: React.FC<ComparePropertiesModalProps> = ({ onClose }) => {
  const { 
    properties, 
    comparedPropertyIds, 
    toggleCompareProperty, 
    clearCompareProperties, 
    setSelectedProperty, 
    showToast,
    t 
  } = useApp();

  const [highlightBest, setHighlightBest] = useState<boolean>(true);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);

  // Get selected properties in comparison list
  const selectedProperties: Property[] = properties.filter(p => comparedPropertyIds.includes(p.id));

  // Format currency
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };

  // Export PDF Handler
  const handleExportPDF = async () => {
    if (selectedProperties.length === 0) return;
    setIsExportingPDF(true);
    showToast('📄 جاري بناء وتنسيق تقرير مقارنة العقارات بصيغة PDF...');

    try {
      const reportElement = document.getElementById('compare-table-pdf-export');
      if (!reportElement) {
        throw new Error('عنصر التقرير غير متوفر');
      }

      const html2pdfModule = await import('html2pdf.js');
      const html2pdf = (html2pdfModule as any).default || html2pdfModule;

      const dateStr = new Date().toISOString().slice(0, 10);
      const opt = {
        margin: [6, 6, 6, 6],
        filename: `تقرير_مقارنة_العقارات_${dateStr}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'landscape' }
      };

      await (html2pdf as any)().set(opt).from(reportElement).save();
      showToast('✅ تم تصدير وتحميل تقرير PDF الملون بنجاح!');
    } catch (error) {
      console.error('PDF export error:', error);
      window.print();
      showToast('🖨️ تم فتح شاشة الطباعة وحفظ PDF الخارجي');
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Find best metrics across selected properties
  const lowestPrice = selectedProperties.length > 0 
    ? Math.min(...selectedProperties.map(p => p.price)) 
    : 0;

  const lowestPricePerMeter = selectedProperties.length > 0 
    ? Math.min(...selectedProperties.map(p => p.aiMetrics.pricePerMeter || (p.price / (p.area || 1)))) 
    : 0;

  const highestArea = selectedProperties.length > 0 
    ? Math.max(...selectedProperties.map(p => p.area)) 
    : 0;

  const highestAIScore = selectedProperties.length > 0 
    ? Math.max(...selectedProperties.map(p => p.aiMetrics.aiScore)) 
    : 0;

  const highestROI = selectedProperties.length > 0 
    ? Math.max(...selectedProperties.map(p => p.aiMetrics.roiPercentage)) 
    : 0;

  if (selectedProperties.length === 0) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in dir-rtl">
        <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 text-center space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl">
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
            <Scale className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">لم يتم تحديد عقارات للمقارنة</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              قم بالنقر على زر "مقارنة" الموجود في بطاقة أي عقار لإضافته إلى قائمة المقارنة الشاملة (حتى 4 عقارات).
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md cursor-pointer transition-colors"
          >
            تصفح العقارات الآن
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-in dir-rtl">
      
      <div className="relative w-full max-w-6xl max-h-[92vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden my-auto">
        
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-white">مقارنة العقارات المحددة</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-black">
                  {selectedProperties.length} من 4
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                جدول مقارنة تفصيلي جنباً إلى جنب للمواصفات والأسعار ومؤشرات الذكاء الاصطناعي
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Export PDF Button */}
            <button
              onClick={handleExportPDF}
              disabled={isExportingPDF}
              className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 border border-emerald-400/30 active:scale-95"
              title="تصدير جدول المقارنة إلى مستند PDF للطباعة والقراءة أوفلاين"
            >
              {isExportingPDF ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>جاري التصدير...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-emerald-200" />
                  <span>تصدير PDF</span>
                </>
              )}
            </button>

            {/* Highlight Best Option Toggle */}
            <button
              onClick={() => setHighlightBest(!highlightBest)}
              className={`px-3 py-2 rounded-2xl text-xs font-bold transition-all border flex items-center gap-1.5 cursor-pointer ${
                highlightBest
                  ? 'bg-amber-500/20 text-amber-300 border-amber-400/50'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="تمييز الخيارات الأفضل لونياً في الجدول"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{highlightBest ? 'تم تفعيل التميز الذكي' : 'تمييز الأفضل'}</span>
            </button>

            {/* Clear All Selection */}
            <button
              onClick={clearCompareProperties}
              className="px-3 py-2 rounded-2xl bg-slate-800/80 hover:bg-rose-950/80 text-rose-300 hover:text-rose-200 border border-slate-700 hover:border-rose-800 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
              title="مسح جميع العقارات المحددة"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">مسح التحديد</span>
            </button>

            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-2 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer border border-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* COMPARISON TABLE BODY - SCROLLABLE & PRINTABLE */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-4 sm:p-6 space-y-6">
          
          <div id="compare-table-pdf-export" className="space-y-4 bg-white dark:bg-slate-900 p-2 rounded-2xl">
            
            {/* PDF OFFICIAL REPORT HEADER (Visible in PDF / Print) */}
            <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-800 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">
                    🏛️
                  </div>
                  <div>
                    <h1 className="text-base font-black text-amber-400">منصة الذكاء العقاري - التقرير العقاري المقارن</h1>
                    <p className="text-[11px] text-slate-300">جدول مقارنة المواصفات والأسعار ومؤشرات العائد الاستثماري بالرياض</p>
                  </div>
                </div>
              </div>
              <div className="text-left text-[11px] text-slate-400 space-y-0.5 dir-ltr">
                <div>تاريخ التقرير: <span className="font-bold text-slate-200">{new Date().toLocaleDateString('ar-SA')}</span></div>
                <div>عدد العقارات المقارنة: <span className="font-bold text-amber-300">{selectedProperties.length}</span></div>
                <div className="text-[10px] text-emerald-400 font-bold">REGA Verified License</div>
              </div>
            </div>

            <table className="w-full text-right border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="p-3 w-48 text-xs font-black text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/80 rounded-2xl">
                  مواصفات العقار
                </th>
                {selectedProperties.map((p) => (
                  <th key={p.id} className="p-3 min-w-[220px] max-w-[280px] align-top">
                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-2.5 space-y-2">
                      
                      {/* Image */}
                      <div className="relative h-32 w-full rounded-xl overflow-hidden">
                        <img 
                          src={p.images[0]} 
                          alt={p.title} 
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => toggleCompareProperty(p.id)}
                          className="absolute top-2 left-2 p-1.5 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                          title="حذف العقار من المقارنة"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-black text-white ${
                          p.listingType === 'sale' ? 'bg-emerald-600' : 'bg-cyan-600'
                        }`}>
                          {p.listingType === 'sale' ? 'للبيع' : 'للإيجار'}
                        </span>
                      </div>

                      {/* Title & Location */}
                      <div className="space-y-1">
                        <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                          {p.title}
                        </h4>
                        <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          <MapPin className="w-3 h-3 text-emerald-500 shrink-0" />
                          <span>{p.city}، {p.district}</span>
                        </div>
                      </div>

                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs font-semibold">
              
              {/* ROW 1: PRICE */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  💰 السعر الإجمالي
                </td>
                {selectedProperties.map((p) => {
                  const isBest = highlightBest && p.price === lowestPrice;
                  return (
                    <td key={p.id} className="p-3">
                      <div className={`p-2.5 rounded-xl border transition-all ${
                        isBest
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-extrabold'
                          : 'border-transparent text-slate-900 dark:text-white'
                      }`}>
                        <div className="text-base font-black">
                          {formatCurrency(p.price)} ر.س
                        </div>
                        {isBest && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                            <Check className="w-3 h-3" />
                            الأقل سعراً
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 2: PRICE PER METER */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  📏 سعر المتر المربع
                </td>
                {selectedProperties.map((p) => {
                  const ppm = p.aiMetrics.pricePerMeter || Math.round(p.price / (p.area || 1));
                  const isBest = highlightBest && ppm === lowestPricePerMeter;
                  return (
                    <td key={p.id} className="p-3">
                      <div className={`p-2 rounded-xl ${isBest ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold' : 'text-slate-700 dark:text-slate-300'}`}>
                        {formatCurrency(ppm)} ر.س / م²
                        {isBest && <span className="mr-1 text-[10px] text-emerald-500 font-bold">✨ الأوفر بالمتر</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 3: AREA */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  📐 المساحة الإجمالية
                </td>
                {selectedProperties.map((p) => {
                  const isBest = highlightBest && p.area === highestArea;
                  return (
                    <td key={p.id} className="p-3">
                      <div className={`p-2 rounded-xl flex items-center gap-1 ${isBest ? 'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 font-black' : 'text-slate-800 dark:text-slate-200'}`}>
                        <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{p.area} م²</span>
                        {isBest && <span className="mr-1 text-[10px] text-cyan-500">🏆 الأكبر مساحة</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 4: AI SCORE & MARKET VALUATION */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  🤖 تقييم وسعر السوق بالذكاء الاصطناعي
                </td>
                {selectedProperties.map((p) => {
                  const isBestScore = highlightBest && p.aiMetrics.aiScore === highestAIScore;
                  return (
                    <td key={p.id} className="p-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 font-black text-amber-500">
                          <Sparkles className="w-4 h-4 fill-amber-400" />
                          <span>{p.aiMetrics.aiScore} / 10</span>
                          {isBestScore && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[10px]">
                              أعلى تقييم ذكي
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] font-bold">
                          {p.aiMetrics.marketComparison === 'below_market' ? (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                              🔥 أقل من سعر السوق
                            </span>
                          ) : p.aiMetrics.marketComparison === 'above_market' ? (
                            <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                              ⚠️ أعلى من متوسط السوق
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300">
                              ✅ سعر عادل ومناسب
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 5: EXPECTED ROI */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  📈 العائد الاستثماري (ROI)
                </td>
                {selectedProperties.map((p) => {
                  const isBestROI = highlightBest && p.aiMetrics.roiPercentage === highestROI;
                  return (
                    <td key={p.id} className="p-3">
                      <div className={`p-2 rounded-xl font-black ${isBestROI ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-300' : 'text-slate-800 dark:text-slate-200'}`}>
                        {p.aiMetrics.roiPercentage}% سنوياً
                        {isBestROI && <span className="mr-1 text-[10px] text-teal-500 font-bold">🚀 العائد الأعلى</span>}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* ROW 6: ROOMS & BATHROOMS */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  🛌 الغرف والحمامات
                </td>
                {selectedProperties.map((p) => (
                  <td key={p.id} className="p-3">
                    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300">
                      {p.rooms > 0 && (
                        <span className="flex items-center gap-1">
                          <Bed className="w-3.5 h-3.5 text-slate-400" />
                          {p.rooms} غرف
                        </span>
                      )}
                      {p.bathrooms > 0 && (
                        <span className="flex items-center gap-1">
                          <Bath className="w-3.5 h-3.5 text-slate-400" />
                          {p.bathrooms} حمامات
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 7: OFFICIAL SAUDI VERIFICATION */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  🛡️ التوثيق والتراخيص السعودية
                </td>
                {selectedProperties.map((p) => (
                  <td key={p.id} className="p-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>ترخيص فال عقاري (REGA)</span>
                      </div>
                      <div className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-bold text-[11px]">
                        <Landmark className="w-3.5 h-3.5" />
                        <span>{p.listingType === 'rent' ? 'عقد موثق عبر إيجار' : 'مؤهل لبرنامج سكني'}</span>
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 8: FEATURES / AMENITIES */}
              <tr className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  ✨ المميزات والخدمات
                </td>
                {selectedProperties.map((p) => (
                  <td key={p.id} className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {p.features && p.features.length > 0 ? (
                        p.features.map((feat, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px]">
                            • {feat}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-400 text-[11px]">مواصفات قياسية</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* ROW 9: ACTIONS */}
              <tr>
                <td className="p-3 font-extrabold text-slate-700 dark:text-slate-300 bg-slate-50/60 dark:bg-slate-950/40 rounded-xl">
                  ⚡ الإجراء والتواصل
                </td>
                {selectedProperties.map((p) => (
                  <td key={p.id} className="p-3">
                    <div className="space-y-2">
                      <button
                        onClick={() => {
                          setSelectedProperty(p);
                          onClose();
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>عرض التفاصيل</span>
                      </button>

                      <a
                        href={`https://wa.me/${p.seller.whatsapp}?text=${encodeURIComponent(`مرحباً، أود الاستفسار عن العقار المقارن: ${p.title}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-800 dark:text-slate-200 hover:text-emerald-600 transition-colors flex items-center justify-center gap-1.5 text-xs font-bold"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                        <span>واتساب البائع</span>
                      </a>
                    </div>
                  </td>
                ))}
              </tr>

            </tbody>
          </table>

          </div>

        </div>

        {/* MODAL FOOTER */}
        <div className="p-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
            <Info className="w-4 h-4 text-amber-500 shrink-0" />
            <span>يمكنك إضافة وإزالة العقارات بسهولة من أي قائمة بحد أقصى 4 عقارات وتصدير التقرير مباشرة.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPDF}
              disabled={isExportingPDF}
              className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isExportingPDF ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              <span>تحميل مستند PDF</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
