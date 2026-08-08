import React, { useState, useEffect } from 'react';
import { 
  Award, Sparkles, Flame, CheckCircle2, Lock, Star, Zap, Trophy, 
  Target, ShieldCheck, ChevronRight, Share2, Play, RefreshCw, X, 
  Layers, Check, Clock, BookmarkCheck, TrendingUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudyBadge, BadgeCategory, BadgeRarity } from '../types';

export const BadgeSystem: React.FC = () => {
  const { 
    studyStreak, 
    quizHistoryLogs, 
    decks, 
    isPro, 
    setActiveTab, 
    showToast,
    recordStudySession
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unlocked' | 'locked' | BadgeCategory>('all');
  const [selectedBadge, setSelectedBadge] = useState<StudyBadge | null>(null);
  const [unlockedStateOverride, setUnlockedStateOverride] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('unlocked_badges_override');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Calculate dynamic stats
  const totalSessions = quizHistoryLogs.length;
  const perfectScoresCount = quizHistoryLogs.filter(l => l.accuracyPct === 100).length;
  const fastQuizzesCount = quizHistoryLogs.filter(l => l.timeSpentSeconds > 0 && l.timeSpentSeconds <= 75).length;
  const saudiDeckCompleted = quizHistoryLogs.some(l => l.deckId === 'deck-saudi-regulations' || l.deckTitle.includes('الأنظمة'));
  
  // Today's session count
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessionsCount = quizHistoryLogs.filter(l => l.date && l.date.startsWith(todayStr)).length;

  // Master badge definitions
  const badgeDefinitions: StudyBadge[] = [
    {
      id: 'badge-first-step',
      title: 'الخطوة الأولى',
      description: 'إكمال أول جلسة مراجعة واختبار للبطاقات التعليمية بنجاح.',
      iconName: 'Play',
      category: 'decks',
      categoryLabel: 'إكمال المجموعات',
      rarity: 'common',
      xpReward: 50,
      currentProgress: Math.min(totalSessions, 1),
      maxProgress: 1,
      unitLabel: 'جلسة',
      isUnlocked: totalSessions >= 1 || !!unlockedStateOverride['badge-first-step'],
      unlockedAt: '2026-07-28',
      criteriaRequirement: 'إكمال جلسة اختبار واحدة في مجموعات البطاقات'
    },
    {
      id: 'badge-deck-master',
      title: 'بطل المجموعات',
      description: 'إكمال المراجعة لاختبارات 3 مجموعات مختلفة من البطاقات.',
      iconName: 'Layers',
      category: 'decks',
      categoryLabel: 'إكمال المجموعات',
      rarity: 'rare',
      xpReward: 150,
      currentProgress: Math.min(totalSessions, 3),
      maxProgress: 3,
      unitLabel: 'مجموعات',
      isUnlocked: totalSessions >= 3 || !!unlockedStateOverride['badge-deck-master'],
      unlockedAt: totalSessions >= 3 ? '2026-07-29' : undefined,
      criteriaRequirement: 'إكمال 3 جلسات اختبار في مختلف المجموعات'
    },
    {
      id: 'badge-perfect-score',
      title: 'علامة كاملة 100%',
      description: 'تحقيق نتيجة دقة 100% بدون أي خطأ في أحد اختبارات البطاقات.',
      iconName: 'CheckCircle2',
      category: 'accuracy',
      categoryLabel: 'الدقة والسرعة',
      rarity: 'epic',
      xpReward: 200,
      currentProgress: Math.min(perfectScoresCount, 1),
      maxProgress: 1,
      unitLabel: 'اختبار دقيق',
      isUnlocked: perfectScoresCount >= 1 || !!unlockedStateOverride['badge-perfect-score'],
      unlockedAt: '2026-07-29',
      criteriaRequirement: 'الحصول على نسبة إجابة صحيحة 100% في أي اختبار'
    },
    {
      id: 'badge-streak-3',
      title: 'شعلة الإصرار (3 أيام)',
      description: 'المواظبة على الدراسة والمراجعة لمدة 3 أيام متتالية دون انقطاع.',
      iconName: 'Flame',
      category: 'streak',
      categoryLabel: 'الأهداف والاستمرار',
      rarity: 'common',
      xpReward: 100,
      currentProgress: Math.min(studyStreak, 3),
      maxProgress: 3,
      unitLabel: 'أيام تتابع',
      isUnlocked: studyStreak >= 3 || !!unlockedStateOverride['badge-streak-3'],
      unlockedAt: studyStreak >= 3 ? '2026-07-29' : undefined,
      criteriaRequirement: 'الوصول إلى تتابع دراسة 3 أيام متواصلة'
    },
    {
      id: 'badge-streak-7',
      title: 'فارس الاستمرارية (7 أيام)',
      description: 'الاستمرار في الدراسة اليومية لمدة أسبوع كامل دون انقطاع.',
      iconName: 'Trophy',
      category: 'streak',
      categoryLabel: 'الأهداف والاستمرار',
      rarity: 'epic',
      xpReward: 300,
      currentProgress: Math.min(studyStreak, 7),
      maxProgress: 7,
      unitLabel: 'أيام تتابع',
      isUnlocked: studyStreak >= 7 || !!unlockedStateOverride['badge-streak-7'],
      unlockedAt: studyStreak >= 7 ? '2026-08-01' : undefined,
      criteriaRequirement: 'الوصول إلى تتابع دراسة 7 أيام متواصلة'
    },
    {
      id: 'badge-daily-goal',
      title: 'مُنجز الهدف اليومي',
      description: 'تحقيق هدف الدراسة اليومي بإكمال أكثر من اختباري بطاقات في يوم واحد.',
      iconName: 'Target',
      category: 'goals',
      categoryLabel: 'الأهداف والاستمرار',
      rarity: 'common',
      xpReward: 100,
      currentProgress: Math.min(todaySessionsCount, 2),
      maxProgress: 2,
      unitLabel: 'جلسات اليوم',
      isUnlocked: todaySessionsCount >= 2 || !!unlockedStateOverride['badge-daily-goal'],
      unlockedAt: todaySessionsCount >= 2 ? todayStr : undefined,
      criteriaRequirement: 'إجراء جولتي مراجعة أو اختبار في نفس اليوم'
    },
    {
      id: 'badge-saudi-expert',
      title: 'خبير الأنظمة السعودية',
      description: 'إتقان مراجعة بطاقات الأنظمة العقارية وتراخيص الهيئة العامة للعقار.',
      iconName: 'ShieldCheck',
      category: 'special',
      categoryLabel: 'إنجازات خاصة',
      rarity: 'rare',
      xpReward: 150,
      currentProgress: saudiDeckCompleted ? 1 : 0,
      maxProgress: 1,
      unitLabel: 'مجموعة أنظمة',
      isUnlocked: saudiDeckCompleted || !!unlockedStateOverride['badge-saudi-expert'],
      unlockedAt: '2026-07-28',
      criteriaRequirement: 'إكمال اختبار مجموعة الأنظمة العقارية والتراخيص'
    },
    {
      id: 'badge-speed-demon',
      title: 'البرق العقاري ⚡',
      description: 'إكمال اختبار البطاقات في زمن قياسي أقل من 75 ثانية بدقة عالية.',
      iconName: 'Zap',
      category: 'accuracy',
      categoryLabel: 'الدقة والسرعة',
      rarity: 'epic',
      xpReward: 250,
      currentProgress: Math.min(fastQuizzesCount, 1),
      maxProgress: 1,
      unitLabel: 'اختبار سريعة',
      isUnlocked: fastQuizzesCount >= 1 || !!unlockedStateOverride['badge-speed-demon'],
      unlockedAt: '2026-07-29',
      criteriaRequirement: 'إنهاء اختبار بطاقات خلال أقل من 75 ثانية'
    },
    {
      id: 'badge-licensed-valuer',
      title: 'مقيّم عقاري معتمد 🎓',
      description: 'إنجاز 10 جلسات دراسية واختبارية شاملة لمصطلحات وأساليب التقييم.',
      iconName: 'Award',
      category: 'decks',
      categoryLabel: 'إكمال المجموعات',
      rarity: 'legendary',
      xpReward: 600,
      currentProgress: Math.min(totalSessions, 10),
      maxProgress: 10,
      unitLabel: 'جلسات',
      isUnlocked: totalSessions >= 10 || !!unlockedStateOverride['badge-licensed-valuer'],
      unlockedAt: totalSessions >= 10 ? todayStr : undefined,
      criteriaRequirement: 'إكمال 10 جلسات مراجعة واختبار في البطاقات'
    },
    {
      id: 'badge-deck-creator',
      title: 'صانع المعرفة',
      description: 'إنشاء أو استيراد مجموعة بطاقات تعليمية مخصصة جديدة.',
      iconName: 'BookmarkCheck',
      category: 'special',
      categoryLabel: 'إنجازات خاصة',
      rarity: 'common',
      xpReward: 75,
      currentProgress: decks.length > 2 ? 1 : 0,
      maxProgress: 1,
      unitLabel: 'مجموعة مخصصة',
      isUnlocked: decks.length > 2 || !!unlockedStateOverride['badge-deck-creator'],
      unlockedAt: decks.length > 2 ? '2026-07-30' : undefined,
      criteriaRequirement: 'إضافة مجموعة بطاقات خاصة جديدة للبنك التعليمي'
    },
    {
      id: 'badge-diamond-daily',
      title: 'مواظب ماسي 💎',
      description: 'تحقيق أهداف الدراسة اليومية لمدة 5 أيام متتالية.',
      iconName: 'Star',
      category: 'goals',
      categoryLabel: 'الأهداف والاستمرار',
      rarity: 'legendary',
      xpReward: 500,
      currentProgress: Math.min(studyStreak, 5),
      maxProgress: 5,
      unitLabel: 'أيام إنجاز',
      isUnlocked: studyStreak >= 5 || !!unlockedStateOverride['badge-diamond-daily'],
      unlockedAt: studyStreak >= 5 ? todayStr : undefined,
      criteriaRequirement: 'تحقيق الهدف اليومي لمدة 5 أيام متواصلة'
    },
    {
      id: 'badge-pro-scholar',
      title: 'عضو النخبة الأكاديمية 👑',
      description: 'الحصول على العضوية الاحترافية Pro وتجاوز 1000 نقطة خبرة XP.',
      iconName: 'Sparkles',
      category: 'special',
      categoryLabel: 'إنجازات خاصة',
      rarity: 'legendary',
      xpReward: 750,
      currentProgress: isPro ? 1 : 0,
      maxProgress: 1,
      unitLabel: 'اشتراك فعال',
      isUnlocked: isPro || !!unlockedStateOverride['badge-pro-scholar'],
      unlockedAt: isPro ? '2026-07-28' : undefined,
      criteriaRequirement: 'ترقية الحساب إلى العضوية الموثقة Pro'
    }
  ];

  // Calculate total XP and level
  const unlockedBadges = badgeDefinitions.filter(b => b.isUnlocked);
  const totalXP = unlockedBadges.reduce((acc, b) => acc + b.xpReward, 0);
  
  // Level threshold calculation: Every 300 XP is 1 level
  const currentLevel = Math.floor(totalXP / 300) + 1;
  const xpInCurrentLevel = totalXP % 300;
  const xpForNextLevel = 300;
  const levelProgressPct = Math.min(Math.round((xpInCurrentLevel / xpForNextLevel) * 100), 100);

  // Filter badges according to active tab
  const filteredBadges = badgeDefinitions.filter(b => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'unlocked') return b.isUnlocked;
    if (activeFilter === 'locked') return !b.isUnlocked;
    return b.category === activeFilter;
  });

  // Manual unlock trigger for testing / immediate reward claim
  const handleSimulateClaimGoal = () => {
    recordStudySession();
    // Also unlock first-step & daily-goal if locked
    const nextState = { ...unlockedStateOverride, 'badge-daily-goal': true, 'badge-first-step': true };
    setUnlockedStateOverride(nextState);
    localStorage.setItem('unlocked_badges_override', JSON.stringify(nextState));
    showToast('🏆 تم إنجاز هدف اليوم وتحديث الشارات بنجاح! (+100 XP)');
  };

  // Helper to render icon by name
  const renderBadgeIcon = (iconName: string, className: string = 'w-6 h-6') => {
    switch (iconName) {
      case 'Flame': return <Flame className={className} />;
      case 'Trophy': return <Trophy className={className} />;
      case 'CheckCircle2': return <CheckCircle2 className={className} />;
      case 'Layers': return <Layers className={className} />;
      case 'Target': return <Target className={className} />;
      case 'Zap': return <Zap className={className} />;
      case 'ShieldCheck': return <ShieldCheck className={className} />;
      case 'Award': return <Award className={className} />;
      case 'Star': return <Star className={className} />;
      case 'Sparkles': return <Sparkles className={className} />;
      case 'BookmarkCheck': return <BookmarkCheck className={className} />;
      default: return <Play className={className} />;
    }
  };

  // Rarity visual helpers
  const getRarityBadgeStyle = (rarity: BadgeRarity, isUnlocked: boolean) => {
    if (!isUnlocked) {
      return {
        cardBorder: 'border-slate-200 dark:border-slate-800 opacity-80',
        iconBg: 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500',
        pill: 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
        rarityText: rarity === 'legendary' ? 'أسطورية' : rarity === 'epic' ? 'ملحمية' : rarity === 'rare' ? 'نادرة' : 'شائعة'
      };
    }

    switch (rarity) {
      case 'legendary':
        return {
          cardBorder: 'border-amber-400/80 dark:border-amber-500/80 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-yellow-500/10 shadow-lg shadow-amber-500/10',
          iconBg: 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-md shadow-amber-500/30 ring-2 ring-amber-300/50',
          pill: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40 font-black',
          rarityText: '👑 أسطورية'
        };
      case 'epic':
        return {
          cardBorder: 'border-purple-400/70 dark:border-purple-500/70 bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-slate-900/10 shadow-md',
          iconBg: 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/30 ring-2 ring-purple-300/40',
          pill: 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/40 font-bold',
          rarityText: '⚡ ملحمية'
        };
      case 'rare':
        return {
          cardBorder: 'border-sky-400/70 dark:border-sky-500/70 bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-slate-900/10 shadow-sm',
          iconBg: 'bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-md shadow-sky-500/20',
          pill: 'bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/40 font-bold',
          rarityText: '💎 نادرة'
        };
      case 'common':
      default:
        return {
          cardBorder: 'border-emerald-400/70 dark:border-emerald-500/70 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-slate-900/10 shadow-xs',
          iconBg: 'bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-sm shadow-emerald-500/20',
          pill: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40 font-bold',
          rarityText: '🌟 شائعة'
        };
    }
  };

  return (
    <div className="space-y-6">
      
      {/* SECTION HEADER & GAMIFICATION SCOREBOARD */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white border border-indigo-500/30 shadow-xl space-y-5 relative overflow-hidden">
        
        {/* Decorative background glow */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top bar: Level, Badge Count, Total XP */}
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          
          {/* Level Info */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 text-slate-950 font-black text-2xl flex items-center justify-center shadow-lg shadow-amber-500/20 border-2 border-amber-200">
                {currentLevel}
              </div>
              <div className="absolute -bottom-2 -right-1 px-2 py-0.5 rounded-full bg-slate-900 border border-amber-400 text-amber-300 text-[10px] font-black shadow-xs">
                LVL
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg sm:text-xl text-white flex items-center gap-2">
                  <span>خزانة أوسمة وإنجازات الدراسة</span>
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
                </h3>
              </div>
              <p className="text-xs text-slate-300 mt-0.5 font-medium">
                المستوى {currentLevel}: خبير بطاقات التقييم والاستثمار العقاري
              </p>
            </div>
          </div>

          {/* Action CTA: Claim Today's Goal or Practice */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={handleSimulateClaimGoal}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer border border-amber-200 active:scale-95"
              title="انقر لتسجيل دراسة اليوم وإنجاز الهدف السريع"
            >
              <Target className="w-4 h-4" />
              <span>إنجاز هدف اليوم (+100 XP)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('deck_builder')}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>التمرن الآن</span>
            </button>
          </div>

        </div>

        {/* Level XP Progress Bar & Metrics Grid */}
        <div className="relative pt-2 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          
          {/* Level Progress */}
          <div className="sm:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
                التقدم للمستوى التالي ({currentLevel + 1}):
              </span>
              <span className="text-amber-400 font-extrabold">
                {xpInCurrentLevel} / {xpForNextLevel} XP ({levelProgressPct}%)
              </span>
            </div>

            <div className="w-full h-3 rounded-full bg-slate-800/90 overflow-hidden p-0.5 border border-slate-700">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 transition-all duration-700 shadow-sm"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
          </div>

          {/* Quick Metrics Badges Count */}
          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
            <div className="px-3 py-2 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-center flex-1 sm:flex-initial">
              <span className="text-slate-400 text-[10px] block font-bold">الأوسمة المكتسبة</span>
              <span className="text-amber-400 font-extrabold text-sm">{unlockedBadges.length} / {badgeDefinitions.length}</span>
            </div>

            <div className="px-3 py-2 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-center flex-1 sm:flex-initial">
              <span className="text-slate-400 text-[10px] block font-bold">إجمالي النقاط</span>
              <span className="text-emerald-400 font-extrabold text-sm">{totalXP} XP</span>
            </div>
          </div>

        </div>

      </div>

      {/* FILTER TABS FOR BADGE COLLECTION */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        
        <button
          type="button"
          onClick={() => setActiveFilter('all')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'all'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          كل الأوسمة ({badgeDefinitions.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('unlocked')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'unlocked'
              ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          🏆 المكتسبة ({unlockedBadges.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('locked')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'locked'
              ? 'bg-slate-800 text-slate-100 border-slate-700 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          🔒 قيد التقدم ({badgeDefinitions.length - unlockedBadges.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('decks')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'decks'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          📚 إكمال المجموعات
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('streak')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'streak'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          🔥 الاستمرار والأهداف
        </button>

        <button
          type="button"
          onClick={() => setActiveFilter('accuracy')}
          className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold whitespace-nowrap transition-all cursor-pointer border ${
            activeFilter === 'accuracy'
              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
          }`}
        >
          ⚡ الدقة والسرعة
        </button>

      </div>

      {/* VISUAL COLLECTION BADGE GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBadges.map((badge) => {
          const rarityStyles = getRarityBadgeStyle(badge.rarity, badge.isUnlocked);
          const pct = Math.min(Math.round((badge.currentProgress / badge.maxProgress) * 100), 100);

          return (
            <div
              key={badge.id}
              onClick={() => setSelectedBadge(badge)}
              className={`relative rounded-3xl p-5 border transition-all cursor-pointer space-y-3.5 flex flex-col justify-between group hover:scale-[1.02] ${rarityStyles.cardBorder} bg-white dark:bg-slate-900`}
            >
              
              {/* Badge Top Header */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  
                  {/* Badge Emblem Icon */}
                  <div className={`p-3.5 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6 ${rarityStyles.iconBg}`}>
                    {badge.isUnlocked ? (
                      renderBadgeIcon(badge.iconName, 'w-7 h-7')
                    ) : (
                      <Lock className="w-6 h-6 text-slate-400 dark:text-slate-500" />
                    )}
                  </div>

                  {/* Rarity & Status Pills */}
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] ${rarityStyles.pill}`}>
                      {rarityStyles.rarityText}
                    </span>

                    {badge.isUnlocked ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>مكتسبة</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px] font-bold border border-slate-200 dark:border-slate-700">
                        🔒 مقفلة
                      </span>
                    )}
                  </div>

                </div>

                {/* Badge Title & Description */}
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{badge.title}</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {badge.description}
                </p>
              </div>

              {/* Progress Bar or Unlocked Footnote */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                
                {!badge.isUnlocked ? (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                      <span>التقدم الحالي:</span>
                      <span className="text-amber-500 font-black">
                        {badge.currentProgress} / {badge.maxProgress} {badge.unitLabel}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      إبرام الإنجاز بنجاح
                    </span>
                    <span className="text-amber-500 font-black">
                      +{badge.xpReward} XP
                    </span>
                  </div>
                )}

              </div>

            </div>
          );
        })}
      </div>

      {/* BADGE SHOWCASE MODAL */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in dir-rtl">
          
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto p-6 space-y-6 text-center">
            
            {/* Close Modal button */}
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 left-4 p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Emblem Center Graphic */}
            <div className="pt-2 flex justify-center">
              <div className="relative">
                <div className={`w-24 h-24 rounded-3xl flex items-center justify-center shadow-xl mx-auto border-4 ${
                  selectedBadge.isUnlocked
                    ? 'bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 text-slate-950 border-amber-200 shadow-amber-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-700'
                }`}>
                  {renderBadgeIcon(selectedBadge.iconName, 'w-12 h-12')}
                </div>

                {selectedBadge.isUnlocked && (
                  <div className="absolute -bottom-2 right-2 p-1.5 rounded-full bg-emerald-500 text-white shadow-md border-2 border-white dark:border-slate-900">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>

            {/* Badge Title & Rarity Pill */}
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2">
                <span className={`px-3 py-0.5 rounded-full text-xs font-black ${
                  getRarityBadgeStyle(selectedBadge.rarity, selectedBadge.isUnlocked).pill
                }`}>
                  {getRarityBadgeStyle(selectedBadge.rarity, selectedBadge.isUnlocked).rarityText}
                </span>

                <span className="px-3 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold">
                  {selectedBadge.categoryLabel}
                </span>
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white pt-2">
                {selectedBadge.title}
              </h3>

              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
                {selectedBadge.description}
              </p>
            </div>

            {/* Requirements & Progress Card */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-right space-y-3">
              <div className="text-xs font-extrabold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-amber-500" />
                <span>شرط الحصول على الوسام:</span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                {selectedBadge.criteriaRequirement}
              </p>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between text-xs">
                <span className="font-bold text-slate-500">مكافأة الخبرة:</span>
                <span className="font-black text-amber-500 text-sm">+{selectedBadge.xpReward} XP</span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 pt-2">
              {selectedBadge.isUnlocked ? (
                <button
                  type="button"
                  onClick={() => {
                    showToast(`✨ تم مشاركة إنجاز وسام "${selectedBadge.title}" مع مجتمع منصة الذكاء العقاري!`);
                    setSelectedBadge(null);
                  }}
                  className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>مشاركة هذا الإنجاز</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBadge(null);
                    setActiveTab('deck_builder');
                  }}
                  className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>الذهاب للتمرن وتحقيق الوسام</span>
                </button>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
