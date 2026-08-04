import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { QuizLeaderboardEntry } from '../types';
import { 
  Trophy, Flame, Award, Target, Medal, Crown, Sparkles, Filter, 
  Layers, ArrowRight, Brain, Zap, CheckCircle2, Star, UserCheck
} from 'lucide-react';

interface LeaderboardViewProps {
  onStartQuizForDeck?: (deckId: string) => void;
  onBack?: () => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  onStartQuizForDeck,
  onBack
}) => {
  const { leaderboardEntries, decks, language } = useApp();

  // Filter & Sort State
  const [selectedDeckFilter, setSelectedDeckFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'accuracy' | 'streak' | 'recent'>('accuracy');

  // Filtered & Sorted Entries
  const filteredEntries = useMemo(() => {
    let list = [...leaderboardEntries];

    if (selectedDeckFilter !== 'all') {
      list = list.filter((e) => e.deckId === selectedDeckFilter);
    }

    list.sort((a, b) => {
      if (sortBy === 'accuracy') {
        if (b.accuracyPct !== a.accuracyPct) return b.accuracyPct - a.accuracyPct;
        return b.streak - a.streak;
      }
      if (sortBy === 'streak') {
        if (b.streak !== a.streak) return b.streak - a.streak;
        return b.accuracyPct - a.accuracyPct;
      }
      // recent
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    return list;
  }, [leaderboardEntries, selectedDeckFilter, sortBy]);

  // Top 3 Podium
  const top1 = filteredEntries[0];
  const top2 = filteredEntries[1];
  const top3 = filteredEntries[2];

  // Rest of rankings
  const restRankings = filteredEntries.slice(3);

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in pb-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950/90 to-slate-900 rounded-3xl p-6 sm:p-8 border border-amber-500/30 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-amber-400 via-yellow-500 to-amber-600 text-slate-950 shadow-xl shadow-amber-500/30">
              <Trophy className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-amber-300">
                  {language === 'ar' ? 'لوحة صدارة الاختبارات (Leaderboard)' : 'Quiz Leaderboard'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black border border-amber-400/30">
                  التناقش والتنافس المعرفي
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                جدول أفضل المقيمين والمتعلمين الحاصلين على أطول استمرارية متتالية وأعلى نسبة دقة.
              </p>
            </div>
          </div>

          {onBack && (
            <button
              onClick={onBack}
              className="py-2 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة</span>
            </button>
          )}
        </div>

        {/* Filter Controls Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          
          {/* Deck Filter Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-amber-400" />
            <select
              value={selectedDeckFilter}
              onChange={(e) => setSelectedDeckFilter(e.target.value)}
              className="px-3.5 py-1.5 rounded-xl bg-slate-950 text-amber-300 text-xs font-bold border border-slate-700 focus:outline-none focus:border-amber-400 cursor-pointer"
            >
              <option value="all">جميع المجموعات التعليمية</option>
              {decks.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Tabs */}
          <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setSortBy('accuracy')}
              className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                sortBy === 'accuracy'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Target className="w-3 h-3" />
              <span>أعلى دقة (%)</span>
            </button>

            <button
              onClick={() => setSortBy('streak')}
              className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                sortBy === 'streak'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Flame className="w-3 h-3" />
              <span>أطول استمرارية 🔥</span>
            </button>

            <button
              onClick={() => setSortBy('recent')}
              className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                sortBy === 'recent'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              الأحدث
            </button>
          </div>

        </div>
      </div>

      {/* PODIUM SHOWCASE (Top 3 Users) */}
      {filteredEntries.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          
          {/* SILVER #2 */}
          {top2 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-slate-300 dark:border-slate-700 shadow-lg text-center space-y-3 relative order-2 md:order-1">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-900 dark:text-white font-black text-xs flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                🥈 2
              </div>
              <div className="pt-2">
                <span className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center font-black text-lg border border-slate-200 dark:border-slate-700">
                  🥈
                </span>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mt-2 line-clamp-1">
                  {top2.userName}
                </h4>
                <p className="text-[10px] text-slate-400 font-bold line-clamp-1">
                  {top2.deckTitle}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-2.5 flex items-center justify-around text-xs font-bold">
                <div>
                  <span className="text-[10px] text-slate-400 block">الدقة</span>
                  <span className="text-amber-500 font-black">{top2.accuracyPct}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">الاستمرارية</span>
                  <span className="text-amber-500 font-black flex items-center gap-0.5 justify-center">
                    <Flame className="w-3 h-3 fill-amber-500" />
                    {top2.streak}
                  </span>
                </div>
              </div>

              <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-extrabold border border-slate-200 dark:border-slate-700">
                {top2.badge}
              </span>
            </div>
          ) : <div className="hidden md:block" />}

          {/* GOLD #1 (Center & Higher Elevation) */}
          {top1 && (
            <div className="bg-gradient-to-b from-amber-500/10 via-white to-white dark:from-amber-500/10 dark:via-slate-900 dark:to-slate-900 rounded-3xl p-6 border-2 border-amber-400 shadow-2xl shadow-amber-500/10 text-center space-y-3.5 relative order-1 md:order-2 md:-translate-y-2">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 border-2 border-white dark:border-slate-900 shadow-lg">
                <Crown className="w-3.5 h-3.5 fill-slate-950" />
                <span>المركز الأول 🥇</span>
              </div>
              <div className="pt-3">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 flex items-center justify-center font-black text-2xl shadow-lg shadow-amber-400/30">
                  🏆
                </div>
                <h4 className="font-black text-slate-900 dark:text-white text-base mt-2 line-clamp-1">
                  {top1.userName}
                </h4>
                <p className="text-[11px] text-amber-600 dark:text-amber-400 font-bold line-clamp-1">
                  {top1.deckTitle}
                </p>
              </div>

              <div className="bg-amber-500/10 dark:bg-amber-500/20 rounded-2xl p-3 flex items-center justify-around text-xs font-bold border border-amber-400/30">
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">نسبة الإتقان</span>
                  <span className="text-base font-black text-amber-500">{top1.accuracyPct}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block">أطول سلسلة</span>
                  <span className="text-base font-black text-amber-500 flex items-center gap-1 justify-center">
                    <Flame className="w-4 h-4 fill-amber-500" />
                    {top1.streak}
                  </span>
                </div>
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-sm">
                {top1.badge}
              </span>
            </div>
          )}

          {/* BRONZE #3 */}
          {top3 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border-2 border-amber-800/40 dark:border-amber-900/40 shadow-lg text-center space-y-3 relative order-3">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-800 text-amber-100 font-black text-xs flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-md">
                🥉 3
              </div>
              <div className="pt-2">
                <span className="w-12 h-12 mx-auto rounded-2xl bg-amber-900/10 text-amber-800 dark:text-amber-400 flex items-center justify-center font-black text-lg border border-amber-800/20">
                  🥉
                </span>
                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm mt-2 line-clamp-1">
                  {top3.userName}
                </h4>
                <p className="text-[10px] text-slate-400 font-bold line-clamp-1">
                  {top3.deckTitle}
                </p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl p-2.5 flex items-center justify-around text-xs font-bold">
                <div>
                  <span className="text-[10px] text-slate-400 block">الدقة</span>
                  <span className="text-amber-500 font-black">{top3.accuracyPct}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">الاستمرارية</span>
                  <span className="text-amber-500 font-black flex items-center gap-0.5 justify-center">
                    <Flame className="w-3 h-3 fill-amber-500" />
                    {top3.streak}
                  </span>
                </div>
              </div>

              <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-extrabold border border-slate-200 dark:border-slate-700">
                {top3.badge}
              </span>
            </div>
          ) : <div className="hidden md:block" />}

        </div>
      )}

      {/* FULL LEADERBOARD RANKINGS TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
            <Medal className="w-4 h-4 text-amber-500" />
            <span>ترتيب كافة المشاركين بالصدارة ({filteredEntries.length})</span>
          </h3>

          <span className="text-xs font-bold text-slate-400">
            محدث تلقائياً
          </span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center text-slate-400 space-y-2">
            <Sparkles className="w-8 h-8 mx-auto text-amber-400 animate-pulse" />
            <p className="text-xs font-bold">لا توجد نتائج مسجلة لهذه المجموعة بعد.</p>
            <p className="text-[11px] text-slate-500">كن أول من يكمل اختبار البطاقات وسجل اسمك بالصدارة!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEntries.map((entry, idx) => (
              <div
                key={entry.id || idx}
                className={`p-3.5 rounded-2xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                  idx === 0
                    ? 'bg-amber-500/10 border-amber-400/60 font-black'
                    : idx === 1
                    ? 'bg-slate-100/80 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 font-extrabold'
                    : idx === 2
                    ? 'bg-amber-900/5 dark:bg-amber-900/20 border-amber-800/30 font-bold'
                    : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-100 dark:border-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {/* User Rank & Name */}
                <div className="flex items-center gap-3">
                  <span className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                    idx === 0 ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}>
                    #{idx + 1}
                  </span>

                  <div>
                    <h5 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span>{entry.userName}</span>
                      {idx === 0 && <Crown className="w-3.5 h-3.5 fill-amber-500 text-amber-500 inline" />}
                    </h5>
                    <p className="text-[10px] text-slate-400 font-bold">
                      {entry.deckTitle} • {entry.date}
                    </p>
                  </div>
                </div>

                {/* Score & Badge metrics */}
                <div className="flex items-center gap-3 mr-auto sm:mr-0 text-xs">
                  <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-black border border-amber-500/20">
                    {entry.badge}
                  </span>

                  <div className="text-left font-black">
                    <div className="text-amber-500 text-xs">
                      {entry.score}/{entry.totalQuestions} ({entry.accuracyPct}%)
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1 justify-end">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>سلسلة {entry.streak}</span>
                    </div>
                  </div>

                  {onStartQuizForDeck && (
                    <button
                      onClick={() => onStartQuizForDeck(entry.deckId)}
                      className="p-2 rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 transition-all cursor-pointer font-bold text-[10px] flex items-center gap-1"
                      title="تحدي هذا الاختبار"
                    >
                      <Zap className="w-3 h-3 stroke-[2.5]" />
                      <span className="hidden sm:inline">تحدّي</span>
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
};
