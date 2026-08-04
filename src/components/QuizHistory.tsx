import React, { useState, useMemo } from 'react';
import { 
  History, Clock, Trophy, CheckCircle2, XCircle, Search, 
  Trash2, RotateCw, Filter, Sparkles, BookOpen, Layers, 
  ArrowUpDown, Award, Zap, AlertCircle, PlayCircle 
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QuizSessionLog } from '../types';

interface QuizHistoryProps {
  onStartQuizForDeck?: (deckId: string) => void;
}

export const QuizHistory: React.FC<QuizHistoryProps> = ({ onStartQuizForDeck }) => {
  const { 
    quizHistoryLogs, 
    deleteQuizHistoryLog, 
    clearQuizHistoryLogs, 
    decks, 
    setSelectedDeckForStudy, 
    setActiveTab, 
    language, 
    showToast 
  } = useApp();

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');
  
  // Quiz type filter: 'all' | 'mcq' | 'self_grade'
  const [typeFilter, setTypeFilter] = useState<'all' | 'mcq' | 'self_grade'>('all');

  // Sort option
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'score_desc' | 'time_desc'>('newest');

  // Delete confirmation modal state
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Filtered & Sorted Logs
  const filteredLogs = useMemo(() => {
    return quizHistoryLogs
      .filter((log) => {
        const matchesSearch = log.deckTitle.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesType = typeFilter === 'all' || log.quizType === typeFilter;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.date).getTime() - new Date(a.date).getTime();
        if (sortBy === 'oldest') return new Date(a.date).getTime() - new Date(b.date).getTime();
        if (sortBy === 'score_desc') return b.accuracyPct - a.accuracyPct;
        if (sortBy === 'time_desc') return b.timeSpentSeconds - a.timeSpentSeconds;
        return 0;
      });
  }, [quizHistoryLogs, searchQuery, typeFilter, sortBy]);

  // Aggregate Stats
  const totalQuizzes = quizHistoryLogs.length;
  
  const avgAccuracy = useMemo(() => {
    if (totalQuizzes === 0) return 0;
    const sum = quizHistoryLogs.reduce((acc, log) => acc + log.accuracyPct, 0);
    return Math.round(sum / totalQuizzes);
  }, [quizHistoryLogs, totalQuizzes]);

  const totalTimeSeconds = useMemo(() => {
    return quizHistoryLogs.reduce((acc, log) => acc + (log.timeSpentSeconds || 0), 0);
  }, [quizHistoryLogs]);

  const perfectScoresCount = useMemo(() => {
    return quizHistoryLogs.filter((log) => log.accuracyPct === 100).length;
  }, [quizHistoryLogs]);

  // Format time spent helper
  const formatTimeSpent = (seconds: number) => {
    if (!seconds || seconds <= 0) return language === 'ar' ? 'أقل من ثانية' : '< 1 sec';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return language === 'ar' 
        ? `${mins} دقيقة و ${secs} ثانية` 
        : `${mins}m ${secs}s`;
    }
    return language === 'ar' ? `${secs} ثانية` : `${secs}s`;
  };

  // Format Date Helper
  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return language === 'ar' ? 'الآن' : 'Just now';
      if (diffMins < 60) return language === 'ar' ? `منذ ${diffMins} دقيقة` : `${diffMins}m ago`;
      if (diffHours < 24) return language === 'ar' ? `منذ ${diffHours} ساعة` : `${diffHours}h ago`;
      if (diffDays === 1) return language === 'ar' ? 'أمس' : 'Yesterday';
      if (diffDays < 7) return language === 'ar' ? `منذ ${diffDays} أيام` : `${diffDays}d ago`;

      return d.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  };

  // Handle re-taking a quiz for a deck
  const handleRetakeQuiz = (deckId: string) => {
    const deckToStudy = decks.find((d) => d.id === deckId);
    if (deckToStudy) {
      setSelectedDeckForStudy(deckToStudy);
      if (onStartQuizForDeck) {
        onStartQuizForDeck(deckId);
      } else {
        setActiveTab('deck_builder');
      }
      showToast(`🔄 جاري بدء اختبار جديد لمجموعة: "${deckToStudy.title}"`);
    } else {
      showToast('⚠️ لم يتم العثور على مجموعة البطاقات المطلوبة.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in pb-12">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/90 rounded-3xl p-6 sm:p-7 border border-amber-500/30 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-xl shadow-amber-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <History className="w-7 h-7 text-amber-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-amber-300">
                  {language === 'ar' ? 'سجّل الاختبارات والجلسات السابقة' : 'Quiz Session History'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black border border-amber-500/40">
                  {totalQuizzes} {language === 'ar' ? 'جلسة' : 'Sessions'}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                {language === 'ar'
                  ? 'سجل تفصيلي لنتائج الاختبارات ومعدلات التذكر والوقت المستغرق لمتابعة تطورك العقاري'
                  : 'A detailed log of past quiz performances, retention accuracy, and time spent to track your progress.'}
              </p>
            </div>
          </div>

          {/* Header Actions */}
          {quizHistoryLogs.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{language === 'ar' ? 'مسح السجّل' : 'Clear History'}</span>
            </button>
          )}

        </div>
      </div>

      {/* KPI Stats Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-extrabold">
            <History className="w-4 h-4 text-amber-500" />
            <span>إجمالي الجلسات</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {totalQuizzes} <span className="text-xs text-amber-500 font-bold">اختبار</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-extrabold">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>متوسط الإتقان</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {avgAccuracy}% <span className="text-xs text-emerald-500 font-bold">دقة</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-extrabold">
            <Clock className="w-4 h-4 text-sky-500" />
            <span>وقت التدريب الإجمالي</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {Math.round(totalTimeSeconds / 60)} <span className="text-xs text-sky-500 font-bold">دقيقة</span>
          </p>
        </div>

        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-1">
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs font-extrabold">
            <Trophy className="w-4 h-4 text-yellow-500" />
            <span>العلامات الكاملة</span>
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {perfectScoresCount} <span className="text-xs text-yellow-500 font-bold">مرة (100%)</span>
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Search input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'ar' ? 'بحث باسم المجموعة...' : 'Search deck name...'}
            className="w-full pr-10 pl-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white text-xs border border-transparent focus:border-amber-500 focus:outline-none transition-all"
          />
        </div>

        {/* Filter Pills & Sort Dropdown */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          
          {/* Quiz Type Filter */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                typeFilter === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              الكل
            </button>
            <button
              onClick={() => setTypeFilter('mcq')}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                typeFilter === 'mcq'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              خيارات متعددة
            </button>
            <button
              onClick={() => setTypeFilter('self_grade')}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                typeFilter === 'self_grade'
                  ? 'bg-amber-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              تقييم ذاتي
            </button>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-2xl border border-slate-200/80 dark:border-slate-700 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-amber-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-slate-800 dark:text-slate-200 font-bold focus:outline-none cursor-pointer"
            >
              <option value="newest" className="bg-white dark:bg-slate-900">الأحدث أولاً</option>
              <option value="oldest" className="bg-white dark:bg-slate-900">الأقدم أولاً</option>
              <option value="score_desc" className="bg-white dark:bg-slate-900">الأعلى نتيجة</option>
              <option value="time_desc" className="bg-white dark:bg-slate-900">الأطول زماً</option>
            </select>
          </div>

        </div>

      </div>

      {/* History Log Cards List */}
      {filteredLogs.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border border-slate-200/90 dark:border-slate-800 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <History className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              {quizHistoryLogs.length === 0 ? 'لا توجد جلسات اختبار مسجلة حتى الآن' : 'لا توجد نتائج تطابق معايير البحث'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {quizHistoryLogs.length === 0
                ? 'ابدأ اختبارك الأول الآن لاختبار مهاراتك في المصطلحات والأنظمة العقارية وتوثيق نتيجتك.'
                : 'جرب تصفية أو تغيير كلمات البحث للعثور على سجلات الاختبار المطلوبة.'}
            </p>
          </div>
          {quizHistoryLogs.length === 0 && (
            <button
              onClick={() => setActiveTab('deck_builder')}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:scale-105 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <PlayCircle className="w-4 h-4" />
              <span>بدء اختبار جديد الآن 🚀</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLogs.map((log) => {
            const isPerfect = log.accuracyPct === 100;
            const isGood = log.accuracyPct >= 80;

            return (
              <div 
                key={log.id} 
                className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-800/90 shadow-xs hover:border-amber-500/40 transition-all space-y-3 group"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  
                  {/* Left Title & Metadata */}
                  <div className="flex items-start gap-3.5">
                    <div className={`w-11 h-11 rounded-2xl p-0.5 shrink-0 shadow-sm ${
                      isPerfect 
                        ? 'bg-gradient-to-tr from-emerald-500 to-teal-400' 
                        : isGood 
                        ? 'bg-gradient-to-tr from-amber-500 to-yellow-400' 
                        : 'bg-gradient-to-tr from-rose-500 to-orange-400'
                    }`}>
                      <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                        {isPerfect ? (
                          <Trophy className="w-5 h-5 text-emerald-400" />
                        ) : isGood ? (
                          <CheckCircle2 className="w-5 h-5 text-amber-400" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-rose-400" />
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                          {log.deckTitle}
                        </h4>
                        
                        {/* Quiz type pill */}
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                          {log.quizType === 'mcq' ? 'خيارات متعددة' : 'تقييم ذاتي'}
                        </span>

                        {/* Badge if available */}
                        {log.badge && (
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-black border border-amber-500/30 flex items-center gap-1">
                            <Award className="w-3 h-3 text-amber-500" />
                            <span>{log.badge}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-slate-500 dark:text-slate-400 text-xs font-semibold mt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{formatDate(log.date)}</span>
                        </span>

                        <span className="text-slate-300 dark:text-slate-700">•</span>

                        <span className="flex items-center gap-1 text-sky-600 dark:text-sky-400 font-bold">
                          <span>الزمن المستغرق:</span>
                          <span>{formatTimeSpent(log.timeSpentSeconds)}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Score & Retake Action */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-slate-100 dark:border-slate-800">
                    
                    {/* Score Badge */}
                    <div className={`px-3.5 py-1.5 rounded-2xl border text-left shrink-0 ${
                      isPerfect 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' 
                        : isGood 
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30' 
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                    }`}>
                      <div className="text-base font-black leading-tight flex items-center gap-1">
                        <span>{log.accuracyPct}%</span>
                        <span className="text-xs opacity-80">({log.score}/{log.totalQuestions})</span>
                      </div>
                      <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                        {isPerfect ? 'إتقان تام 🎉' : isGood ? 'نتيجة ممتازة 👍' : 'يحتاج مراجعة 💡'}
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleRetakeQuiz(log.deckId)}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-amber-500/20 dark:bg-slate-800 dark:hover:bg-amber-500/20 text-slate-700 hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-400 text-xs font-bold transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer"
                        title="إعادة الاختبار لهذه المجموعة"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">إعادة الاختبار</span>
                      </button>

                      <button
                        onClick={() => deleteQuizHistoryLog(log.id)}
                        className="p-2 rounded-xl bg-slate-100 hover:bg-rose-500/20 dark:bg-slate-800 dark:hover:bg-rose-500/20 text-slate-400 hover:text-rose-500 text-xs transition-all border border-slate-200 dark:border-slate-700 cursor-pointer"
                        title="حذف هذا السجل"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/30 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            
            <div className="space-y-1">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                تأكيد مسح كافة سجلات الاختبارات؟
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                سيؤدي هذا الإجراء إلى حذف جميع سجلات الجلسات السابقة بشكل دائم ولا يمكن التراجع عنه.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={() => {
                  clearQuizHistoryLogs();
                  setShowClearConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs shadow-lg shadow-rose-500/20 transition-all cursor-pointer"
              >
                نعم، مسح الكل 🗑️
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
