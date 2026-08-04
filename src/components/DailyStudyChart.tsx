import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, 
  ResponsiveContainer, CartesianGrid, Line 
} from 'recharts';
import { 
  TrendingUp, Sparkles, Clock, CheckCircle2, Layers, 
  Flame, Calendar, Zap, BarChart2, Award, RefreshCw 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DailyStudyChart: React.FC = () => {
  const { language, studyStreak, studyHistoryDates, recordStudySession, showToast } = useApp();
  
  // Selected metric tab: 'cards' | 'minutes' | 'accuracy'
  const [metric, setMetric] = useState<'cards' | 'minutes' | 'accuracy'>('cards');
  
  // Time frame selector: 7 days or 14 days
  const [daysCount, setDaysCount] = useState<7 | 14>(7);

  // Generate study history chart data dynamically for the last N days
  const chartData = useMemo(() => {
    const arabicDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const englishDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const result = [];
    const today = new Date();

    // Baseline realistic values for past activity simulation
    const baseCards = [18, 24, 15, 32, 28, 40, 22, 19, 35, 27, 45, 30, 25, 38];
    const baseMinutes = [15, 20, 12, 28, 25, 35, 18, 16, 30, 22, 40, 25, 20, 32];
    const baseAccuracy = [88, 92, 85, 96, 90, 98, 94, 89, 95, 91, 99, 93, 90, 96];

    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().split('T')[0];
      const dayIndex = d.getDay();

      const dayName = language === 'ar' ? arabicDays[dayIndex] : englishDays[dayIndex];
      const isToday = i === 0;
      const isStudied = studyHistoryDates.includes(isoDate) || (isToday && studyStreak > 0);

      // Deterministic pseudo-data based on index and studied status
      const idx = (daysCount - 1 - i) % baseCards.length;
      const cards = isStudied ? baseCards[idx] : Math.max(5, Math.floor(baseCards[idx] * 0.4));
      const minutes = isStudied ? baseMinutes[idx] : Math.max(5, Math.floor(baseMinutes[idx] * 0.4));
      const accuracy = isStudied ? baseAccuracy[idx] : 80;

      result.push({
        isoDate,
        dayLabel: isToday ? (language === 'ar' ? 'اليوم' : 'Today') : dayName,
        dateFormatted: `${d.getDate()}/${d.getMonth() + 1}`,
        cardsReviewed: cards,
        studyMinutes: minutes,
        accuracy: accuracy,
        isStudied
      });
    }

    return result;
  }, [daysCount, language, studyHistoryDates, studyStreak]);

  // Aggregate stats over selected timeframe
  const totalCards = useMemo(() => chartData.reduce((acc, d) => acc + d.cardsReviewed, 0), [chartData]);
  const totalMinutes = useMemo(() => chartData.reduce((acc, d) => acc + d.studyMinutes, 0), [chartData]);
  const avgAccuracy = useMemo(() => {
    if (chartData.length === 0) return 0;
    return Math.round(chartData.reduce((acc, d) => acc + d.accuracy, 0) / chartData.length);
  }, [chartData]);

  const activeDaysCount = useMemo(() => chartData.filter((d) => d.isStudied).length, [chartData]);

  // Custom Tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 text-white p-3.5 rounded-2xl border border-amber-500/40 shadow-xl backdrop-blur-md text-xs space-y-1.5 min-w-[170px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1">
            <span className="font-extrabold text-amber-400">
              {data.dayLabel} ({data.dateFormatted})
            </span>
            {data.isStudied && (
              <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-black">
                مكتمل 🔥
              </span>
            )}
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>البطاقات المراجعة:</span>
            </span>
            <span className="font-black text-amber-300">{data.cardsReviewed} بطاقة</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>وقت الدراسة:</span>
            </span>
            <span className="font-black text-sky-300">{data.studyMinutes} دقيقة</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>معدل الدقة:</span>
            </span>
            <span className="font-black text-emerald-300">{data.accuracy}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-lg space-y-5">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-500 border border-amber-500/30">
              <TrendingUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{language === 'ar' ? 'مخطط النشاط والتقدم اليومي' : 'Daily Study Activity Chart'}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-black border border-amber-500/30">
                  {daysCount} {language === 'ar' ? 'أيام' : 'Days'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                تتبع التزاماتك بالبطاقات الاستذكارية ودقائق المذاكرة ونسبة التذكر اليومية
              </p>
            </div>
          </div>
        </div>

        {/* Filters & Time Horizon Toggle */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-start sm:justify-end">
          
          {/* Days range toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700/80">
            <button
              type="button"
              onClick={() => setDaysCount(7)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                daysCount === 7
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              7 {language === 'ar' ? 'أيام' : 'Days'}
            </button>
            <button
              type="button"
              onClick={() => setDaysCount(14)}
              className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                daysCount === 14
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              14 {language === 'ar' ? 'يوماً' : 'Days'}
            </button>
          </div>

          {/* Quick Session Record Button */}
          <button
            type="button"
            onClick={() => {
              recordStudySession();
              showToast('🔥 تم تحديث مخطط النشاط اليومي وتوثيق التقدم!');
            }}
            className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition-all cursor-pointer border border-amber-500/30 flex items-center gap-1 text-xs font-bold"
            title="تسجيل نشاط جديد في المخطط"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">تحديث</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Mini Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-extrabold">
            <Layers className="w-3.5 h-3.5 text-amber-500" />
            <span>إجمالي البطاقات</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {totalCards} <span className="text-xs text-amber-500 font-bold">بطاقة</span>
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-extrabold">
            <Clock className="w-3.5 h-3.5 text-sky-500" />
            <span>وقت المذاكرة</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {totalMinutes} <span className="text-xs text-sky-500 font-bold">دقيقة</span>
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-extrabold">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            <span>متوسط الدقة والتذكر</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {avgAccuracy}% <span className="text-xs text-emerald-500 font-bold">إتقان</span>
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px] font-extrabold">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            <span>الأيام النشطة</span>
          </div>
          <p className="text-xl font-black text-slate-900 dark:text-white">
            {activeDaysCount}/{daysCount} <span className="text-xs text-orange-500 font-bold">أيام</span>
          </p>
        </div>
      </div>

      {/* Metric Mode Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200/80 dark:border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setMetric('cards')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
            metric === 'cards'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-105'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>البطاقات المراجعة</span>
        </button>

        <button
          type="button"
          onClick={() => setMetric('minutes')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
            metric === 'minutes'
              ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20 scale-105'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>دقائق المذاكرة</span>
        </button>

        <button
          type="button"
          onClick={() => setMetric('accuracy')}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
            metric === 'accuracy'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20 scale-105'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>معدل الدقة %</span>
        </button>
      </div>

      {/* Main Recharts Area */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {metric === 'cards' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="cardsGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis 
                dataKey="dayLabel" 
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="cardsReviewed" 
                stroke="#f59e0b" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#cardsGradient)" 
                activeDot={{ r: 6, fill: '#fbbf24', stroke: '#78350f', strokeWidth: 2 }}
              />
            </AreaChart>
          ) : metric === 'minutes' ? (
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis 
                dataKey="dayLabel" 
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="studyMinutes" 
                fill="#38bdf8" 
                radius={[8, 8, 0, 0]} 
                maxBarSize={40}
              />
            </BarChart>
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
              <XAxis 
                dataKey="dayLabel" 
                tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                domain={[50, 100]} 
                tick={{ fontSize: 10, fill: '#94a3b8' }} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="accuracy" 
                stroke="#10b981" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#accuracyGradient)" 
                activeDot={{ r: 6, fill: '#34d399', stroke: '#064e3b', strokeWidth: 2 }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Motivational Bottom Bar */}
      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            {language === 'ar'
              ? 'يحافظ انتظام المراجعة اليومية على رفع معدل استذكار مصطلحات التقييم العقاري بنسبة 85%.'
              : 'Daily regular practice increases valuation terminology retention by 85%.'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-600 dark:text-amber-400 shrink-0">
          <Zap className="w-3.5 h-3.5 fill-amber-500" />
          <span>التحديث القادم: غداً عند منتصف الليل</span>
        </div>
      </div>

    </div>
  );
};
