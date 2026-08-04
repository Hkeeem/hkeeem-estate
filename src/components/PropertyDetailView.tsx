import React, { useState } from 'react';
import { Property, ValuationResult } from '../types';
import { generateHistoricalPrices } from '../data/mockProperties';
import { 
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { 
  X, MapPin, Bed, Bath, Maximize2, Sparkles, CheckCircle2, 
  Phone, MessageSquare, Calculator, Share2, Heart, ShieldCheck, 
  TrendingUp, ArrowLeft, Loader2, LineChart as LineChartIcon, Calendar, ArrowUpRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface PropertyDetailViewProps {
  property: Property;
  onClose: () => void;
}

export const PropertyDetailView: React.FC<PropertyDetailViewProps> = ({ property, onClose }) => {
  const { toggleFavorite, isFavorite, showToast, t } = useApp();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const favorite = isFavorite(property.id);

  // Mortgage Calculator local state
  const [downPayment, setDownPayment] = useState<number>(Math.round(property.price * 0.1));
  const [loanTermYears, setLoanTermYears] = useState<number>(20);
  const [interestRate, setInterestRate] = useState<number>(4.5);

  // Historical Chart Metric toggle ('total' or 'perMeter')
  const [chartMetric, setChartMetric] = useState<'total' | 'perMeter'>('total');

  // Live AI Valuation state
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [liveValuation, setLiveValuation] = useState<ValuationResult | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };

  // Historical Data setup
  const historicalData = (property.historicalPrices && property.historicalPrices.length > 0)
    ? property.historicalPrices
    : generateHistoricalPrices(property.price, property.area);

  const firstValue = historicalData[0]?.[chartMetric === 'total' ? 'price' : 'pricePerMeter'] || 1;
  const lastValue = historicalData[historicalData.length - 1]?.[chartMetric === 'total' ? 'price' : 'pricePerMeter'] || 1;
  const growthPercentage = (((lastValue - firstValue) / firstValue) * 100).toFixed(1);

  const minValue = Math.min(...historicalData.map(d => chartMetric === 'total' ? d.price : d.pricePerMeter));
  const maxValue = Math.max(...historicalData.map(d => chartMetric === 'total' ? d.price : d.pricePerMeter));

  // Calculate monthly mortgage payment
  const calculateMortgage = () => {
    const principal = property.price - downPayment;
    if (principal <= 0) return 0;
    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTermYears * 12;
    const monthly = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalPayments)) / (Math.pow(1 + monthlyRate, totalPayments) - 1);
    return Math.round(monthly);
  };

  // Run live Gemini AI valuation endpoint
  const handleLiveValuation = async () => {
    setIsEvaluating(true);
    try {
      const res = await fetch('/api/valuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: property.title,
          type: property.type,
          city: property.city,
          district: property.district,
          area: property.area,
          rooms: property.rooms,
          bathrooms: property.bathrooms,
          price: property.price,
          features: property.features
        })
      });
      const data = await res.json();
      setLiveValuation(data);
      showToast('تم تحديث التثمين العقاري بواسطة الذكاء الاصطناعي بنجاح!');
    } catch (e) {
      showToast('حدث خطأ أثناء إجراء التقييم');
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `شاهد هذا العقار على الذكاء العقاري: ${property.title} بـ ${formatCurrency(property.price)} ر.س`,
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast('تم نسخ رابط العقار إلى الحافظة');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm overflow-y-auto p-2 sm:p-4 md:p-6 flex justify-center animate-fade-in">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl my-auto">
        
        {/* Top Sticky Header */}
        <div className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>رجوع</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 transition-colors cursor-pointer"
              title="مشاركة العقار"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              onClick={() => toggleFavorite(property.id)}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                favorite ? 'bg-rose-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          
          {/* Main Image Gallery */}
          <div className="space-y-3">
            <div className="relative h-80 sm:h-96 w-full rounded-2xl overflow-hidden bg-slate-900">
              <img
                src={property.images[activeImageIndex] || property.images[0]}
                alt={property.title}
                className="w-full h-full object-cover transition-all"
              />
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-md">
                  {property.listingType === 'sale' ? t('forSale') : t('forRent')}
                </span>
                {property.isVerified && (
                  <span className="px-3 py-1 rounded-xl bg-white/90 text-slate-900 text-xs font-bold shadow-md flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    عقار موثق
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Selectors */}
            {property.images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                      activeImageIndex === idx ? 'border-emerald-500 scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="صورة العقار" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title, Location & Price Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <MapPin className="w-4 h-4 text-emerald-500" />
                <span>{property.city} - {property.district}</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {property.title}
              </h1>
            </div>

            <div className="text-right">
              <span className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrency(property.price)}
              </span>
              <span className="text-sm font-bold text-slate-500 dark:text-slate-400 mx-1">
                ر.س {property.listingType === 'rent' ? '/سنوياً' : ''}
              </span>
              <p className="text-xs text-slate-400 mt-1">
                معدل سعر المتر: {formatCurrency(Math.round(property.price / property.area))} ر.س/م²
              </p>
            </div>
          </div>

          {/* AI Valuation Report Section (الذكاء الاصطناعي) */}
          <div className="bg-gradient-to-tr from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 border border-emerald-500/30 shadow-xl relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">
                    {t('aiValuationReport')}
                  </h3>
                  <p className="text-xs text-emerald-300">
                    تحليل السوق المقارن والعائد الاستثماري بواسطة Gemini AI
                  </p>
                </div>
              </div>

              <button
                onClick={handleLiveValuation}
                disabled={isEvaluating}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري التقييم...</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    <span>إعادة التثمين الفوري</span>
                  </>
                )}
              </button>
            </div>

            {/* AI Report Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                <span className="text-[11px] text-slate-300 block">{t('fairPrice')}</span>
                <span className="text-lg font-black text-emerald-400">
                  {formatCurrency(liveValuation ? liveValuation.estimatedFairPrice : property.aiMetrics.fairPriceEstimate)} ر.س
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                <span className="text-[11px] text-slate-300 block">تقييم الجودة</span>
                <span className="text-lg font-black text-amber-300">
                  {liveValuation ? liveValuation.aiScore : property.aiMetrics.aiScore} / 10
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                <span className="text-[11px] text-slate-300 block">العائد الاستثماري المتوقع</span>
                <span className="text-lg font-black text-cyan-300">
                  {liveValuation ? liveValuation.roiPercentage : property.aiMetrics.roiPercentage}% سنوياً
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                <span className="text-[11px] text-slate-300 block">مقارنة بسعر السوق</span>
                <span className="text-sm font-bold text-emerald-300 mt-1 block">
                  {property.aiMetrics.marketComparison === 'below_market' ? t('belowMarket') : t('marketPrice')}
                </span>
              </div>
            </div>

            {/* AI Summary Text */}
            <p className="text-xs text-slate-200 leading-relaxed bg-black/20 p-3.5 rounded-2xl border border-white/5">
              {liveValuation ? liveValuation.summary : property.aiMetrics.summary}
            </p>

            {/* Key Pros if liveValuation */}
            {liveValuation?.keyPros && (
              <div className="flex flex-wrap gap-2 pt-1">
                {liveValuation.keyPros.map((pro, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {pro}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Historical Price Chart Component Section */}
          <div className="bg-white dark:bg-slate-800/80 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-700/60">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <LineChartIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                    التاريخ السعري ومؤشر الاتجاه
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    تطور قيمة العقار وسعر المتر المربع عبر الربع السنوي
                  </p>
                </div>
              </div>

              {/* Toggle metric tabs */}
              <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200/80 dark:border-slate-700 self-start sm:self-auto">
                <button
                  onClick={() => setChartMetric('total')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'total'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  إجمالي العقار
                </button>
                <button
                  onClick={() => setChartMetric('perMeter')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    chartMetric === 'perMeter'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  سعر المتر المربع
                </button>
              </div>
            </div>

            {/* Quick Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-700/60">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
                  <span>النمو التراكمي</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
                    +{growthPercentage}%
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1 font-semibold">أدنى قيمة مسجلة</span>
                <span className="text-sm sm:text-base font-black text-slate-800 dark:text-slate-200">
                  {formatCurrency(minValue)} <span className="text-[10px] text-slate-400 font-normal">ر.س</span>
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1 font-semibold">أعلى قيمة مسجلة</span>
                <span className="text-sm sm:text-base font-black text-slate-800 dark:text-slate-200">
                  {formatCurrency(maxValue)} <span className="text-[10px] text-slate-400 font-normal">ر.س</span>
                </span>
              </div>
            </div>

            {/* Recharts Line Chart */}
            <div className="h-64 sm:h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historicalData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                  <XAxis 
                    dataKey="period" 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={{ stroke: '#cbd5e1', opacity: 0.3 }}
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => chartMetric === 'total' ? `${(val / 1000).toFixed(0)}k` : `${val}`}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-700 text-xs space-y-1.5">
                            <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold pb-1 border-b border-slate-800">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{data.period}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-slate-400">إجمالي السعر:</span>
                              <span className="font-bold text-white">{formatCurrency(data.price)} ر.س</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-slate-400">سعر المتر:</span>
                              <span className="font-bold text-emerald-300">{formatCurrency(data.pricePerMeter)} ر.س/م²</span>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={chartMetric === 'total' ? 'price' : 'pricePerMeter'} 
                    stroke="#10b981" 
                    strokeWidth={3} 
                    dot={{ r: 5, fill: '#10b981', strokeWidth: 2, stroke: '#ffffff' }}
                    activeDot={{ r: 8, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Specs & Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Left Column: Specs & Description */}
            <div className="md:col-span-2 space-y-6">
              
              {/* Quick Specs Bar */}
              <div className="grid grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                    <Bed className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">{t('rooms')}</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{property.rooms} غرف</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-600 dark:text-teal-400">
                    <Bath className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">{t('bathrooms')}</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{property.bathrooms} حمام</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">{t('area')}</span>
                    <span className="font-bold text-slate-900 dark:text-white text-sm">{property.area} م²</span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
                  {t('description')}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {property.description}
                </p>
              </div>

              {/* Features Chips */}
              {property.features.length > 0 && (
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white mb-3">
                    المميزات والمواصفات
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {property.features.map((feat, idx) => (
                      <span key={idx} className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        {feat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Mortgage Calculator Widget */}
              <div className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700 space-y-4">
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-emerald-500" />
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {t('mortgageCalculator')}
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="text-slate-500 block mb-1 font-semibold">{t('downPayment')}</label>
                    <input
                      type="number"
                      value={downPayment}
                      onChange={(e) => setDownPayment(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-slate-500 block mb-1 font-semibold">{t('loanTerm')}</label>
                    <select
                      value={loanTermYears}
                      onChange={(e) => setLoanTermYears(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                    >
                      <option value={10}>10 سنوات</option>
                      <option value={15}>15 سنة</option>
                      <option value={20}>20 سنة</option>
                      <option value={25}>25 سنة</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-500 block mb-1 font-semibold">{t('interestRate')}</label>
                    <input
                      type="number"
                      step="0.1"
                      value={interestRate}
                      onChange={(e) => setInterestRate(Number(e.target.value))}
                      className="w-full p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{t('monthlyInstallment')}:</span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(calculateMortgage())} ر.س / شهرياً
                  </span>
                </div>
              </div>

            </div>

            {/* Right Column: Seller & Contact Actions */}
            <div className="space-y-4">
              
              <div className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700 space-y-4">
                <h3 className="font-bold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {t('sellerInformation')}
                </h3>

                <div className="flex items-center gap-3">
                  <img
                    src={property.seller.avatar}
                    alt={property.seller.name}
                    className="w-12 h-12 rounded-2xl object-cover border-2 border-emerald-500"
                  />
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {property.seller.name}
                    </h4>
                    <span className="text-xs text-slate-500 capitalize">
                      {property.seller.type === 'owner' ? 'مالك العقار' : property.seller.type === 'company' ? 'شركة تطوير عقاري' : 'وسيط عقاري مرخص'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <a
                    href={`https://wa.me/${property.seller.whatsapp}?text=${encodeURIComponent(`أهلاً، يرجي تزديدي بالتفاصيل لعقار: ${property.title}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-md"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>محادثة واتساب متميزة</span>
                  </a>

                  <a
                    href={`tel:${property.seller.phone}`}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-white font-bold text-xs transition-colors"
                  >
                    <Phone className="w-4 h-4" />
                    <span>اتصال هاتف مباشر</span>
                  </a>
                </div>

                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 font-medium leading-relaxed">
                  💡 تلميح الذكاء العقاري: لا تقم بدفع أي مبالغ أو عربون خارج المنصات المعتمدة ونظام عقد السكني لتضمين حقوقك.
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
