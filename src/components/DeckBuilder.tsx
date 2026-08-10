import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Flashcard, FlashcardDeck } from '../types';
import { QuizMode } from './QuizMode';
import { LeaderboardView } from './LeaderboardView';
import { DailyStudyChart } from './DailyStudyChart';
import { QuizHistory } from './QuizHistory';
import { DeckMasteryDashboard } from './DeckMasteryDashboard';
import { DeckShareModal } from './DeckShareModal';
import { DeckImportModal } from './DeckImportModal';
import { CsvImportModal } from './CsvImportModal';
import { VoiceInputButton } from './VoiceInputButton';
import { calculateSRS, isCardDueForReview, getNextReviewLabel, SRSRating } from '../utils/srsAlgorithm';
import { 
  Layers, Plus, Trash2, Edit3, RotateCw, CheckCircle2, XCircle, 
  Sparkles, BookOpen, Brain, Zap, ChevronRight, ChevronLeft, 
  HelpCircle, Lightbulb, RefreshCw, Trophy, FolderPlus, Tag, ArrowRight, Save, Award, Search, X, Flame, Calendar, Check, History, Share2, Import, Upload, BarChart3, FileSpreadsheet, Clock
} from 'lucide-react';

export const DeckBuilder: React.FC = () => {
  const { 
    decks, 
    addDeck, 
    updateDeck, 
    deleteDeck, 
    language, 
    showToast,
    studyStreak,
    lastStudyDate,
    studyHistoryDates,
    recordStudySession
  } = useApp();

  // Navigation mode: 'list' (view all decks), 'builder' (create or edit a deck), 'study' (interactive flip study), 'quiz' (testing mode), 'leaderboard' (high scores), 'history' (past session logs), 'mastery' (card mastery dashboard)
  const [mode, setMode] = useState<'list' | 'builder' | 'study' | 'quiz' | 'leaderboard' | 'history' | 'mastery'>('list');

  // Search filter query for decks list
  const [deckSearchQuery, setDeckSearchQuery] = useState('');

  // Share & Import Modal states
  const [shareModalDeck, setShareModalDeck] = useState<FlashcardDeck | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [initialImportCode, setInitialImportCode] = useState('');

  // Detect URL parameter for share code / direct import link
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const importParam = searchParams.get('import_deck') || searchParams.get('deck_code');
      if (importParam) {
        setInitialImportCode(decodeURIComponent(importParam));
        setIsImportModalOpen(true);
      }
    } catch (e) {
      console.error('Error parsing import URL param:', e);
    }
  }, []);

  // Currently editing deck ID (null if creating a new one)
  const [editingDeckId, setEditingDeckId] = useState<string | null>(null);

  // Builder Form State
  const [deckTitle, setDeckTitle] = useState('');
  const [deckCategory, setDeckCategory] = useState('عقارات وتقييم');
  const [deckDescription, setDeckDescription] = useState('');
  const [cards, setCards] = useState<Flashcard[]>([]);

  // Single Flashcard Entry State
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const [cardHint, setCardHint] = useState('');
  const [editingCardId, setEditingCardId] = useState<string | null>(null);

  // Active Study Session State
  const [studyDeck, setStudyDeck] = useState<FlashcardDeck | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [masteredCardIds, setMasteredCardIds] = useState<string[]>([]);
  const [reviewCardIds, setReviewCardIds] = useState<string[]>([]);

  // Open Builder for a New Deck
  const handleStartNewDeck = () => {
    setEditingDeckId(null);
    setDeckTitle('');
    setDeckCategory('عقارات وتقييم');
    setDeckDescription('');
    setCards([]);
    setCardFront('');
    setCardBack('');
    setCardHint('');
    setEditingCardId(null);
    setMode('builder');
  };

  // Open Builder to Edit Existing Deck
  const handleEditDeck = (deck: FlashcardDeck) => {
    setEditingDeckId(deck.id);
    setDeckTitle(deck.title);
    setDeckCategory(deck.category || 'عام');
    setDeckDescription(deck.description || '');
    setCards(deck.cards);
    setCardFront('');
    setCardBack('');
    setCardHint('');
    setEditingCardId(null);
    setMode('builder');
  };

  // Add or Update single card in builder buffer
  const handleAddOrUpdateCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardFront.trim() || !cardBack.trim()) {
      showToast('⚠️ يرجى إدخال السؤال (الوجه الأمامي) والإجابة (الوجه الخلفي)');
      return;
    }

    if (editingCardId) {
      setCards((prev) =>
        prev.map((c) =>
          c.id === editingCardId
            ? { ...c, front: cardFront.trim(), back: cardBack.trim(), hint: cardHint.trim() }
            : c
        )
      );
      showToast('✏️ تم تعديل البطاقة بنجاح');
      setEditingCardId(null);
    } else {
      const newCard: Flashcard = {
        id: `card-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        front: cardFront.trim(),
        back: cardBack.trim(),
        hint: cardHint.trim() || undefined,
      };
      setCards((prev) => [...prev, newCard]);
      showToast('✨ تم إضافة البطاقة للمجموعة');
    }

    setCardFront('');
    setCardBack('');
    setCardHint('');
  };

  // Edit card inside builder preview list
  const handleEditCardFromList = (card: Flashcard) => {
    setEditingCardId(card.id);
    setCardFront(card.front);
    setCardBack(card.back);
    setCardHint(card.hint || '');
  };

  // Delete card inside builder preview list
  const handleDeleteCardFromList = (cardId: string) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId));
    if (editingCardId === cardId) {
      setEditingCardId(null);
      setCardFront('');
      setCardBack('');
      setCardHint('');
    }
  };

  // Auto-fill preset sample cards into builder
  const handleLoadPresetCards = () => {
    const presets: Flashcard[] = [
      {
        id: `preset-1-${Date.now()}`,
        front: 'ما هو متوسط نسبة التمويل العقاري المسموح به للفيلا السكنية؟',
        back: 'تصل نسبة التمويل إلى 90% للمسكن الأول من قيمة العقار المقدرة مع سداد 10% دفعة مقدمة.',
        hint: 'حسب ضوابط البنك المركزي السعودي للمسكن الأول'
      },
      {
        id: `preset-2-${Date.now()}`,
        front: 'ما هي معايير الجودة الأساسية لتقييم الشقق الفاخرة؟',
        back: 'جودة التشطيب الداخلي، توفر مصعدين، موقف خاص بالبدروم، موقع القرب من المحاور الرئيسية، وأنظمة الدخول الذكي.',
        hint: 'الموقع والخدمات الذكية ترفع التقييم'
      },
      {
        id: `preset-3-${Date.now()}`,
        front: 'ما المقصود بالقيمة الإيجارية السنوية المستهدفة؟',
        back: 'إجمالي مبلغ الإيجار المتوقع تحصيله سنوياً من استثمار العقار بدون خصم المصاريف التشغيلية.',
        hint: 'يحسب الدخل الإجمالي قبل خسم المصاريف'
      }
    ];

    setCards((prev) => [...prev, ...presets]);
    if (!deckTitle) setDeckTitle('نموذج مصطلحات التمويل والتقييم العقاري');
    if (!deckDescription) setDeckDescription('بطاقات توضيحية لأساسيات المعاملات والتمويل العقاري');
    showToast('💡 تم تحميل 3 بطاقات أمثلة بنجاح إلى القائمة');
  };

  // Save full Deck to App State
  const handleSaveDeck = () => {
    if (!deckTitle.trim()) {
      showToast('⚠️ يرجى إدخال عنوان مجموعة البطاقات');
      return;
    }
    if (cards.length === 0) {
      showToast('⚠️ يجب إضافة بطاقة واحدة على الأقل للمجموعة قبل الحفظ');
      return;
    }

    const now = new Date().toISOString().split('T')[0];

    if (editingDeckId) {
      const updated: FlashcardDeck = {
        id: editingDeckId,
        title: deckTitle.trim(),
        category: deckCategory.trim() || 'عام',
        description: deckDescription.trim(),
        cards,
        createdAt: now,
        updatedAt: now,
      };
      updateDeck(updated);
    } else {
      const newDeck: FlashcardDeck = {
        id: `deck-${Date.now()}`,
        title: deckTitle.trim(),
        category: deckCategory.trim() || 'عام',
        description: deckDescription.trim(),
        cards,
        createdAt: now,
        updatedAt: now,
      };
      addDeck(newDeck);
    }

    setMode('list');
  };

  // Total cards due for SRS review across all decks
  const totalDueCardsCount = React.useMemo(() => {
    return decks.reduce((sum, deck) => {
      const dueInDeck = deck.cards ? deck.cards.filter(isCardDueForReview).length : 0;
      return sum + dueInDeck;
    }, 0);
  }, [decks]);

  // Start Interactive Study Mode for a Deck
  const handleStartStudy = (deck: FlashcardDeck) => {
    if (!deck.cards || deck.cards.length === 0) {
      showToast('⚠️ هذه المجموعة لا تحتوي على بطاقات تعليمية بعد');
      return;
    }
    setStudyDeck(deck);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setMasteredCardIds([]);
    setReviewCardIds([]);
    setMode('study');
  };

  // Start SRS Spaced Repetition Review for Due Cards
  const handleStartSRSReview = (targetDeck?: FlashcardDeck) => {
    if (targetDeck) {
      const dueCards = targetDeck.cards.filter(isCardDueForReview);
      if (dueCards.length === 0) {
        showToast('🎉 لا توجد بطاقات مستحقة للمراجعة في هذه المجموعة اليوم! ممتاز جداً.');
        return;
      }
      setStudyDeck({
        ...targetDeck,
        title: `${targetDeck.title} (مراجعة المستحق SRS)`,
        cards: dueCards
      });
    } else {
      // Global SRS review across all decks
      const allDueCards: Flashcard[] = [];
      decks.forEach((d) => {
        if (d.cards) {
          const due = d.cards.filter(isCardDueForReview);
          allDueCards.push(...due);
        }
      });

      if (allDueCards.length === 0) {
        showToast('🎉 جميع البطاقات في جميع المجموعات مراجعة ومحدثة اليوم! عمل ممتاز.');
        return;
      }

      setStudyDeck({
        id: 'srs-global-deck',
        title: 'جلسة المراجعة المتباعدة الشاملة (SRS Spaced Repetition)',
        description: 'بطاقات مستحقة للمراجعة اليوم بناءً على خوارزمية التكرار المتباعد SM-2',
        category: 'مراجعة متباعدة',
        cards: allDueCards,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }

    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    setMasteredCardIds([]);
    setReviewCardIds([]);
    setMode('study');
    showToast('⏱️ بدأت جلسة المراجعة المتباعدة للبطاقات المستحقة اليوم');
  };

  // Start Quiz Mode for a Deck
  const handleStartQuiz = (deck: FlashcardDeck) => {
    if (!deck.cards || deck.cards.length === 0) {
      showToast('⚠️ هذه المجموعة لا تحتوي على بطاقات كافية لبدء الاختبار');
      return;
    }
    setStudyDeck(deck);
    setMode('quiz');
  };

  // Study Navigation
  const handleNextCard = () => {
    if (!studyDeck) return;
    setIsFlipped(false);
    setShowHint(false);
    if (currentCardIndex < studyDeck.cards.length - 1) {
      setCurrentCardIndex((prev) => prev + 1);
    }
  };

  const handlePrevCard = () => {
    if (!studyDeck) return;
    setIsFlipped(false);
    setShowHint(false);
    if (currentCardIndex > 0) {
      setCurrentCardIndex((prev) => prev - 1);
    }
  };

  const handleShuffleCards = () => {
    if (!studyDeck) return;
    const shuffledCards = [...studyDeck.cards].sort(() => Math.random() - 0.5);
    setStudyDeck({ ...studyDeck, cards: shuffledCards });
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setShowHint(false);
    showToast('🔀 تم خلط ترتيب البطاقات عشوائياً');
  };

  // SRS Rating Evaluation Handler (Hard, Medium, Easy)
  const handleRateSRSCard = (cardId: string, rating: SRSRating) => {
    if (!studyDeck) return;
    const currentCard = studyDeck.cards[currentCardIndex];
    if (!currentCard) return;

    // Calculate SRS parameters
    const srsResult = calculateSRS(currentCard, rating);
    const updatedCard: Flashcard = {
      ...currentCard,
      ...srsResult
    };

    // Update in studyDeck local state
    const updatedStudyCards = studyDeck.cards.map((c) => (c.id === cardId ? updatedCard : c));
    setStudyDeck({
      ...studyDeck,
      cards: updatedStudyCards
    });

    // Update in target deck in AppContext
    for (const deck of decks) {
      if (deck.cards && deck.cards.some((c) => c.id === cardId)) {
        const updatedDeckCards = deck.cards.map((c) => (c.id === cardId ? updatedCard : c));
        updateDeck({
          ...deck,
          cards: updatedDeckCards,
          updatedAt: new Date().toISOString().split('T')[0]
        });
        break;
      }
    }

    // Update session counters
    if (rating === 'easy') {
      setMasteredCardIds((prev) => [...prev.filter((id) => id !== cardId), cardId]);
      setReviewCardIds((prev) => prev.filter((id) => id !== cardId));
      showToast(`🟢 أتقنت! المراجعة القادمة: ${getNextReviewLabel(srsResult.interval, language === 'ar')}`);
    } else if (rating === 'medium') {
      showToast(`🟡 تقييم جيد! المراجعة القادمة: ${getNextReviewLabel(srsResult.interval, language === 'ar')}`);
    } else {
      setReviewCardIds((prev) => [...prev.filter((id) => id !== cardId), cardId]);
      setMasteredCardIds((prev) => prev.filter((id) => id !== cardId));
      showToast(`🔴 تم إعادة جدولة المراجعة لليوم الغد (+1d)`);
    }

    recordStudySession();
    handleNextCard();
  };

  const handleMarkMastered = (cardId: string) => {
    handleRateSRSCard(cardId, 'easy');
  };

  const handleMarkNeedsReview = (cardId: string) => {
    handleRateSRSCard(cardId, 'hard');
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in">
      
      {/* Component Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/80 rounded-3xl p-6 border border-amber-500/30 shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <Layers className="w-7 h-7 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-amber-300">
                  {language === 'ar' ? 'منشئ البطاقات التعليمية' : 'Deck Builder'}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-black border border-amber-400/30">
                  Flashcard Engine
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                {language === 'ar' 
                  ? 'أنشئ وادرس مجموعات البطاقات التعليمية التفاعلية للتقييم العقاري والمصطلحات بسهولة.'
                  : 'Create, title, and study personal flashcard decks for real estate & study terms.'}
              </p>
            </div>
          </div>

          {/* Header Action Tabs */}
          <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setMode('list')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'list'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>{language === 'ar' ? 'المجموعات' : 'Decks'}</span>
              <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-slate-900 text-amber-300 border border-amber-400/30 font-bold">
                {decks.length}
              </span>
            </button>

            <button
              onClick={handleStartNewDeck}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'builder'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FolderPlus className="w-4 h-4" />
              <span>{language === 'ar' ? 'إنشاء مجموعة' : 'New Deck'}</span>
            </button>

            <button
              onClick={() => setMode('mastery')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'mastery'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-emerald-400 stroke-[2.5]" />
              <span>{language === 'ar' ? 'لوحة الإتقان 📊' : 'Mastery Dashboard'}</span>
            </button>

            <button
              onClick={() => setMode('quiz')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'quiz'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Award className="w-4 h-4 text-amber-400" />
              <span>{language === 'ar' ? 'وضع الاختبار' : 'Quiz Mode'}</span>
            </button>

            <button
              onClick={() => setMode('leaderboard')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'leaderboard'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span>{language === 'ar' ? 'لوحة الصدارة' : 'Leaderboard'}</span>
            </button>

            <button
              onClick={() => setMode('history')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                mode === 'history'
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <History className="w-4 h-4 text-amber-400" />
              <span>{language === 'ar' ? 'سجل الاختبارات' : 'Quiz History'}</span>
            </button>

            {studyDeck && (
              <button
                onClick={() => setMode('study')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 ${
                  mode === 'study'
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-md shadow-amber-500/20'
                    : 'text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30'
                }`}
              >
                <Brain className="w-4 h-4" />
                <span>{language === 'ar' ? 'وضع الدراسة' : 'Study'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* STUDY STREAK COUNTER DASHBOARD CARD */}
      <div className="bg-gradient-to-br from-amber-950/80 via-slate-900 to-slate-950 rounded-3xl p-5 border border-amber-500/40 shadow-xl text-white relative overflow-hidden">
        <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 p-0.5 shadow-lg shadow-orange-500/30 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Flame className="w-8 h-8 text-amber-400 animate-pulse" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl sm:text-3xl font-black text-amber-300">
                  {studyStreak} {language === 'ar' ? 'أيام متتالية' : 'Consecutive Days'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 text-[10px] font-black border border-orange-500/40 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-amber-400" />
                  <span>تتابع الدراسة</span>
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                {language === 'ar'
                  ? 'رائع! استمر في التمرن اليومي لبناء عادة دراسية مستدامة وتطوير مهارات التقييم العقاري.'
                  : 'Great job! Practice daily to maintain your study habit and master valuation skills.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {/* Last 7 Days Visual Tracker Pills */}
            <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-slate-950/80 p-2 rounded-2xl border border-slate-800">
              {(() => {
                const dayLabels = language === 'ar' 
                  ? ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'] 
                  : ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
                
                return dayLabels.map((day, idx) => {
                  const isDone = idx < Math.min(studyStreak, 7);
                  return (
                    <div 
                      key={day} 
                      className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-black transition-all ${
                        isDone 
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-xs' 
                          : 'bg-slate-900/60 text-slate-600 border border-slate-800'
                      }`}
                      title={isDone ? `تمت الممارسة في يوم ${day}` : `يوم ${day}`}
                    >
                      <span>{day}</span>
                      {isDone ? (
                        <Check className="w-3 h-3 text-amber-400 stroke-[3]" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      )}
                    </div>
                  );
                });
              })()}
            </div>

            <button
              onClick={recordStudySession}
              className="py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <Flame className="w-4 h-4 text-slate-950 fill-amber-950 stroke-[2.5]" />
              <span>{language === 'ar' ? 'سجّل دراسة اليوم 🔥' : 'Log Today Practice 🔥'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* DAILY STUDY ACTIVITY RECHARTS CHART */}
      {mode === 'list' && (
        <DailyStudyChart />
      )}

      {/* SRS SPACED REPETITION SCHEDULE BANNER */}
      {mode === 'list' && (
        <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-emerald-950 rounded-3xl p-5 border border-emerald-500/40 shadow-xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0">
              <Clock className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-emerald-300">
                  {language === 'ar' ? 'جدول المراجعة المتباعدة (SRS Spaced Repetition)' : 'Spaced Repetition Review Schedule (SRS)'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30">
                  SM-2 Algorithm
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-1">
                {language === 'ar' ? (
                  <>
                    لديك <span className="font-black text-amber-400 text-sm px-1.5 py-0.5 rounded bg-amber-500/20">{totalDueCardsCount}</span> بطاقات مستحقة للمراجعة اليوم للحفاظ على أعلى مستوى تذكر وتثبيت المعلومات.
                  </>
                ) : (
                  <>
                    You have <span className="font-black text-amber-400">{totalDueCardsCount}</span> flashcards due for review today based on SM-2 repetition curves.
                  </>
                )}
              </p>
            </div>
          </div>

          <button
            onClick={() => handleStartSRSReview()}
            disabled={totalDueCardsCount === 0}
            className={`py-2.5 px-4 rounded-2xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              totalDueCardsCount > 0
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 hover:scale-[1.02]'
                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
            }`}
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>{language === 'ar' ? `مراجعة المستحق اليوم (${totalDueCardsCount})` : `Review Due Cards (${totalDueCardsCount})`}</span>
          </button>
        </div>
      )}

      {/* MODE 1: MY DECKS LIST VIEW */}
      {mode === 'list' && (() => {
        const filteredDecks = decks.filter((d) => {
          if (!deckSearchQuery.trim()) return true;
          const q = deckSearchQuery.toLowerCase();
          return (
            d.title.toLowerCase().includes(q) ||
            d.category.toLowerCase().includes(q) ||
            d.description.toLowerCase().includes(q) ||
            d.cards.some((c) => c.front.toLowerCase().includes(q) || c.back.toLowerCase().includes(q))
          );
        });

        return (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-500" />
                <span>{language === 'ar' ? 'مجموعاتي الحافظة للبطاقات' : 'Personal Flashcard Decks'}</span>
              </h2>

              <div className="flex items-center gap-2">
                {/* Deck Search Input */}
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-amber-400 pointer-events-none" />
                  <input
                    type="text"
                    value={deckSearchQuery}
                    onChange={(e) => setDeckSearchQuery(e.target.value)}
                    placeholder="تصفية المجموعات بالكلمات المفتاحية..."
                    className="w-full pr-8 pl-8 py-2 rounded-xl bg-slate-900/90 text-amber-300 text-xs font-bold border border-slate-700 focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
                  />
                  {deckSearchQuery && (
                    <button
                      onClick={() => setDeckSearchQuery('')}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => setIsCsvModalOpen(true)}
                  className="py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-black border border-emerald-500/30 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                  title="رفع واستيراد بطاقات جماعياً من ملف CSV أو Excel"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-500 stroke-[2.5]" />
                  <span>{language === 'ar' ? 'استيراد CSV' : 'Import CSV'}</span>
                </button>

                <button
                  onClick={() => setIsImportModalOpen(true)}
                  className="py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-black border border-amber-500/30 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                  title="استيراد مجموعة بطاقات تعليمية عبر كود أو رابط"
                >
                  <Import className="w-4 h-4 text-amber-400 stroke-[2.5]" />
                  <span>{language === 'ar' ? 'استيراد كود' : 'Import Code'}</span>
                </button>

                <button
                  onClick={handleStartNewDeck}
                  className="py-2 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black shadow-md shadow-amber-500/20 hover:scale-[1.02] transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>{language === 'ar' ? 'إنشاء مجموعة جديدة' : 'Create New Deck'}</span>
                </button>
              </div>
            </div>

            {decks.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/30">
                  <Layers className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    لا توجد مجموعات بطاقات حتى الآن
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                    ابدأ بإنشاء أول مجموعة بطاقات تعليمية مخصصة لك، وأضف الأسئلة والإجابات لمراجعتها واختبار معرفتك.
                  </p>
                </div>
                <button
                  onClick={handleStartNewDeck}
                  className="py-2.5 px-5 rounded-2xl bg-amber-500 text-slate-950 font-black text-xs hover:bg-amber-400 transition-all cursor-pointer shadow-lg shadow-amber-500/20 inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>أنشئ أول مجموعة بطاقات الآن</span>
                </button>
              </div>
            ) : filteredDecks.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <Search className="w-8 h-8 mx-auto text-amber-500" />
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                  لا توجد مجموعات مطابقة لبحثك "{deckSearchQuery}"
                </h4>
                <p className="text-xs text-slate-400">
                  جرب مسح البحث أو كتابة كلمة مفتاحية مثل: تقييم، عائد، استثمار.
                </p>
                <button
                  onClick={() => setDeckSearchQuery('')}
                  className="mt-2 px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-400 text-xs font-bold hover:bg-amber-500/30 transition-all cursor-pointer"
                >
                  مسح فلتر البحث
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDecks.map((deck) => (
                <div
                  key={deck.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/90 dark:border-slate-800 hover:border-amber-400/80 dark:hover:border-amber-500/50 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-black border border-amber-500/20 flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        <span>{deck.category || 'عام'}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        {(() => {
                          const dueInDeck = deck.cards ? deck.cards.filter(isCardDueForReview).length : 0;
                          if (dueInDeck > 0) {
                            return (
                              <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/20 px-2 py-0.5 rounded-lg border border-emerald-500/30 flex items-center gap-1">
                                <Clock className="w-3 h-3 text-emerald-500" />
                                <span>{dueInDeck} مستحق</span>
                              </span>
                            );
                          }
                          return null;
                        })()}
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
                          {deck.cards.length} {language === 'ar' ? 'بطاقة' : 'cards'}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-black text-slate-900 dark:text-white text-base group-hover:text-amber-500 transition-colors line-clamp-1">
                        {deck.title}
                      </h3>
                      {deck.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {deck.description}
                        </p>
                      )}
                    </div>

                    {/* Preview Cards Sample */}
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-3 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
                      <p className="text-[10px] font-black text-slate-400 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-500" />
                        <span>معاينة البطاقات:</span>
                      </p>
                      {deck.cards.slice(0, 2).map((c, i) => (
                        <div key={c.id || i} className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                          <span className="truncate">{c.front}</span>
                        </div>
                      ))}
                      {deck.cards.length > 2 && (
                        <p className="text-[10px] text-amber-500 font-bold pt-1">
                          + {deck.cards.length - 2} بطاقات إضافية
                        </p>
                      )}
                    </div>

                    {/* Mini Deck Mastery Progress Bar */}
                    {(() => {
                      const deckCards = deck.cards;
                      const masteredCount = deckCards.filter((c) => {
                        const attempted = c.timesAttempted || 0;
                        const correct = c.timesCorrect || 0;
                        return attempted > 0 && (correct / attempted) >= 0.8;
                      }).length;
                      const masteryPct = deckCards.length > 0 ? Math.round((masteredCount / deckCards.length) * 100) : 0;

                      return (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                              <span>نسبة إتقان الأسئلة:</span>
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-black">{masteryPct}% ({masteredCount}/{deckCards.length})</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
                            <div 
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                              style={{ width: `${masteryPct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Deck Card Bottom Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => handleStartStudy(deck)}
                      className="flex-1 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Brain className="w-4 h-4 stroke-[2.5]" />
                      <span>{language === 'ar' ? 'دراسة' : 'Study'}</span>
                    </button>

                    {deck.cards && deck.cards.filter(isCardDueForReview).length > 0 && (
                      <button
                        onClick={() => handleStartSRSReview(deck)}
                        className="py-2.5 px-3 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-black text-xs transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0"
                        title="مراجعة البطاقات المستحقة لهذه المجموعة"
                      >
                        <Clock className="w-4 h-4 text-emerald-500" />
                        <span>{language === 'ar' ? 'مراجعة SRS' : 'SRS Review'}</span>
                      </button>
                    )}

                    <button
                      onClick={() => handleStartQuiz(deck)}
                      className="py-2.5 px-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-black text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                      title="بدء اختبار لهذه المجموعة"
                    >
                      <Award className="w-4 h-4" />
                      <span>{language === 'ar' ? 'اختبار' : 'Quiz'}</span>
                    </button>

                    <button
                      onClick={() => setShareModalDeck(deck)}
                      className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-amber-500 hover:bg-amber-500/10 dark:hover:bg-amber-500/20 transition-all cursor-pointer border border-amber-500/20"
                      title="توليد كود ورابط مشاركة لهذه المجموعة"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => handleEditDeck(deck)}
                      className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                      title="تعديل المجموعة"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (confirm(`هل أنت تأكد من حذف مجموعة "${deck.title}"؟`)) {
                          deleteDeck(deck.id);
                        }
                      }}
                      className="p-2.5 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all cursor-pointer"
                      title="حذف المجموعة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        );
      })()}

      {/* MODE 2: BUILDER / EDITOR VIEW */}
      {mode === 'builder' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-amber-500" />
              <span>
                {editingDeckId 
                  ? (language === 'ar' ? 'تعديل مجموعة البطاقات' : 'Edit Deck') 
                  : (language === 'ar' ? 'إنشاء مجموعة بطاقات جديدة' : 'Create New Deck')}
              </span>
            </h2>

            <button
              onClick={() => setMode('list')}
              className="py-1.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center gap-1"
            >
              <ArrowRight className="w-4 h-4" />
              <span>{language === 'ar' ? 'إلغاء والعودة للمجموعات' : 'Cancel'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Deck Info & Single Flashcard Form */}
            <div className="lg:col-span-7 space-y-5">
              
              {/* Deck Info Fields */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  <span>١. معلومات مجموعة البطاقات</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                        عنوان المجموعة *
                      </label>
                      <VoiceInputButton
                        label="إملاء العنوان"
                        title="إملاء عنوان المجموعة بصوتك"
                        onTranscript={(text) => {
                          setDeckTitle((prev) => (prev ? `${prev} ${text}` : text));
                          showToast(`🎤 تم إملاء العنوان: "${text}"`);
                        }}
                      />
                    </div>
                    <input
                      type="text"
                      value={deckTitle}
                      onChange={(e) => setDeckTitle(e.target.value)}
                      placeholder="مثال: مصطلحات التقييم والاستثمار العقاري"
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                      الفئة / التصنيف
                    </label>
                    <select
                      value={deckCategory}
                      onChange={(e) => setDeckCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="عقارات وتقييم">عقارات وتقييم</option>
                      <option value="الأنظمة والتراخيص">الأنظمة والتراخيص</option>
                      <option value="الاستثمار والمالية">الاستثمار والمالية</option>
                      <option value="مصطلحات لغوية">مصطلحات لغوية</option>
                      <option value="عام">عام</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                      وصف مختصر للمجموعة (اختياري)
                    </label>
                    <VoiceInputButton
                      label="إملاء الوصف"
                      title="إملاء وصف المجموعة بصوتك"
                      onTranscript={(text) => {
                        setDeckDescription((prev) => (prev ? `${prev} ${text}` : text));
                        showToast(`🎤 تم إملاء الوصف: "${text}"`);
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    value={deckDescription}
                    onChange={(e) => setDeckDescription(e.target.value)}
                    placeholder="مثال: بطاقات مراجعة إعداد اختبار المقيم العقاري المعتمد"
                    className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Single Flashcard Entry Form */}
              <form onSubmit={handleAddOrUpdateCard} className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                    <Plus className="w-4 h-4 text-amber-500 stroke-[2.5]" />
                    <span>
                      {editingCardId ? 'تعديل بطاقة حالية' : '٢. إضافة بطاقة جديدة إلى المجموعة (Front & Back)'}
                    </span>
                  </h3>

                  <button
                    type="button"
                    onClick={handleLoadPresetCards}
                    className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-[11px] font-bold border border-amber-500/30 transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>تحميل بطاقات أمثلة</span>
                  </button>
                </div>

                {/* Front Side Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-400" />
                      <span>الوجه الأمامي للبطاقة (السؤال / المصطلح) *</span>
                    </label>
                    <VoiceInputButton
                      label="إملاء السؤال صوتاً"
                      title="تحدث لإملاء السؤال أو المصطلح مباشرة"
                      onTranscript={(text) => {
                        setCardFront((prev) => (prev ? `${prev} ${text}` : text));
                        showToast(`🎤 تم إملاء السؤال: "${text}"`);
                      }}
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={cardFront}
                    onChange={(e) => setCardFront(e.target.value)}
                    placeholder="أدخل السؤال أو المصطلح المراد حفظه (أو انقر زر الميكروفون للإملاء الصوتي)..."
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>

                {/* Back Side Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <span>الوجه الخلفي للبطاقة (الإجابة / الشرح والتوضيح) *</span>
                    </label>
                    <VoiceInputButton
                      label="إملاء الإجابة صوتاً"
                      title="تحدث لإملاء الإجابة أو الشرح التفصيلي بصوتك"
                      onTranscript={(text) => {
                        setCardBack((prev) => (prev ? `${prev} ${text}` : text));
                        showToast(`🎤 تم إملاء الإجابة: "${text}"`);
                      }}
                    />
                  </div>
                  <textarea
                    rows={3}
                    value={cardBack}
                    onChange={(e) => setCardBack(e.target.value)}
                    placeholder="أدخل الإجابة الصحيحة أو الشرح التفصيلي (أو انقر زر الميكروفون للإملاء الصوتي)..."
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-emerald-400 resize-none"
                  />
                </div>

                {/* Hint Input */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      <span>تلميح مساعد (اختياري)</span>
                    </label>
                    <VoiceInputButton
                      label="إملاء التلميح"
                      title="تحدث لإملاء التلميح الصوتي"
                      onTranscript={(text) => {
                        setCardHint((prev) => (prev ? `${prev} ${text}` : text));
                        showToast(`🎤 تم إملاء التلميح: "${text}"`);
                      }}
                    />
                  </div>
                  <input
                    type="text"
                    value={cardHint}
                    onChange={(e) => setCardHint(e.target.value)}
                    placeholder="تلميح قصير يظهر أثناء الدراسة للمساعدة على التذكر..."
                    className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Add/Update Card Button */}
                <div className="flex items-center justify-end gap-2 pt-1">
                  {editingCardId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCardId(null);
                        setCardFront('');
                        setCardBack('');
                        setCardHint('');
                      }}
                      className="py-2 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold"
                    >
                      إلغاء التعديل
                    </button>
                  )}

                  <button
                    type="submit"
                    className="py-2.5 px-5 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5]" />
                    <span>{editingCardId ? 'تحديث البطاقة' : 'إضافة البطاقة إلى قائمة المجموعة'}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: Live Deck Preview & Cards Count */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-900 text-white rounded-3xl p-5 border border-slate-800 shadow-xl space-y-4 flex flex-col justify-between min-h-[400px]">
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Layers className="w-5 h-5 text-amber-400" />
                      <h3 className="font-extrabold text-sm text-amber-300">
                        بطاقات المجموعة الحالية ({cards.length})
                      </h3>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-black">
                      {cards.length} بطاقة
                    </span>
                  </div>

                  {cards.length === 0 ? (
                    <div className="py-12 text-center text-slate-500 space-y-2">
                      <HelpCircle className="w-10 h-10 mx-auto text-slate-600 animate-pulse" />
                      <p className="text-xs font-medium">لم تقم بإضافة أي بطاقات إلى هذه المجموعة بعد.</p>
                      <p className="text-[11px] text-amber-400/80">اكتب السؤال والإجابة على اليسار وانقر على "إضافة البطاقة".</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1 no-scrollbar">
                      {cards.map((card, idx) => (
                        <div
                          key={card.id || idx}
                          className="bg-slate-800/80 rounded-2xl p-3 border border-slate-700/80 space-y-1.5 relative group hover:border-amber-400/50 transition-all"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-black flex items-center justify-center shrink-0 border border-amber-500/30">
                              {idx + 1}
                            </span>

                            <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => handleEditCardFromList(card)}
                                className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                                title="تعديل هذه البطاقة"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCardFromList(card.id)}
                                className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                                title="حذف هذه البطاقة"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="text-xs font-bold text-amber-300 line-clamp-2">
                            {card.front}
                          </div>

                          <div className="text-[11px] font-medium text-slate-300 line-clamp-2 border-t border-slate-700/50 pt-1">
                            {card.back}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Final Save Deck Action Button */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={handleSaveDeck}
                    className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 text-slate-950 font-black text-xs shadow-xl shadow-amber-500/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4 stroke-[2.5]" />
                    <span>حفظ مجموعة البطاقات الحالية</span>
                  </button>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODE 3: INTERACTIVE FLIP STUDY MODE */}
      {mode === 'study' && studyDeck && (
        <div className="space-y-6 max-w-3xl mx-auto">
          
          {/* Study Header Toolbar */}
          <div className="flex items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMode('list')}
                className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
                title="العودة للمجموعات"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <div>
                <h3 className="font-black text-slate-900 dark:text-white text-sm">
                  {studyDeck.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  البطاقة {currentCardIndex + 1} من {studyDeck.cards.length}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShuffleCards}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                title="إعادة الترتيب عشوائياً"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">خلط عشوائي</span>
              </button>

              <span className="px-3 py-1 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-black">
                {Math.round(((currentCardIndex + 1) / studyDeck.cards.length) * 100)}%
              </span>
            </div>
          </div>

          {/* Interactive Flashcard Container */}
          {studyDeck.cards[currentCardIndex] ? (
            <div className="space-y-4">
              
              {/* Flashcard Box with Flip Action */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className={`w-full min-h-[320px] sm:min-h-[360px] rounded-3xl p-8 cursor-pointer transition-all duration-500 transform shadow-2xl flex flex-col justify-between border-2 relative overflow-hidden select-none ${
                  isFlipped
                    ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/80 border-emerald-400/80 shadow-emerald-500/10 text-white'
                    : 'bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/90 border-amber-400/80 shadow-amber-500/20 text-white'
                }`}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400" />

                {/* Card Top Indicator */}
                <div className="flex items-center justify-between gap-2 z-10">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-black border flex items-center gap-1.5 ${
                    isFlipped
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                  }`}>
                    <RotateCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
                    <span>{isFlipped ? 'الوجه الخلفي (الإجابة)' : 'الوجه الأمامي (السؤال)'}</span>
                  </span>

                  {/* SRS Status Pill */}
                  {studyDeck.cards[currentCardIndex] && (
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                        studyDeck.cards[currentCardIndex].status === 'mastered'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                          : studyDeck.cards[currentCardIndex].status === 'learning'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                          : 'bg-sky-500/20 text-sky-300 border-sky-400/40'
                      }`}>
                        {studyDeck.cards[currentCardIndex].status === 'mastered' ? '⭐ متقن' : studyDeck.cards[currentCardIndex].status === 'learning' ? '⏳ قيد التعلم' : '✨ جديدة'}
                      </span>
                      {studyDeck.cards[currentCardIndex].nextReviewDate && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 text-[10px] font-bold border border-slate-700">
                          📅 {studyDeck.cards[currentCardIndex].nextReviewDate}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Main Content Text */}
                <div className="my-auto py-6 text-center z-10 space-y-3">
                  {!isFlipped ? (
                    <h2 className="text-lg sm:text-2xl font-black text-amber-200 leading-relaxed max-w-xl mx-auto">
                      {studyDeck.cards[currentCardIndex].front}
                    </h2>
                  ) : (
                    <div className="space-y-3 max-w-xl mx-auto animate-fade-in">
                      <p className="text-base sm:text-xl font-bold text-emerald-200 leading-relaxed">
                        {studyDeck.cards[currentCardIndex].back}
                      </p>
                    </div>
                  )}

                  {/* Hint Display Area */}
                  {showHint && studyDeck.cards[currentCardIndex].hint && (
                    <div className="mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-semibold animate-fade-in inline-block max-w-md">
                      💡 تلميح: {studyDeck.cards[currentCardIndex].hint}
                    </div>
                  )}
                </div>

                {/* Card Bottom Toolbar */}
                <div className="flex items-center justify-between gap-2 z-10 pt-2 border-t border-slate-800">
                  {studyDeck.cards[currentCardIndex].hint ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHint(!showHint);
                      }}
                      className="text-xs font-extrabold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Lightbulb className="w-4 h-4" />
                      <span>{showHint ? 'إخفاء التلميح' : 'إظهار التلميح'}</span>
                    </button>
                  ) : <div />}

                  <span className="text-[11px] font-bold text-slate-400">
                    بطاقة {currentCardIndex + 1} / {studyDeck.cards.length}
                  </span>
                </div>

              </div>

              {/* Navigation & Mastery Controls */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
                
                {/* Prev Card */}
                <button
                  onClick={handlePrevCard}
                  disabled={currentCardIndex === 0}
                  className={`py-2.5 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    currentCardIndex === 0
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>السابقة</span>
                </button>

                {/* SRS 3-Level Evaluation Buttons (Hard, Medium, Easy) */}
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => handleRateSRSCard(studyDeck.cards[currentCardIndex].id, 'hard')}
                    className="py-2.5 px-3.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/30 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105"
                    title="صعب / لم تتذكر جيداً - مراجعة غداً (+1d)"
                  >
                    <XCircle className="w-4 h-4 text-rose-500" />
                    <div className="flex flex-col items-start text-right">
                      <span>صعب (Hard)</span>
                      <span className="text-[9px] opacity-80 font-mono">غداً (+1d)</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRateSRSCard(studyDeck.cards[currentCardIndex].id, 'medium')}
                    className="py-2.5 px-3.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105"
                    title="جيد / تذكرت بصعوبة متوسطة - مراجعة بعد عدة أيام"
                  >
                    <Clock className="w-4 h-4 text-amber-500" />
                    <div className="flex flex-col items-start text-right">
                      <span>متوسط (Medium)</span>
                      <span className="text-[9px] opacity-80 font-mono">بعد +6d</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRateSRSCard(studyDeck.cards[currentCardIndex].id, 'easy')}
                    className="py-2.5 px-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-black text-xs transition-all cursor-pointer flex items-center gap-1.5 hover:scale-105"
                    title="سهل / تذكرت بسهولة ووضوح - مراجعة بعد فترة طويلة"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <div className="flex flex-col items-start text-right">
                      <span>سهل (Easy)</span>
                      <span className="text-[9px] opacity-80 font-mono">متقن (+10d)</span>
                    </div>
                  </button>
                </div>

                {/* Next Card */}
                <button
                  onClick={handleNextCard}
                  disabled={currentCardIndex === studyDeck.cards.length - 1}
                  className={`py-2.5 px-4 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    currentCardIndex === studyDeck.cards.length - 1
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black shadow-md shadow-amber-500/20'
                  }`}
                >
                  <span>التالية</span>
                  <ChevronLeft className="w-4 h-4" />
                </button>

              </div>

              {/* Study Mastery Session Summary Bar */}
              <div className="bg-slate-900 text-white rounded-2xl p-3 border border-slate-800 flex items-center justify-between text-xs font-bold">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>إحصائية الجلسة الحالية:</span>
                </div>

                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-emerald-400">
                    أتقنت: {masteredCardIds.length}
                  </span>
                  <span className="text-rose-400">
                    مراجعة: {reviewCardIds.length}
                  </span>
                </div>
              </div>

            </div>
          ) : null}

        </div>
      )}

      {/* MODE 7: CARD MASTERY PROGRESS DASHBOARD (RECHARTS) */}
      {mode === 'mastery' && (
        <DeckMasteryDashboard
          onStartStudyDeck={(deck) => handleStartStudy(deck)}
          onNavigateToBuilder={() => setMode('list')}
        />
      )}

      {/* MODE 4: INTERACTIVE QUIZ MODE */}
      {mode === 'quiz' && (
        <QuizMode 
          deck={studyDeck} 
          onClose={() => setMode('list')} 
          onSelectOtherDeck={() => setMode('list')} 
        />
      )}

      {/* MODE 5: QUIZ LEADERBOARD */}
      {mode === 'leaderboard' && (
        <LeaderboardView
          onStartQuizForDeck={(deckId) => {
            const found = decks.find((d) => d.id === deckId);
            if (found) {
              setStudyDeck(found);
              setMode('quiz');
            } else {
              setMode('quiz');
            }
          }}
          onBack={() => setMode('list')}
        />
      )}

      {/* MODE 6: QUIZ SESSION HISTORY LOGS */}
      {mode === 'history' && (
        <QuizHistory
          onStartQuizForDeck={(deckId) => {
            const found = decks.find((d) => d.id === deckId);
            if (found) {
              setStudyDeck(found);
              setMode('quiz');
            } else {
              setMode('quiz');
            }
          }}
        />
      )}

      {/* SHARE DECK MODAL */}
      <DeckShareModal
        deck={shareModalDeck}
        isOpen={!!shareModalDeck}
        onClose={() => setShareModalDeck(null)}
      />

      {/* IMPORT DECK MODAL */}
      <DeckImportModal
        isOpen={isImportModalOpen}
        initialCode={initialImportCode}
        onClose={() => {
          setIsImportModalOpen(false);
          setInitialImportCode('');
        }}
        onImportSuccess={(newDeck) => {
          setMode('list');
        }}
      />

    </div>
  );
};
