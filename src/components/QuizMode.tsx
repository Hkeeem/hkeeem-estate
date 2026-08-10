import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { FlashcardDeck, Flashcard } from '../types';
import { LeaderboardView } from './LeaderboardView';
import { QuizHistory } from './QuizHistory';
import { 
  Award, CheckCircle2, XCircle, RotateCcw, Shuffle, HelpCircle, 
  Lightbulb, Trophy, Brain, Flame, ArrowRight, Layers, Sparkles, Zap, ChevronLeft, ChevronRight, UserCheck, Star,
  Timer, Clock, Hourglass, AlertCircle, History
} from 'lucide-react';

interface QuizQuestion {
  card: Flashcard;
  options: string[];
  correctAnswer: string;
}

interface QuizModeProps {
  deck?: FlashcardDeck | null;
  onClose?: () => void;
  onSelectOtherDeck?: () => void;
}

export const QuizMode: React.FC<QuizModeProps> = ({ 
  deck: initialDeck, 
  onClose,
  onSelectOtherDeck 
}) => {
  const { decks, language, showToast, addLeaderboardEntry, addQuizHistoryLog, recordStudySession } = useApp();

  // Active Tab Mode: 'quiz' | 'leaderboard' | 'history'
  const [activeTab, setActiveTab] = useState<'quiz' | 'leaderboard' | 'history'>('quiz');

  // Quiz start timestamp
  const [quizStartTime] = useState<number>(() => Date.now());

  // Selected Deck for Quiz
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(
    initialDeck || (decks.length > 0 ? decks[0] : null)
  );

  // Sync if initialDeck changes
  useEffect(() => {
    if (initialDeck) {
      setSelectedDeck(initialDeck);
    }
  }, [initialDeck]);

  // Quiz Leaderboard Name & Submission State
  const [userName, setUserName] = useState('أنت (المستخدم الحالي)');
  const [hasSubmittedLeaderboard, setHasSubmittedLeaderboard] = useState(false);

  // Quiz Mode Types: 'mcq' (Multiple Choice) or 'self_grade' (Flip & Grade)
  const [quizType, setQuizType] = useState<'mcq' | 'self_grade'>('mcq');

  // Quiz State
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [userAnswersHistory, setUserAnswersHistory] = useState<{
    card: Flashcard;
    userChoice: string;
    isCorrect: boolean;
  }[]>([]);

  // Self Grade State (for self_grade mode)
  const [isFlipped, setIsFlipped] = useState(false);

  // Countdown Timer State
  const [timerPreset, setTimerPreset] = useState<number>(15); // Default 15s per question (0 = Disabled)
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);

  // Shuffle Toggle State
  const [isShuffled, setIsShuffled] = useState<boolean>(true);

  // Build / Shuffle Questions for the selected deck
  const initializeQuiz = (deckToUse: FlashcardDeck | null, shuffle = isShuffled) => {
    if (!deckToUse || !deckToUse.cards || deckToUse.cards.length === 0) {
      setQuestions([]);
      return;
    }

    let cards = [...deckToUse.cards];
    if (shuffle) {
      cards.sort(() => Math.random() - 0.5);
    }

    // Collect all potential back answers across the entire deck (or fallback defaults if deck is small)
    const allBackAnswers = deckToUse.cards.map((c) => c.back);

    const generatedQuestions: QuizQuestion[] = cards.map((card) => {
      // Pick 3 distractors from other cards in deck, or generic options if deck has fewer than 4 cards
      const otherAnswers = allBackAnswers.filter((a) => a !== card.back);
      let distractors: string[] = [];

      if (otherAnswers.length >= 3) {
        distractors = [...otherAnswers].sort(() => Math.random() - 0.5).slice(0, 3);
      } else {
        // Fallback distractors if deck has fewer than 4 cards
        const genericDistractors = [
          'غير كافية من حيث البيانات وتستوجب إعادة الفحص.',
          'النسبة المعتادة المحددة بـ 50% من إجمالي القيمة التقديرية.',
          'تعتمد فقط على السعر التاريخي للشراء بدون مراعاة التضخم.',
          'تتطلب ترخيصاً منفصلاً من وزارة التجارة قبل إتمام المعاملة.'
        ].filter((d) => d !== card.back);
        
        distractors = [...otherAnswers, ...genericDistractors].slice(0, 3);
      }

      const options = [card.back, ...distractors].sort(() => Math.random() - 0.5);

      return {
        card,
        options,
        correctAnswer: card.back
      };
    });

    setQuestions(generatedQuestions);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setIncorrectCount(0);
    setStreak(0);
    setMaxStreak(0);
    setQuizFinished(false);
    setShowHint(false);
    setUserAnswersHistory([]);
    setIsFlipped(false);
    setHasSubmittedLeaderboard(false);
    setTimeLeft(timerPreset);
    setIsTimedOut(false);
  };

  // Countdown Timer interval handler
  useEffect(() => {
    // Stop timer if disabled (0), or question already answered, or finished, or on leaderboard
    if (timerPreset === 0 || isAnswered || quizFinished || questions.length === 0 || activeTab !== 'quiz') {
      return;
    }

    setTimeLeft(timerPreset);
    setIsTimedOut(false);

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentIndex, questions, quizFinished, isAnswered, activeTab, timerPreset, quizType]);

  const handleTimeout = () => {
    if (isAnswered || quizFinished) return;

    setIsTimedOut(true);
    const currentQuestion = questions[currentIndex];
    if (!currentQuestion) return;

    if (quizType === 'mcq') {
      setIsAnswered(true);
      setSelectedAnswer('__TIMEOUT__');
      setIncorrectCount((prev) => prev + 1);
      setStreak(0);

      setUserAnswersHistory((prev) => [
        ...prev,
        {
          card: currentQuestion.card,
          userChoice: '⏱️ انتهى الوقت المخصص (مهلة زمنية)',
          isCorrect: false
        }
      ]);

      showToast('⏱️ انتهى الوقت المخصص لإجابة هذا السؤال!');
    } else if (quizType === 'self_grade') {
      setIsFlipped(true);
      showToast('⏱️ انتهى الوقت المخصص للتفكير! تم كشف الإجابة للتقييم.');
    }
  };

  const handleSaveToLeaderboard = () => {
    if (!selectedDeck || hasSubmittedLeaderboard) return;

    const totalQ = questions.length;
    const calcAccuracy = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;
    
    let badge = '🎯 دقة متناهية';
    if (timerPreset > 0 && calcAccuracy >= 90) {
      badge = `⚡ تحدي السرعة (${timerPreset}ث)`;
    } else if (calcAccuracy === 100 && maxStreak >= totalQ) {
      badge = '🏆 خبير التقييم المثالي';
    } else if (maxStreak >= 3) {
      badge = '🔥 شعلة الاستمرارية';
    } else if (calcAccuracy >= 80) {
      badge = '⚡ استجابة سريعة';
    }

    addLeaderboardEntry({
      userName: userName.trim() || 'متعلم عقاري',
      deckId: selectedDeck.id,
      deckTitle: selectedDeck.title,
      score,
      totalQuestions: totalQ,
      accuracyPct: calcAccuracy,
      streak: maxStreak,
      badge,
      quizType
    });

    setHasSubmittedLeaderboard(true);
    setActiveTab('leaderboard');
  };

  // Initialize when selectedDeck changes
  useEffect(() => {
    initializeQuiz(selectedDeck, isShuffled);
  }, [selectedDeck]);

  // Handle MCQ Option Selection
  const handleSelectOption = (option: string) => {
    if (isAnswered) return;

    setSelectedAnswer(option);
    setIsAnswered(true);
    recordStudySession();

    const currentQuestion = questions[currentIndex];
    const isCorrect = option === currentQuestion.correctAnswer;

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
    } else {
      setIncorrectCount((prev) => prev + 1);
      setStreak(0);
    }

    setUserAnswersHistory((prev) => [
      ...prev,
      {
        card: currentQuestion.card,
        userChoice: option,
        isCorrect
      }
    ]);
  };

  // Handle Self-Grade Result
  const handleSelfGrade = (isCorrect: boolean) => {
    const currentQuestion = questions[currentIndex];

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setStreak((prev) => {
        const next = prev + 1;
        if (next > maxStreak) setMaxStreak(next);
        return next;
      });
    } else {
      setIncorrectCount((prev) => prev + 1);
      setStreak(0);
    }

    setUserAnswersHistory((prev) => [
      ...prev,
      {
        card: currentQuestion.card,
        userChoice: isCorrect ? currentQuestion.correctAnswer : 'إجابة خاطئة (تقييم ذاتي)',
        isCorrect
      }
    ]);

    handleNextQuestion();
  };

  // Return to previous question
  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowHint(false);
      setIsFlipped(false);
    }
  };

  // Advance to next question or finish
  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowHint(false);
      setIsFlipped(false);
    } else {
      setQuizFinished(true);

      if (selectedDeck) {
        const totalQ = questions.length;
        const calcAccuracy = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;
        const timeSpent = Math.max(15, Math.round((Date.now() - quizStartTime) / 1000));

        let badge = '🎯 دقة متناهية';
        if (timerPreset > 0 && calcAccuracy >= 90) {
          badge = `⚡ تحدي السرعة (${timerPreset}ث)`;
        } else if (calcAccuracy === 100 && maxStreak >= totalQ) {
          badge = '🏆 خبير التقييم المثالي';
        } else if (maxStreak >= 3) {
          badge = '🔥 شعلة الاستمرارية';
        } else if (calcAccuracy >= 80) {
          badge = '⚡ استجابة سريعة';
        }

        addQuizHistoryLog({
          deckId: selectedDeck.id,
          deckTitle: selectedDeck.title,
          score,
          totalQuestions: totalQ,
          accuracyPct: calcAccuracy,
          timeSpentSeconds: timeSpent,
          quizType,
          badge
        });
      }

      showToast('🎉 اكتمل الاختبار بنجاح! تم حفظ نتيجتك في سجّل الاختبارات.');
    }
  };

  // Keyboard Navigation Listener
  useEffect(() => {
    if (activeTab !== 'quiz' || questions.length === 0 || quizFinished) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keypresses if user is typing in input or textarea
      const activeEl = document.activeElement;
      if (
        activeEl &&
        (activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA' ||
          activeEl.getAttribute('contenteditable') === 'true')
      ) {
        return;
      }

      // Flip card: ArrowUp, ArrowDown, Space, or Key F
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === ' ' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } 
      // Next card / question: ArrowLeft (forward in RTL layout)
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (currentIndex < questions.length - 1) {
          handleNextQuestion();
        } else if (isAnswered || quizType === 'self_grade') {
          handleNextQuestion();
        }
      } 
      // Previous card / question: ArrowRight (backward in RTL layout)
      else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (currentIndex > 0) {
          handlePrevQuestion();
        }
      } 
      // Option selection or Self Grade shortcut keys: 1, 2, 3, 4
      else if (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4') {
        if (quizType === 'mcq' && !isAnswered) {
          const optionIdx = parseInt(e.key, 10) - 1;
          const q = questions[currentIndex];
          if (q && q.options[optionIdx]) {
            e.preventDefault();
            handleSelectOption(q.options[optionIdx]);
          }
        } else if (quizType === 'self_grade' && isFlipped) {
          e.preventDefault();
          if (e.key === '1') handleSelfGrade(false);
          if (e.key === '2') handleSelfGrade(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeTab,
    questions,
    quizFinished,
    quizType,
    isFlipped,
    isAnswered,
    currentIndex
  ]);

  const handleShuffleAndReset = () => {
    initializeQuiz(selectedDeck, isShuffled);
    showToast(isShuffled ? '🔀 تم خلط أسئلة وخيارات الاختبار عشوائياً' : '🔄 تم إعادة تشغيل الاختبار بالترتيب الأصلي');
  };

  const handleToggleShuffle = () => {
    const nextShuffle = !isShuffled;
    setIsShuffled(nextShuffle);
    initializeQuiz(selectedDeck, nextShuffle);
    if (nextShuffle) {
      showToast('🔀 تم تفعيل الخلط العشوائي لأسئلة المجموعات');
    } else {
      showToast('📋 تم تفعيل الترتيب التسلسلي الأصلي لبطاقات المجموعة');
    }
  };

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;
  const progressPct = totalQ > 0 ? Math.round(((currentIndex + (isAnswered || quizFinished ? 1 : 0)) / totalQ) * 100) : 0;
  const accuracyPct = totalQ > 0 && (score + incorrectCount > 0)
    ? Math.round((score / (score + incorrectCount)) * 100) 
    : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in pb-12">
      
      {/* Quiz Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/80 rounded-3xl p-6 border border-amber-500/30 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <Brain className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-amber-300">
                  {language === 'ar' ? 'اختبار تذكر البطاقات (Quiz Mode)' : 'Flashcards Quiz Mode'}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black border border-amber-400/30">
                  تفاعلي
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                اختبر استيعابك وحفظك لمفاهيم البطاقات واكسب نقاط الإتقان.
              </p>
            </div>
          </div>

          {/* Action Header Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('quiz')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 shadow-sm ${
                activeTab === 'quiz'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              <span>الاختبار</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('leaderboard')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 shadow-sm ${
                activeTab === 'leaderboard'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 fill-amber-400 text-slate-950" />
              <span>لوحة الصدارة</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1 shadow-sm ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 shadow-md'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30'
              }`}
            >
              <History className="w-3.5 h-3.5 text-amber-400" />
              <span>السجل</span>
            </button>

            {activeTab === 'quiz' && (
              <button
                type="button"
                onClick={handleToggleShuffle}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 shadow-sm ${
                  isShuffled
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/50 hover:bg-amber-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
                }`}
                title={isShuffled ? 'الخلط مفعل - انقر لتحويل البطاقات إلى الترتيب التسلسلي الأصلي' : 'الخلط متوقف - انقر لتفعيل الخلط العشوائي للبطاقات'}
              >
                <Shuffle className={`w-3.5 h-3.5 ${isShuffled ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
                <span className="hidden sm:inline">{isShuffled ? 'خلط: مفعل' : 'خلط: متوقف'}</span>
              </button>
            )}

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="إغلاق الاختبار"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Deck Selector & Quiz Type Switcher Row (Only visible when activeTab === 'quiz') */}
        {activeTab === 'quiz' && (
          <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            
            {/* Select Deck Dropdown */}
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <Layers className="w-4 h-4 text-amber-400 shrink-0" />
              <select
                value={selectedDeck?.id || ''}
                onChange={(e) => {
                  const found = decks.find((d) => d.id === e.target.value);
                  if (found) setSelectedDeck(found);
                }}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-950 text-amber-300 text-xs font-bold border border-slate-700 focus:outline-none focus:border-amber-400 cursor-pointer"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.cards.length} بطاقات)
                  </option>
                ))}
              </select>
            </div>

            {/* Shuffle Toggle Switch Button */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 px-1.5 text-[10px] font-extrabold text-amber-400">
                <Shuffle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">الخلط العشوائي:</span>
              </div>
              <button
                type="button"
                onClick={handleToggleShuffle}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center gap-1 ${
                  isShuffled
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
                title={isShuffled ? 'إيقاف الخلط العشوائي والعودة للترتيب الأصلي' : 'تفعيل الخلط العشوائي للبطاقات'}
              >
                <span>{isShuffled ? 'مُفعّل 🔀' : 'متوقف ➡️'}</span>
              </button>
            </div>

            {/* Quiz Type Selector Toggle */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setQuizType('mcq');
                  initializeQuiz(selectedDeck, isShuffled);
                }}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  quizType === 'mcq'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                خيارات متعددة
              </button>

              <button
                type="button"
                onClick={() => {
                  setQuizType('self_grade');
                  initializeQuiz(selectedDeck, isShuffled);
                }}
                className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                  quizType === 'self_grade'
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                بطاقة وتقييم ذاتي
              </button>
            </div>

            {/* Timer Preset Selector Toggle */}
            <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
              <div className="flex items-center gap-1 px-1.5 text-[10px] font-extrabold text-amber-400">
                <Timer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">المؤقت:</span>
              </div>
              {[
                { label: 'بدون', value: 0 },
                { label: '10ث', value: 10 },
                { label: '15ث', value: 15 },
                { label: '30ث', value: 30 }
              ].map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    setTimerPreset(t.value);
                    setTimeLeft(t.value);
                    setIsTimedOut(false);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                    timerPreset === t.value
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title={t.value === 0 ? 'إيقاف المؤقت' : `${t.value} ثانية لكل سؤال`}
                >
                  {t.label}
                </button>
              ))}
            </div>

          </div>
        )}
      </div>

      {/* LEADERBOARD VIEW */}
      {activeTab === 'leaderboard' && (
        <LeaderboardView
          onStartQuizForDeck={(deckId) => {
            const found = decks.find((d) => d.id === deckId);
            if (found) {
              setSelectedDeck(found);
              setActiveTab('quiz');
              initializeQuiz(found, true);
            }
          }}
          onBack={() => setActiveTab('quiz')}
        />
      )}

      {/* QUIZ HISTORY LOGS VIEW */}
      {activeTab === 'history' && (
        <QuizHistory
          onStartQuizForDeck={(deckId) => {
            const found = decks.find((d) => d.id === deckId);
            if (found) {
              setSelectedDeck(found);
              setActiveTab('quiz');
              initializeQuiz(found, true);
            }
          }}
        />
      )}

      {/* ACTIVE QUIZ QUESTIONS & RESULTS SCREEN */}
      {activeTab === 'quiz' && (
        <>
          {/* No Questions Warning */}
          {(!questions || questions.length === 0) && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 space-y-3">
              <HelpCircle className="w-12 h-12 mx-auto text-amber-500 animate-bounce" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                لا توجد بطاقات متاحة للاختبار في هذه المجموعة
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يرجى اختيار مجموعة أخرى تحتوي على بطاقات تعليمية أو إضافتها من منشئ البطاقات.
              </p>
            </div>
          )}

      {/* ACTIVE QUIZ SCREEN */}
      {questions.length > 0 && !quizFinished && (
        <div className="space-y-5">
          
          {/* Live Progress Bar & Score Counters */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-black border border-amber-500/20">
                  سؤال {currentIndex + 1} من {totalQ}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  ({progressPct}%)
                </span>

                {/* Countdown Timer Badge */}
                {timerPreset > 0 && (
                  <div 
                    className={`px-2.5 py-0.5 rounded-xl text-[11px] font-black border flex items-center gap-1 transition-all ${
                      isTimedOut
                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/40 animate-bounce'
                        : timeLeft <= 5
                        ? 'bg-rose-500/20 text-rose-500 border-rose-500/50 animate-pulse'
                        : timeLeft <= timerPreset / 2
                        ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    <Clock className={`w-3.5 h-3.5 ${timeLeft <= 5 && !isAnswered ? 'animate-spin' : ''}`} />
                    <span>{isTimedOut ? 'انتهى الوقت!' : `${timeLeft} ثانية`}</span>
                  </div>
                )}
              </div>

              {/* Live Streak & Accuracy Stats */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 text-amber-500 font-black" title="الاستمرارية الصحيحة المتتالية">
                  <Flame className="w-4 h-4 fill-amber-500" />
                  <span>{streak}</span>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-black">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{score} صح</span>
                </div>

                <div className="flex items-center gap-1.5 text-rose-500 font-black">
                  <XCircle className="w-4 h-4" />
                  <span>{incorrectCount} خطأ</span>
                </div>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${((currentIndex + 1) / totalQ) * 100}%` }}
              />
            </div>
          </div>

          {/* Keyboard Shortcuts Hint Bar */}
          <div className="bg-slate-900/90 text-slate-300 rounded-2xl p-3 px-4 border border-amber-500/30 text-xs flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <span className="text-sm">⌨️</span>
              <span>التنقل بأسهم لوحة المفاتيح:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700 text-slate-200">
                <kbd className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700 text-amber-300">↑</kbd>
                <kbd className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700 text-amber-300">↓</kbd>
                <span className="text-slate-400">أو</span>
                <kbd className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700 text-amber-300">Space</kbd>
                <span>قلب البطاقة</span>
              </span>
              <span className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700 text-slate-200">
                <kbd className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700 text-amber-300">←</kbd>
                <span>البطاقة التالية</span>
              </span>
              <span className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700 text-slate-200">
                <kbd className="font-mono bg-slate-950 px-1.5 py-0.5 rounded border border-slate-700 text-amber-300">→</kbd>
                <span>البطاقة السابقة</span>
              </span>
            </div>
          </div>

          {/* QUESTION DISPLAY CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/90 dark:border-slate-800 shadow-xl space-y-6">
            
            {/* Question Front */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-amber-500 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 fill-amber-500" />
                  <span>السؤال (الوجه الأمامي):</span>
                </span>

                {currentQ.card.hint && (
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs font-extrabold text-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>{showHint ? 'إخفاء التلميح' : 'إظهار التلميح'}</span>
                  </button>
                )}
              </div>

              <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white leading-relaxed">
                {currentQ.card.front}
              </h3>

              {/* Question Countdown Progress Line */}
              {timerPreset > 0 && (
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/60 dark:border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className={`flex items-center gap-1.5 ${
                      isTimedOut 
                        ? 'text-rose-500' 
                        : timeLeft <= 5 && !isAnswered
                        ? 'text-rose-500 animate-pulse' 
                        : 'text-amber-500'
                    }`}>
                      <Timer className="w-3.5 h-3.5" />
                      {isTimedOut 
                        ? '⏱️ انتهى الوقت المخصص لإجابة السؤال!' 
                        : isAnswered 
                        ? `⏱️ استغرقت الإجابة المهلة الزمانية` 
                        : `⏱️ المتبقي للسرعة: ${timeLeft} ثوانٍ`}
                    </span>
                    <span className="text-slate-400 text-[11px] font-bold">
                      {Math.max(0, Math.round((timeLeft / timerPreset) * 100))}%
                    </span>
                  </div>

                  {/* Draining Timer Bar */}
                  <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${
                        isTimedOut || (timeLeft <= 5 && !isAnswered)
                          ? 'bg-rose-500' 
                          : timeLeft <= timerPreset / 2 
                          ? 'bg-amber-500' 
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.max(0, (timeLeft / timerPreset) * 100)}%` }}
                    />
                  </div>
                </div>
              )}

              {showHint && currentQ.card.hint && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold animate-fade-in">
                  💡 تلميح مساعد: {currentQ.card.hint}
                </div>
              )}
            </div>

            {/* MCQ TYPE INTERFACE */}
            {quizType === 'mcq' && (
              <div className="space-y-3 pt-2">
                <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  اختر الإجابة الصحيحة المطابقة للوجه الخلفي للبطاقة:
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {currentQ.options.map((option, idx) => {
                    const isSelected = selectedAnswer === option;
                    const isCorrectOption = option === currentQ.correctAnswer;

                    let btnStyle = 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200/90 dark:border-slate-700 hover:border-amber-400/80 hover:bg-amber-500/5';

                    if (isAnswered) {
                      if (isCorrectOption) {
                        btnStyle = 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500 font-extrabold shadow-md';
                      } else if (isSelected && !isCorrectOption) {
                        btnStyle = 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500 font-extrabold';
                      } else {
                        btnStyle = 'bg-slate-100 dark:bg-slate-900 text-slate-400 border-slate-200/50 dark:border-slate-800 opacity-60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectOption(option)}
                        disabled={isAnswered}
                        className={`w-full p-4 rounded-2xl border text-right text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-start justify-between gap-3 ${btnStyle}`}
                      >
                        <span className="flex-1 leading-relaxed">{option}</span>

                        {isAnswered && isCorrectOption && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                        )}
                        {isAnswered && isSelected && !isCorrectOption && (
                          <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Box & Next Button */}
                {isAnswered && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 animate-slide-down">
                    <div>
                      {selectedAnswer === '__TIMEOUT__' ? (
                        <p className="text-xs font-black text-rose-500 flex items-center gap-1.5">
                          <Clock className="w-4 h-4 animate-bounce" />
                          <span>انتهى الوقت المخصص للسؤال (0 ثانية)! تم احتساب خيار خاطئ بانتهاء المهلة. الإجابة الصحيحة باللون الأخضر.</span>
                        </p>
                      ) : selectedAnswer === currentQ.correctAnswer ? (
                        <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>إجابة صحيحة! أحسنت صنعاً 🎉</span>
                        </p>
                      ) : (
                        <p className="text-xs font-black text-rose-500 flex items-center gap-1.5">
                          <XCircle className="w-4 h-4" />
                          <span>إجابة غير صحيحة. الإجابة الصحيحة محددة بالأخضر أعلاه.</span>
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="py-2.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2 mr-auto"
                    >
                      <span>{currentIndex < totalQ - 1 ? 'السؤال التالي' : 'إنهاء الاختبار وإظهار النتيجة'}</span>
                      <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* SELF GRADE FLIP INTERFACE */}
            {quizType === 'self_grade' && (
              <div className="space-y-4 pt-2">
                <p className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  فكر في الإجابة، ثم انقر لقلب البطاقة وتقييم مدى تذكرك:
                </p>

                <div
                  onClick={() => setIsFlipped(!isFlipped)}
                  className={`p-6 rounded-2xl border-2 cursor-pointer transition-all min-h-[160px] flex flex-col justify-center text-center space-y-2 ${
                    isFlipped
                      ? 'bg-slate-900 text-amber-300 border-amber-400 shadow-xl'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-extrabold text-slate-400">
                    {isFlipped ? 'الوجه الخلفي (الإجابة الصحيحة):' : 'انقر لإظهار الإجابة الصحيحة 🔄'}
                  </p>
                  {isFlipped && (
                    <p className="text-sm sm:text-base font-black text-emerald-400 leading-relaxed animate-fade-in">
                      {currentQ.correctAnswer}
                    </p>
                  )}
                </div>

                {isFlipped && (
                  <div className="pt-2 flex items-center justify-center gap-3 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => handleSelfGrade(false)}
                      className="py-3 px-5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 font-black text-xs transition-all cursor-pointer flex items-center gap-2"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>لم أتمكن من التذكر (خطأ) [1]</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelfGrade(true)}
                      className="py-3 px-5 rounded-2xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40 font-black text-xs transition-all cursor-pointer flex items-center gap-2 shadow-md shadow-emerald-500/10"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تذكرتها بشكل صحيح (صحيح) [2]</span>
                    </button>
                  </div>
                )}

                {/* Bottom Card Navigation Toolbar for Self Grade */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handlePrevQuestion}
                    disabled={currentIndex === 0}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      currentIndex === 0
                        ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700'
                    }`}
                    title="الرجوع للبطاقة السابقة (سهم أيمن)"
                  >
                    <ChevronRight className="w-4 h-4" />
                    <span>السابق</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="py-2 px-3.5 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1.5"
                    title="قلب البطاقة (مسافة أو سهم أعلى/أسفل)"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isFlipped ? 'إخفاء الإجابة' : 'قلب البطاقة'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="py-2 px-3.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-amber-500/20"
                    title="الانتقال للبطاقة التالية (سهم أيسر)"
                  >
                    <span>{currentIndex < totalQ - 1 ? 'التالي' : 'إنهاء'}</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

      {/* FINAL QUIZ RESULTS SUMMARY SCREEN */}
      {quizFinished && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 text-center animate-fade-in">
          
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30">
            <Trophy className="w-10 h-10 stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              {accuracyPct >= 80 ? '🌟 نتيجة ممتازة جداً!' : accuracyPct >= 50 ? '👏 أداء جيد ومبشر!' : '💪 ممارسة جيدة! حاول مرة أخرى'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              أكملت اختيار مجموعة "{selectedDeck?.title}" بنجاح.
            </p>
          </div>

          {/* Results Score Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80">
              <span className="text-[10px] font-extrabold text-slate-400 block">نسبة الدقة</span>
              <span className="text-xl font-black text-amber-500">{accuracyPct}%</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80">
              <span className="text-[10px] font-extrabold text-slate-400 block">الإجابات الصحيحة</span>
              <span className="text-xl font-black text-emerald-500">{score} / {totalQ}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80">
              <span className="text-[10px] font-extrabold text-slate-400 block">الإجابات الخاطئة</span>
              <span className="text-xl font-black text-rose-500">{incorrectCount}</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80">
              <span className="text-[10px] font-extrabold text-slate-400 block">أعلى استمرارية</span>
              <span className="text-xl font-black text-yellow-500 flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 fill-amber-500" />
                <span>{maxStreak}</span>
              </span>
            </div>
          </div>

          {/* SUBMIT TO LEADERBOARD CARD */}
          <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-amber-500/10 rounded-2xl p-4 border border-amber-500/30 text-right space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>تسجيل نتيجتك في لوحة الصدارة العامة 🏆</span>
              </h4>
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-extrabold bg-amber-400/20 px-2 py-0.5 rounded-md">
                تنافس وحافظ على استمراريتك
              </span>
            </div>

            {hasSubmittedLeaderboard ? (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold flex items-center gap-2 justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم تسجيل إنجازك بنجاح في لوحة الصدارة!</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('leaderboard')}
                  className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 transition-all cursor-pointer"
                >
                  مشاهدة الترتيب
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="اكتب اسمك للمنافسة..."
                  className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-xs font-bold border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={handleSaveToLeaderboard}
                  className="py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Trophy className="w-4 h-4" />
                  <span>تأكيد وتسجيل بالصدارة</span>
                </button>
              </div>
            )}
          </div>

          {/* User Answers Breakdown List */}
          {userAnswersHistory.length > 0 && (
            <div className="text-right space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-500" />
                <span>مراجعة الأسئلة وتفاصيل الإجابات:</span>
              </h4>

              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
                {userAnswersHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-xs font-medium space-y-1 ${
                      item.isCorrect
                        ? 'bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20 text-slate-700 dark:text-slate-200'
                        : 'bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/20 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-bold">
                      <span className="line-clamp-1">{idx + 1}. {item.card.front}</span>
                      {item.isCorrect ? (
                        <span className="text-emerald-500 font-extrabold shrink-0 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> صحيح
                        </span>
                      ) : (
                        <span className="text-rose-500 font-extrabold shrink-0 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> خاطئ
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      الإجابة الصحيحة: <span className="font-bold text-emerald-600 dark:text-emerald-400">{item.card.back}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Actions Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleShuffleAndReset}
              className="py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-xl shadow-amber-500/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4 stroke-[2.5]" />
              <span>إعادة الاختبار بأسئلة مخلوطة</span>
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-6 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
              >
                العودة إلى المجموعات
              </button>
            )}
          </div>

        </div>
      )}
        </>
      )}

    </div>
  );
};
