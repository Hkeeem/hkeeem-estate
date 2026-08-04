import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, 
  AreaChart, Area, LineChart, Line, CartesianGrid 
} from 'recharts';
import { Sparkles, TrendingUp, Building, MapPin, Loader2, Award, FileText, Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MarketTrendData } from '../types';

export const MarketStatsView: React.FC = () => {
  const { showToast, t } = useApp();
  const [selectedCity, setSelectedCity] = useState('الرياض');
  const [isLoading, setIsLoading] = useState(false);
  const [trendData, setTrendData] = useState<MarketTrendData | null>(null);

  // Fetch AI Market Trends
  const fetchTrends = async (city: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/market-trends', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ city })
      });
      const data = await res.json();
      setTrendData(data);
    } catch (e) {
      showToast('تعذر جلب تحليلات السوق المحدثة');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrends(selectedCity);
  }, [selectedCity]);

  // Chart Mock Data for Average Prices by City
  const cityPriceComparison = [
    { city: 'الرياض', apartment: 5800, villa: 4200, land: 3100 },
    { city: 'جدة', apartment: 5200, villa: 3900, land: 2800 },
    { city: 'الخبر', apartment: 4400, villa: 3400, land: 2200 },
    { city: 'الدمام', apartment: 3800, villa: 2900, land: 1900 },
    { city: 'مكة المكرمة', apartment: 6100, villa: 4500, land: 3600 },
  ];

  // Price Trend over last 4 Quarters
  const quarterlyTrend = [
    { quarter: 'Q1 2025', price: 4800 },
    { quarter: 'Q2 2025', price: 5100 },
    { quarter: 'Q3 2025', price: 5450 },
    { quarter: 'Q4 2025', price: 5700 },
    { quarter: 'Q1 2026', price: 6100 },
  ];

  // Export PDF Report Function
  const handleExportPDF = () => {
    const reportTitle = `تقرير مؤشرات السوق العقاري - مدينة ${selectedCity}`;
    const dateStr = new Date().toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const currentCityData = cityPriceComparison.find(c => c.city === selectedCity) || cityPriceComparison[0];

    const printWindow = window.open('', '_blank', 'width=800,height=900');
    if (!printWindow) {
      showToast('يرجى السماح بالنوافذ المنبثقة لتصدير التقرير');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <title>${reportTitle}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;900&display=swap');
          body {
            font-family: 'Tajawal', sans-serif;
            margin: 0;
            padding: 30px;
            color: #0f172a;
            background-color: #fff;
            direction: rtl;
          }
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #10b981;
            padding-bottom: 20px;
            margin-bottom: 25px;
          }
          .logo {
            font-size: 24px;
            font-weight: 900;
            color: #059669;
          }
          .badge {
            background-color: #ecfdf5;
            color: #047857;
            padding: 6px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 700;
            border: 1px solid #a7f3d0;
          }
          .title {
            font-size: 20px;
            font-weight: 800;
            margin-bottom: 10px;
            color: #1e293b;
          }
          .subtitle {
            font-size: 13px;
            color: #64748b;
            margin-bottom: 20px;
          }
          .card {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            padding: 20px;
            margin-bottom: 20px;
          }
          .card-title {
            font-size: 15px;
            font-weight: 700;
            color: #0f172a;
            margin-bottom: 10px;
          }
          .highlight-box {
            background-color: #ecfdf5;
            border-right: 4px solid #10b981;
            padding: 12px 16px;
            border-radius: 6px;
            font-size: 13px;
            color: #064e3b;
            margin-top: 15px;
            font-weight: 600;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
            font-size: 13px;
          }
          th, td {
            border: 1px solid #e2e8f0;
            padding: 10px 14px;
            text-align: right;
          }
          th {
            background-color: #f1f5f9;
            font-weight: 700;
            color: #334155;
          }
          .footer {
            margin-top: 40px;
            border-top: 1px solid #e2e8f0;
            padding-top: 15px;
            text-align: center;
            font-size: 11px;
            color: #94a3b8;
          }
          @media print {
            body { padding: 15px; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">الذكاء العقاري AI</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 4px;">تقرير التحليل العقاري المعتمد</div>
          </div>
          <div>
            <span class="badge">تاريخ التقرير: ${dateStr}</span>
          </div>
        </div>

        <div class="title">${reportTitle}</div>
        <div class="subtitle">تقرير شامل تم إعداده وتوليده بواسطة خوارزميات الذكاء الاصطناعي لمنصة الذكاء العقاري.</div>

        <div class="card">
          <div class="card-title">1. ملخص السوق والأداء العام (${selectedCity})</div>
          <p style="font-size: 13px; line-height: 1.7; color: #334155;">
            ${trendData?.cityOverview || 'يشهد السوق نمواً متسارعاً مدعوماً بالمشاريع الكبرى والتطوير العقاري المستمر وزيادة الطلب على الوحدات السكنية المودرن.'}
          </p>
          <div style="display: flex; gap: 20px; margin-top: 15px;">
            <div style="flex: 1; background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <span style="font-size: 11px; color: #64748b; display: block;">معدل النمو السنوي المتوقع</span>
              <strong style="font-size: 18px; color: #059669;">${trendData?.expectedGrowthYearly || '8.2%'}</strong>
            </div>
            <div style="flex: 1; background: #fff; padding: 12px; border-radius: 8px; border: 1px solid #e2e8f0;">
              <span style="font-size: 11px; color: #64748b; display: block;">متوسط سعر الشقق/م²</span>
              <strong style="font-size: 18px; color: #0f172a;">${currentCityData.apartment} ر.س</strong>
            </div>
          </div>

          <div class="highlight-box">
            💡 توصية الذكاء الاصطناعي الاستثمارية: ${trendData?.aiRecommendation || 'استثمار الشقق المودرن شمال المدينة يمثل خياراً خاليًا من المخاطر بعائد إيجاري ممتاز.'}
          </div>
        </div>

        <div class="card">
          <div class="card-title">2. مقارنة متوسط سعر المتر المربع (ر.س/م²) عبر المدن الرئيسيّة</div>
          <table>
            <thead>
              <tr>
                <th>المدينة</th>
                <th>شقة (ر.س/م²)</th>
                <th>فيلا (ر.س/م²)</th>
                <th>أرض (ر.س/م²)</th>
              </tr>
            </thead>
            <tbody>
              ${cityPriceComparison.map(item => `
                <tr style="${item.city === selectedCity ? 'background-color: #ecfdf5; font-weight: bold;' : ''}">
                  <td>${item.city} ${item.city === selectedCity ? ' (المدنية المحددة)' : ''}</td>
                  <td>${item.apartment} ر.س</td>
                  <td>${item.villa} ر.س</td>
                  <td>${item.land} ر.س</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="card">
          <div class="card-title">3. مؤشر نمو أسعار العقار الربع سنوي</div>
          <table>
            <thead>
              <tr>
                <th>الربع السنوي</th>
                <th>متوسط سعر المتر المربع</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              ${quarterlyTrend.map(qt => `
                <tr>
                  <td>${qt.quarter}</td>
                  <td>${qt.price} ر.س/م²</td>
                  <td style="color: #059669; font-weight: bold;">تصاعدي ↗</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <div class="footer">
          تم إنشاء هذا التقرير تلقائياً عبر منصة الذكاء العقاري • جميع البيانات والمؤشرات تحليلية واستسترادية.
        </div>

        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    showToast(`تم تجهيز تقرير سوق ${selectedCity} للتنزيل والطباعة كـ PDF`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20">
      
      {/* Title & City Selector & Export PDF Button */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t('marketTrendsTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              تحليل مؤشرات أسعار المتر المربع والعائد الاستثماري المتوقع في المدن الرئيسية
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* City Filter Buttons */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-2xl overflow-x-auto max-w-full">
            {['الرياض', 'جدة', 'الدمام', 'الخبر'].map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCity(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCity === c
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Export PDF Report Button */}
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>تصدير تقرير PDF</span>
          </button>
        </div>
      </div>

      {/* AI Market Report Hero Card */}
      <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 border border-emerald-500/30 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <h3 className="font-bold text-base text-white">
              تقرير الذكاء الاصطناعي لمدينة {selectedCity}
            </h3>
          </div>

          <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-400 text-xs font-extrabold border border-emerald-500/30">
            معدل النمو المتوقع: {trendData?.expectedGrowthYearly || '8.2%'}
          </span>
        </div>

        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-emerald-400 text-xs font-bold">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>جاري تحليل بيانات سوق {selectedCity}...</span>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-200 leading-relaxed bg-black/30 p-4 rounded-2xl border border-white/10">
              {trendData?.cityOverview || 'يشهد السوق نمواً متسارعاً مدعوماً بالمشاريع الكبرى والتطوير العقاري المستمر وزيادة الطلب على الوحدات السكنية المودرن.'}
            </p>

            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-start gap-2 text-xs text-emerald-300">
              <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-white mb-0.5">توصية الذكاء الاستثماري:</span>
                <span>{trendData?.aiRecommendation || 'استثمار الشقق المودرن شمال الرياض يمثل خياراً خاليًا من المخاطر بعائد إيجاري ممتاز.'}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Price per m² by Property Type across Cities */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-emerald-500" />
              <span>مقارنة متوسط سعر المتر (ر.س/م²) حسب نوع العقار</span>
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityPriceComparison}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="city" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  formatter={(value) => [`${value} ر.س`, 'السعر/م²']}
                />
                <Bar dataKey="apartment" name="شقة" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="villa" name="فيلا" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="land" name="أرض" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Quarterly Price Trend */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-teal-500" />
              <span>مؤشر نمو أسعار العقار الربع سنوي</span>
            </h3>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={quarterlyTrend}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="quarter" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  formatter={(value) => [`${value} ر.س`, 'متوسط المتر']}
                />
                <Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};

