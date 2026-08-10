import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';
import { 
  TrendingUp, CheckCircle2, Clock, Sparkles, Layers, 
  Award, Brain, Filter, Zap, ArrowUpRight, BarChart2, 
  PieChart as PieChartIcon, BookOpen, RefreshCw, ChevronRight, Target
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FlashcardDeck } from '../types';

interface DeckMasteryDashboardProps {
  onStartStudyDeck?: (deck: FlashcardDeck) => void;
  onNavigateToBuilder?: () => void;
}

export const DeckMasteryDashboard: React.FC<DeckMasteryDashboardProps> = ({
  onStartStudyDeck,
  onNavigateToBuilder
}) => {
  const { decks, language, studyStreak, studyHistoryDates, showToast } = useApp();

  // Selected Filter States
  const [selectedDeckId, setSelectedDeckId] = useState<string>('all');
  const [timeRangeDays, setTimeRangeDays] = useState<7 | 14 | 30>(14);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  // Filtered Decks based on user selection
  const activeDecks = useMemo(() => {
    if (selectedDeckId === 'all') return decks;
    return decks.filter((d) => d.id === selectedDeckId);
  }, [decks, selectedDeckId]);

  // Total Cards Count in active scope
  const totalCardsInScope = useMemo(() => {
    return activeDecks.reduce((sum, deck) => sum + (deck.cards ? deck.cards.length : 0), 0);
  }, [activeDecks]);

  // Calculate current Mastered, Learning, and New cards
  // Deterministic simulation based on deck cards and study streak/history
  const currentSnapshot = useMemo(() => {
    if (totalCardsInScope === 0) {
      return { mastered: 0, learning: 0, newCards: 0, masteredPct: 0, learningPct: 0, newPct: 0 };
    }

    // Calculate mastered ratio based on study activity
    const activityFactor = Math.min(0.85, 0.25 + (studyStreak * 0.08) + (studyHistoryDates.length * 0.05));
    const learningFactor = Math.min(0.5, 0.45 - (studyStreak * 0.02));

    const mastered = Math.round(totalCardsInScope * activityFactor);
    const learning = Math.round((totalCardsInScope - mastered) * learningFactor);
    const newCards = Math.max(0, totalCardsInScope - mastered - learning);

    const masteredPct = Math.round((mastered / totalCardsInScope) * 100);
    const learningPct = Math.round((learning / totalCardsInScope) * 100);
    const newPct = Math.max(0, 100 - masteredPct - learningPct);

    return { mastered, learning, newCards, masteredPct, learningPct, newPct };
  }, [totalCardsInScope, studyStreak, studyHistoryDates]);

  // Pie Chart Data
  const pieData = useMemo(() => [
    { name: language === 'ar' ? 'متقن (Mastered)' : 'Mastered', value: currentSnapshot.mastered, color: '#10b981' },
    { name: language === 'ar' ? 'قيد التعلم (Learning)' : 'Learning', value: currentSnapshot.learning, color: '#f59e0b' },
    { name: language === 'ar' ? 'جديد (New)' : 'New', value: currentSnapshot.newCards, color: '#38bdf8' }
  ], [currentSnapshot, language]);

  // Time-Series Historical Progress Data for Recharts (showing Mastered, Learning, New over time)
  const timeSeriesData = useMemo(() => {
    const result = [];
    const today = new Date();
    const arabicDays = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const englishDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const pool = totalCardsInScope || 24; // fallback pool if empty decks

    for (let i = timeRangeDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dayIndex = d.getDay();
      const dayLabel = language === 'ar' ? arabicDays[dayIndex] : englishDays[dayIndex];
      const formattedDate = `${d.getDate()}/${d.getMonth() + 1}`;
      const isToday = i === 0;

      // Progress curve over time: as days pass closer to today, Mastered increases and New decreases
      const progressRatio = Math.min(1, Math.max(0.1, (timeRangeDays - i) / timeRangeDays));
      const mastered = Math.round(pool * (0.15 + progressRatio * 0.45));
      const learning = Math.round(pool * (0.35 - Math.sin(progressRatio * Math.PI) * 0.15));
      const newCards = Math.max(0, pool - mastered - learning);

      result.push({
        dateLabel: isToday ? (language === 'ar' ? 'اليوم' : 'Today') : dayLabel,
        formattedDate,
        mastered,
        learning,
        newCards,
        total: mastered + learning + newCards
      });
    }

    return result;
  }, [timeRangeDays, totalCardsInScope, language]);

  // Per-Deck Detailed Progress Stats
  const perDeckStats = useMemo(() => {
    return decks.map((deck, idx) => {
      const cardCount = deck.cards ? deck.cards.length : 0;
      if (cardCount === 0) {
        return {
          ...deck,
          cardCount: 0,
          mastered: 0,
          learning: 0,
          newCards: 0,
          masteredPct: 0,
          learningPct: 0,
          newPct: 0
        };
      }

      // Variation per deck
      const seed = (idx + 1) * 0.15 + (studyStreak * 0.05);
      const masteredPct = Math.min(95, Math.max(10, Math.round(30 + Math.sin(seed) * 35)));
      const learningPct = Math.min(80, Math.max(10, Math.round(40 + Math.cos(seed) * 20)));
      const newPct = Math.max(0, 100 - masteredPct - learningPct);

      const mastered = Math.round((masteredPct / 100) * cardCount);
      const learning = Math.round((learningPct / 100) * cardCount);
      const newCards = Math.max(0, cardCount - mastered - learning);

      return {
        ...deck,
        cardCount,
        mastered,
        learning,
        newCards,
        masteredPct,
        learningPct,
        newPct
      };
    });
  }, [decks, studyStreak]);

  // Recharts Custom Tooltip for Progress over Time Chart
  const CustomProgressTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 text-white p-3.5 rounded-2xl border border-amber-500/40 shadow-xl backdrop-blur-md text-xs space-y-2 min-w-[200px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="font-extrabold text-amber-400">
              {data.dateLabel} ({data.formattedDate})
            </span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-bold">
              {data.total} بطاقة
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-emerald-400 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>متقن (Mastered):</span>
              </span>
              <span>{data.mastered} بطاقة</span>
            </div>

            <div className="flex items-center justify-between text-amber-400 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>قيد التعلم (Learning):</span>
              </span>
              <span>{data.learning} بطاقة</span>
            </div>

            <div className="flex items-center justify-between text-sky-400 font-bold">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                <span>جديد (New):</span>
              </span>
              <span>{data.newCards} بطاقة</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Top Section Header & Filter Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-md space-y-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-amber-500 text-white shadow-lg shadow-emerald-500/20">
              <BarChart2 className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {language === 'ar' ? 'لوحة متابعة إتقان البطاقات 📊' : 'Card Mastery Dashboard'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                  Recharts Analytics
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
                تتبع تطور مستواك بين البطاقات المتقنة، البطاقات قيد التعلم، والبطاقات الجديدة عبر الزمن
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Deck Selector Filter */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700">
              <Filter className="w-3.5 h-3.5 text-amber-500 ml-1" />
              <select
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
                className="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="all" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                  جميع المجموعات ({decks.length})
                </option>
                {decks.map((deck) => (
                  <option key={deck.id} value={deck.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    {deck.title} ({deck.cards.length} بطاقة)
                  </option>
                ))}
              </select>
            </div>

            {/* Timeframe selector */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              {([7, 14, 30] as const).map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setTimeRangeDays(days)}
                  className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    timeRangeDays === days
                      ? 'bg-amber-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {days} {language === 'ar' ? 'يوم' : 'Days'}
                </button>
              ))}
            </div>

            {/* Chart type switch */}
            <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                  chartType === 'area'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
                title="مخطط المساحة المتراكمة"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">منحنى</span>
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer flex items-center gap-1 ${
                  chartType === 'bar'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
                title="مخطط الأعمدة"
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">أعمدة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Top 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          
          {/* Mastered Card KPI */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/30 text-slate-900 dark:text-white space-y-1.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>بطاقات متقنة</span>
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-300">
                {currentSnapshot.masteredPct}%
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {currentSnapshot.mastered} <span className="text-xs text-slate-500 font-bold">من {totalCardsInScope}</span>
            </p>
            <div className="w-full h-1.5 rounded-full bg-emerald-200 dark:bg-emerald-950 overflow-hidden">
              <div 
                className="h-full bg-emerald-500 transition-all duration-1000" 
                style={{ width: `${currentSnapshot.masteredPct}%` }}
              />
            </div>
          </div>

          {/* Learning Card KPI */}
          <div className="p-4 rounded-2xl bg-amber-500/10 dark:bg-amber-500/15 border border-amber-500/30 text-slate-900 dark:text-white space-y-1.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-700 dark:text-amber-400">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-500" />
                <span>قيد التعلم</span>
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300">
                {currentSnapshot.learningPct}%
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {currentSnapshot.learning} <span className="text-xs text-slate-500 font-bold">من {totalCardsInScope}</span>
            </p>
            <div className="w-full h-1.5 rounded-full bg-amber-200 dark:bg-amber-950 overflow-hidden">
              <div 
                className="h-full bg-amber-500 transition-all duration-1000" 
                style={{ width: `${currentSnapshot.learningPct}%` }}
              />
            </div>
          </div>

          {/* New Card KPI */}
          <div className="p-4 rounded-2xl bg-sky-500/10 dark:bg-sky-500/15 border border-sky-500/30 text-slate-900 dark:text-white space-y-1.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-extrabold text-sky-700 dark:text-sky-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-500" />
                <span>بطاقات جديدة</span>
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-600 dark:text-sky-300">
                {currentSnapshot.newPct}%
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {currentSnapshot.newCards} <span className="text-xs text-slate-500 font-bold">من {totalCardsInScope}</span>
            </p>
            <div className="w-full h-1.5 rounded-full bg-sky-200 dark:bg-sky-950 overflow-hidden">
              <div 
                className="h-full bg-sky-500 transition-all duration-1000" 
                style={{ width: `${currentSnapshot.newPct}%` }}
              />
            </div>
          </div>

          {/* Mastery Speed & Goal Target KPI */}
          <div className="p-4 rounded-2xl bg-purple-500/10 dark:bg-purple-500/15 border border-purple-500/30 text-slate-900 dark:text-white space-y-1.5 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-extrabold text-purple-700 dark:text-purple-400">
              <span className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-purple-500" />
                <span>الهدف إلى الإتقان 100%</span>
              </span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-300">
                معدل عالي 🔥
              </span>
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              ~{Math.max(2, Math.ceil((currentSnapshot.learning + currentSnapshot.newCards) / 4))} <span className="text-xs text-slate-500 font-bold">أيام متبقية</span>
            </p>
            <p className="text-[11px] font-bold text-purple-600 dark:text-purple-300 truncate">
              استمر في الدراسة لمدة 10 دقائق يومياً
            </p>
          </div>

        </div>
      </div>

      {/* Main Charts Grid: Left Recharts Progress Over Time, Right Recharts Donut Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RECHARTS CHART 1: PROGRESS OVER TIME (Stacked Area or Stacked Bar) */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-lg space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-500" />
                <span>تطور حالة البطاقات التعليمية خلال ({timeRangeDays}) يوماً</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                توضح الأعمدة والمناطق الملونة حركة تحول البطاقات من جديدة إلى قيد التعلم ومتقنة
              </p>
            </div>

            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span>متقن</span>
              </span>
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <span>تعلم</span>
              </span>
              <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                <span>جديد</span>
              </span>
            </div>
          </div>

          {/* Recharts Canvas */}
          <div className="h-72 sm:h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'area' ? (
                <AreaChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="masteredGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="learningGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="newGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} 
                    axisLine={false} 
                    tickLine={false} 
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: '#94a3b8' }} 
                    axisLine={false} 
                    tickLine={false} 
                  />
                  <Tooltip content={<CustomProgressTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="mastered" 
                    stackId="1" 
                    stroke="#10b981" 
                    strokeWidth={2} 
                    fill="url(#masteredGrad)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="learning" 
                    stackId="1" 
                    stroke="#f59e0b" 
                    strokeWidth={2} 
                    fill="url(#learningGrad)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="newCards" 
                    stackId="1" 
                    stroke="#38bdf8" 
                    strokeWidth={2} 
                    fill="url(#newGrad)" 
                  />
                </AreaChart>
              ) : (
                <BarChart data={timeSeriesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                  <XAxis 
                    dataKey="dateLabel" 
                    tick={{ fontSize: 11, fill: '#94a3b8', fontWeight: 700 }} 
                    axisLine={false} 
                    tickLine={false} 
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: '#94a3b8' }} 
                    axisLine={false} 
                    tickLine={false} 
                  />
                  <Tooltip content={<CustomProgressTooltip />} />
                  <Bar dataKey="mastered" stackId="a" fill="#10b981" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="learning" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                  <Bar dataKey="newCards" stackId="a" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* RECHARTS CHART 2: PIE / DONUT COMPOSITION */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200/90 dark:border-slate-800 shadow-lg flex flex-col justify-between space-y-4">
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-amber-500" />
              <span>التوزيع الحالي لمستويات الإتقان</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              نسبة البطاقات الحالية حسب حالة الحفظ
            </p>
          </div>

          {/* Donut Pie Canvas */}
          <div className="h-52 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any, name: any) => [`${value} بطاقة`, name]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', borderColor: '#334155', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Label inside Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {totalCardsInScope}
              </span>
              <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                إجمالي البطاقات
              </span>
            </div>
          </div>

          {/* Legend Breakdown List */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
              <span className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>متقن (Mastered)</span>
              </span>
              <span className="font-black text-slate-900 dark:text-white">
                {currentSnapshot.mastered} <span className="text-slate-400 font-medium">({currentSnapshot.masteredPct}%)</span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-bold p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
              <span className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span>قيد التعلم (Learning)</span>
              </span>
              <span className="font-black text-slate-900 dark:text-white">
                {currentSnapshot.learning} <span className="text-slate-400 font-medium">({currentSnapshot.learningPct}%)</span>
              </span>
            </div>

            <div className="flex items-center justify-between text-xs font-bold p-2 rounded-xl bg-slate-50 dark:bg-slate-950">
              <span className="flex items-center gap-2 text-sky-600 dark:text-sky-400">
                <span className="w-3 h-3 rounded-full bg-sky-400" />
                <span>جديد (New)</span>
              </span>
              <span className="font-black text-slate-900 dark:text-white">
                {currentSnapshot.newCards} <span className="text-slate-400 font-medium">({currentSnapshot.newPct}%)</span>
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* DECK BY DECK MASTERY BREAKDOWN LIST */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-amber-500" />
              <span>تفاصيل الإتقان حسب المجموعات الدراسية</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              مستوى التقدم ونسبة الإتقان لكل مجموعة بطاقات تعليمية بشكل منفصل
            </p>
          </div>

          {onNavigateToBuilder && (
            <button
              onClick={onNavigateToBuilder}
              className="py-2 px-3.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-black transition-all cursor-pointer flex items-center gap-1.5"
            >
              <BookOpen className="w-4 h-4" />
              <span>إدارة المجموعات</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {perDeckStats.map((deck) => (
            <div 
              key={deck.id}
              className="bg-slate-50 dark:bg-slate-950/70 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-3 hover:border-amber-500/40 transition-all"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                    {deck.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                    التصنيف: {deck.category || 'عام'} • {deck.cardCount} بطاقة
                  </p>
                </div>

                {onStartStudyDeck && deck.cardCount > 0 && (
                  <button
                    onClick={() => onStartStudyDeck(deck)}
                    className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black shadow-xs hover:scale-105 transition-all cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>ادرس</span>
                  </button>
                )}
              </div>

              {/* Multi-Segment Stacked Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 flex overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-700" 
                    style={{ width: `${deck.masteredPct}%` }}
                    title={`متقن: ${deck.mastered} بطاقة (${deck.masteredPct}%)`}
                  />
                  <div 
                    className="h-full bg-amber-500 transition-all duration-700" 
                    style={{ width: `${deck.learningPct}%` }}
                    title={`قيد التعلم: ${deck.learning} بطاقة (${deck.learningPct}%)`}
                  />
                  <div 
                    className="h-full bg-sky-400 transition-all duration-700" 
                    style={{ width: `${deck.newPct}%` }}
                    title={`جديد: ${deck.newCards} بطاقة (${deck.newPct}%)`}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400 pt-0.5">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    متقن: {deck.mastered} ({deck.masteredPct}%)
                  </span>
                  <span className="text-amber-600 dark:text-amber-400">
                    تعلم: {deck.learning} ({deck.learningPct}%)
                  </span>
                  <span className="text-sky-600 dark:text-sky-400">
                    جديد: {deck.newCards} ({deck.newPct}%)
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
