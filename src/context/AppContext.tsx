import React, { createContext, useContext, useState, useEffect } from 'react';
import { Property, FilterState, ViewTab, SavedBuyerProfile, RichToast, FlashcardDeck, Flashcard, QuizLeaderboardEntry, QuizSessionLog } from '../types';
import { INITIAL_PROPERTIES } from '../data/mockProperties';
import { translations } from '../data/translations';

interface AppContextType {
  properties: Property[];
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  selectedProperty: Property | null;
  setSelectedProperty: (property: Property | null) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  addProperty: (property: Property) => void;
  language: 'ar' | 'en';
  setLanguage: (lang: 'ar' | 'en') => void;
  t: (key: keyof typeof translations.ar) => string;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  isPro: boolean;
  setIsPro: (val: boolean) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  isSubscriptionOpen: boolean;
  setIsSubscriptionOpen: (open: boolean) => void;
  isFeedbackOpen: boolean;
  setIsFeedbackOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  
  // Rich Toast Notification System for Buyer Requests
  richToast: RichToast | null;
  showRichToast: (toast: RichToast) => void;
  dismissRichToast: () => void;
  
  // Saved Buyer Request Profile
  savedBuyerProfile: SavedBuyerProfile;
  setSavedBuyerProfile: React.Dispatch<React.SetStateAction<SavedBuyerProfile>>;
  triggerMatchNotificationDemo: () => void;

  // Flashcards & Deck Builder State
  decks: FlashcardDeck[];
  addDeck: (deck: FlashcardDeck) => void;
  updateDeck: (deck: FlashcardDeck) => void;
  deleteDeck: (id: string) => void;
  selectedDeckForStudy: FlashcardDeck | null;
  setSelectedDeckForStudy: (deck: FlashcardDeck | null) => void;

  // Quiz Leaderboard State
  leaderboardEntries: QuizLeaderboardEntry[];
  addLeaderboardEntry: (entry: Omit<QuizLeaderboardEntry, 'id' | 'date'>) => void;

  // Quiz Session History Logs State
  quizHistoryLogs: QuizSessionLog[];
  addQuizHistoryLog: (log: Omit<QuizSessionLog, 'id' | 'date'>) => void;
  deleteQuizHistoryLog: (id: string) => void;
  clearQuizHistoryLogs: () => void;

  // Study Streak Counter State
  studyStreak: number;
  lastStudyDate: string;
  studyHistoryDates: string[];
  recordStudySession: () => void;

  // Property Comparison State
  comparedPropertyIds: string[];
  toggleCompareProperty: (id: string) => void;
  clearCompareProperties: () => void;
  isCompareModalOpen: boolean;
  setIsCompareModalOpen: (open: boolean) => void;
}

const defaultFilters: FilterState = {
  city: 'all',
  type: 'all',
  listingType: 'all',
  minPrice: 0,
  maxPrice: 20000000,
  minArea: 0,
  maxArea: 5000,
  rooms: 'all',
  searchQuery: '',
  sortBy: 'newest'
};

const DEFAULT_BUYER_PROFILE: SavedBuyerProfile = {
  id: 'user-buyer-req-1',
  title: 'طلب شقة فاخرة بشمال الرياض',
  purpose: 'sale',
  propertyType: 'apartment',
  city: 'الرياض',
  district: 'الملقا',
  maxBudget: 1350000,
  minArea: 150,
  minRooms: 3,
  requiredFeatures: ['موقف سيارة', 'مصعد', 'مطبخ راكب', 'دخول ذكي'],
  notificationsEnabled: true,
  createdAt: '2026-07-28'
};

const INITIAL_DECKS: FlashcardDeck[] = [
  {
    id: 'deck-real-estate-val',
    title: 'مفاهيم التقييم والاستثمار العقاري',
    description: 'بطاقات تعليمية لمراجعة مصطلحات ومقاييس التقييم العقاري والجدوى الاستثمارية.',
    category: 'التقييم العقاري',
    createdAt: '2026-07-28',
    updatedAt: '2026-07-28',
    cards: [
      {
        id: 'card-1',
        front: 'ما هو العائد الاستثماري (ROI) للعقار وكيف يُحسب؟',
        back: 'العائد الاستثماري هو نسبة صافي الدخل السنوي الإيجاري المتوقع مقسوماً على القيمة الإجمالية لشراء العقار. المعادلة: (صافي الإيجار السنوي ÷ سعر الشراء) × 100.',
        hint: 'يقاس كنسبة مئوية مئوية مثل 8% أو 10%'
      },
      {
        id: 'card-2',
        front: 'ما هو التقييم العادل بالذكاء الاصطناعي (Fair Price Estimate)؟',
        back: 'تقدير القيمة السوقية الحقيقية للعقار بناءً على الصفقات الموثقة المماثلة في نفس الحي والمواصفات وحالة السوق الحالية.',
        hint: 'يعتمد على تحليل البيانات المقارنة للصفقات المباشرة'
      },
      {
        id: 'card-3',
        front: 'ما الفرق بين المساحة المبنوقة ومساحة الأرض؟',
        back: 'مساحة الأرض هي إجمالي مساحة القطعة الأفقية، بينما مساحة البناء تشمل مجموع مساحات كافة الطوابق والملاحق والمسقوفات.',
        hint: 'مساحة البناء غالباً أكبر في المباني متعددة الأدوار'
      },
      {
        id: 'card-4',
        front: 'ما المقصود بـ "سعر المتر المربع" في التحليل العقاري؟',
        back: 'هو قسمة سعر الإجمالي للعقار على إجمالي المساحة بالمتر المربع، وُيستخدم كمؤشر أساسي للمقارنة والتقييم العادل.',
        hint: 'السعر الإجمالي ÷ إجمالي المساحة'
      }
    ]
  },
  {
    id: 'deck-saudi-regulations',
    title: 'الأنظمة العقارية والتراخيص في السعودية',
    description: 'بطاقات سريعة لمراجعة تراخيص الهيئة العامة للعقار وضوابط الإعلانات الإلكترونية.',
    category: 'الأنظمة والتراخيص',
    createdAt: '2026-07-28',
    updatedAt: '2026-07-28',
    cards: [
      {
        id: 'card-r1',
        front: 'ما هو ترخيص "إعلان عقاري" المعتمد؟',
        back: 'هو ترخيص إلكتروني يصدر من الهيئة العامة للعقار برقم موثق يُلزم المكاتب والوسطاء والمُعلنين بوضعه في أي إعلان عقاري.',
        hint: 'يضمن مصداقية الإعلان وحماية المتعاملين'
      },
      {
        id: 'card-r2',
        front: 'ما هي منصة "إيجار" وما هدفها؟',
        back: 'شبكة إلكترونية تنظم وتوثق عقود الإيجار السكني والتجاري في السعودية وتحفظ حقوق الأطراف وتصنف العقد كـ سند تنفيذي.',
        hint: 'العقد الموثق سند تنفيذي أمام القضاء'
      }
    ]
  }
];

const INITIAL_LEADERBOARD: QuizLeaderboardEntry[] = [
  {
    id: 'lb-1',
    userName: 'م. أحمد العتيبي (مقيم معتمد)',
    deckId: 'deck-real-estate-val',
    deckTitle: 'مفاهيم التقييم والاستثمار العقاري',
    score: 4,
    totalQuestions: 4,
    accuracyPct: 100,
    streak: 4,
    badge: '🏆 خبير التقييم المثالي',
    date: '2026-07-29',
    quizType: 'mcq'
  },
  {
    id: 'lb-2',
    userName: 'أمل الغامدي (محللة استثمار)',
    deckId: 'deck-saudi-regulations',
    deckTitle: 'الأنظمة العقارية والتراخيص في السعودية',
    score: 2,
    totalQuestions: 2,
    accuracyPct: 100,
    streak: 2,
    badge: '🔥 شعلة التراخيص',
    date: '2026-07-28',
    quizType: 'mcq'
  },
  {
    id: 'lb-3',
    userName: 'عمر السليمان',
    deckId: 'deck-real-estate-val',
    deckTitle: 'مفاهيم التقييم والاستثمار العقاري',
    score: 3,
    totalQuestions: 4,
    accuracyPct: 75,
    streak: 3,
    badge: '⚡ استجابة سريعة',
    date: '2026-07-28',
    quizType: 'self_grade'
  },
  {
    id: 'lb-4',
    userName: 'د. سارة الشهري',
    deckId: 'deck-saudi-regulations',
    deckTitle: 'الأنظمة العقارية والتراخيص في السعودية',
    score: 2,
    totalQuestions: 2,
    accuracyPct: 100,
    streak: 2,
    badge: '🎯 دقة متناهية',
    date: '2026-07-27',
    quizType: 'mcq'
  }
];

const INITIAL_QUIZ_HISTORY_LOGS: QuizSessionLog[] = [
  {
    id: 'history-1',
    deckId: 'deck-valuation-terms',
    deckTitle: 'مصطلحات التقييم العقاري الأساسية',
    date: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    score: 5,
    totalQuestions: 5,
    accuracyPct: 100,
    timeSpentSeconds: 65,
    quizType: 'mcq',
    badge: '🏆 خبير التقييم المثالي'
  },
  {
    id: 'history-2',
    deckId: 'deck-valuation-methods',
    deckTitle: 'أساليب وطرق التقييم العقاري الثلاثة',
    date: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
    score: 4,
    totalQuestions: 5,
    accuracyPct: 80,
    timeSpentSeconds: 95,
    quizType: 'mcq',
    badge: '⚡ استجابة سريعة'
  },
  {
    id: 'history-3',
    deckId: 'deck-saudi-regulations',
    deckTitle: 'الأنظمة العقارية والتراخيص في السعودية',
    date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    score: 5,
    totalQuestions: 5,
    accuracyPct: 100,
    timeSpentSeconds: 78,
    quizType: 'self_grade',
    badge: '🎯 دقة متناهية'
  },
  {
    id: 'history-4',
    deckId: 'deck-valuation-terms',
    deckTitle: 'مصطلحات التقييم العقاري الأساسية',
    date: new Date(Date.now() - 1000 * 60 * 60 * 76).toISOString(),
    score: 4,
    totalQuestions: 5,
    accuracyPct: 80,
    timeSpentSeconds: 110,
    quizType: 'mcq',
    badge: '⚡ تحدي السرعة (15ث)'
  }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [properties, setProperties] = useState<Property[]>(() => {
    const local = localStorage.getItem('aqar_properties');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.length > 0 ? parsed : INITIAL_PROPERTIES;
      } catch (e) {
        return INITIAL_PROPERTIES;
      }
    }
    return INITIAL_PROPERTIES;
  });

  const [activeTab, setActiveTab] = useState<ViewTab>('home');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const local = localStorage.getItem('aqar_favorites');
    return local ? JSON.parse(local) : ['prop-1', 'prop-3'];
  });

  const [savedBuyerProfile, setSavedBuyerProfile] = useState<SavedBuyerProfile>(() => {
    const local = localStorage.getItem('aqar_saved_buyer_profile');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return DEFAULT_BUYER_PROFILE;
      }
    }
    return DEFAULT_BUYER_PROFILE;
  });

  const [decks, setDecks] = useState<FlashcardDeck[]>(() => {
    const local = localStorage.getItem('aqar_flashcard_decks');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.length > 0 ? parsed : INITIAL_DECKS;
      } catch (e) {
        return INITIAL_DECKS;
      }
    }
    return INITIAL_DECKS;
  });

  const [selectedDeckForStudy, setSelectedDeckForStudy] = useState<FlashcardDeck | null>(null);

  const [leaderboardEntries, setLeaderboardEntries] = useState<QuizLeaderboardEntry[]>(() => {
    const local = localStorage.getItem('aqar_quiz_leaderboard');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.length > 0 ? parsed : INITIAL_LEADERBOARD;
      } catch (e) {
        return INITIAL_LEADERBOARD;
      }
    }
    return INITIAL_LEADERBOARD;
  });

  // Quiz Session History Logs State
  const [quizHistoryLogs, setQuizHistoryLogs] = useState<QuizSessionLog[]>(() => {
    const local = localStorage.getItem('aqar_quiz_history_logs');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        return parsed.length > 0 ? parsed : INITIAL_QUIZ_HISTORY_LOGS;
      } catch (e) {
        return INITIAL_QUIZ_HISTORY_LOGS;
      }
    }
    return INITIAL_QUIZ_HISTORY_LOGS;
  });

  const addQuizHistoryLog = (newLogData: Omit<QuizSessionLog, 'id' | 'date'>) => {
    const newLog: QuizSessionLog = {
      ...newLogData,
      id: `history-log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      date: new Date().toISOString()
    };

    setQuizHistoryLogs((prev) => {
      const updated = [newLog, ...prev];
      localStorage.setItem('aqar_quiz_history_logs', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteQuizHistoryLog = (id: string) => {
    setQuizHistoryLogs((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      localStorage.setItem('aqar_quiz_history_logs', JSON.stringify(updated));
      return updated;
    });
    showToast('🗑️ تم حذف سجّل جلسة الاختبار بنجاح.');
  };

  const clearQuizHistoryLogs = () => {
    setQuizHistoryLogs([]);
    localStorage.removeItem('aqar_quiz_history_logs');
    showToast('🗑️ تم إخلاء جميع سجلات الاختبارات السابقة.');
  };

  // Study Streak Counter State
  const [studyStreak, setStudyStreak] = useState<number>(() => {
    const local = localStorage.getItem('aqar_study_streak');
    return local ? parseInt(local, 10) : 5; // Default 5 days streak
  });

  const [lastStudyDate, setLastStudyDate] = useState<string>(() => {
    const local = localStorage.getItem('aqar_last_study_date');
    return local || new Date().toISOString().split('T')[0];
  });

  const [studyHistoryDates, setStudyHistoryDates] = useState<string[]>(() => {
    const local = localStorage.getItem('aqar_study_history_dates');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return [];
      }
    }
    const today = new Date();
    const dates: string[] = [];
    for (let i = 4; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  });

  const recordStudySession = () => {
    const today = new Date().toISOString().split('T')[0];

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = studyStreak;
    if (lastStudyDate === yesterdayStr) {
      newStreak = studyStreak + 1;
    } else if (lastStudyDate !== today) {
      newStreak = studyStreak + 1;
    }

    const newHistory = Array.from(new Set([...studyHistoryDates, today]));

    setStudyStreak(newStreak);
    setLastStudyDate(today);
    setStudyHistoryDates(newHistory);

    localStorage.setItem('aqar_study_streak', newStreak.toString());
    localStorage.setItem('aqar_last_study_date', today);
    localStorage.setItem('aqar_study_history_dates', JSON.stringify(newHistory));

    showToast(`🔥 تم تسجيل جلسة دراسة جديدة! تتابع دراستك اليومية: ${newStreak} أيام متتالية!`);
  };

  // Property Comparison State
  const [comparedPropertyIds, setComparedPropertyIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('aqar_compared_properties');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  const toggleCompareProperty = (id: string) => {
    setComparedPropertyIds((prev) => {
      let updated: string[];
      if (prev.includes(id)) {
        updated = prev.filter((item) => item !== id);
        showToast('تم إزالة العقار من القائمة المحددة للمقارنة');
      } else {
        if (prev.length >= 4) {
          showToast('⚠️ يمكنك مقارنة حتى 4 عقارات كحد أقصى في وقت واحد');
          return prev;
        }
        updated = [...prev, id];
        showToast(`⚖️ تم إضافة العقار للمقارنة (${updated.length}/4)`);
      }
      localStorage.setItem('aqar_compared_properties', JSON.stringify(updated));
      return updated;
    });
  };

  const clearCompareProperties = () => {
    setComparedPropertyIds([]);
    localStorage.removeItem('aqar_compared_properties');
    showToast('تم إلغاء تحديد جميع العقارات للمقارنة');
  };

  const [language, setLanguage] = useState<'ar' | 'en'>('ar');
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [isPro, setIsPro] = useState<boolean>(true);
  
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSubscriptionOpen, setIsSubscriptionOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [richToast, setRichToast] = useState<RichToast | null>(null);

  useEffect(() => {
    localStorage.setItem('aqar_properties', JSON.stringify(properties));
  }, [properties]);

  useEffect(() => {
    localStorage.setItem('aqar_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('aqar_saved_buyer_profile', JSON.stringify(savedBuyerProfile));
  }, [savedBuyerProfile]);

  useEffect(() => {
    localStorage.setItem('aqar_flashcard_decks', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('aqar_quiz_leaderboard', JSON.stringify(leaderboardEntries));
  }, [leaderboardEntries]);

  const addLeaderboardEntry = (entry: Omit<QuizLeaderboardEntry, 'id' | 'date'>) => {
    const newEntry: QuizLeaderboardEntry = {
      ...entry,
      id: `lb-${Date.now()}`,
      date: new Date().toISOString().split('T')[0]
    };
    setLeaderboardEntries((prev) => [newEntry, ...prev]);
    showToast(`🏆 تم تسجيل نتيجتك الممتازة في لائحة الصدارة (${newEntry.score}/${newEntry.totalQuestions})!`);
  };

  const addDeck = (newDeck: FlashcardDeck) => {
    setDecks((prev) => [newDeck, ...prev]);
    showToast(`✨ تم حفظ مجموعة البطاقات التعليمية "${newDeck.title}" بنجاح!`);
  };

  const updateDeck = (updatedDeck: FlashcardDeck) => {
    setDecks((prev) => prev.map((d) => (d.id === updatedDeck.id ? updatedDeck : d)));
    showToast(`📝 تم تحديث مجموعة البطاقات "${updatedDeck.title}"`);
  };

  const deleteDeck = (id: string) => {
    setDecks((prev) => {
      const target = prev.find((d) => d.id === id);
      if (target) showToast(`🗑️ تم حذف مجموعة "${target.title}"`);
      return prev.filter((d) => d.id !== id);
    });
    if (selectedDeckForStudy?.id === id) {
      setSelectedDeckForStudy(null);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const showRichToast = (toast: RichToast) => {
    setRichToast(toast);
    // Automatically close after 8 seconds unless user clicks
    setTimeout(() => {
      setRichToast((current) => (current?.id === toast.id ? null : current));
    }, 8000);
  };

  const dismissRichToast = () => {
    setRichToast(null);
  };

  // Check how much a property matches the saved buyer request
  const calculateMatchScore = (prop: Property, profile: SavedBuyerProfile): number => {
    let score = 0;
    if (prop.listingType === profile.purpose) score += 25;
    if (profile.propertyType === 'all' || prop.type === profile.propertyType) score += 25;
    if (prop.city === profile.city) score += 20;
    if (prop.price <= profile.maxBudget) score += 15;
    else if (prop.price <= profile.maxBudget * 1.1) score += 8;
    if (prop.area >= profile.minArea) score += 10;
    if (prop.rooms >= profile.minRooms) score += 5;
    return Math.min(score, 99);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      showToast(exists ? 'تمت إزالة العقار من المفضلة' : 'تم إضافة العقار إلى المفضلة');
      return updated;
    });
  };

  const isFavorite = (id: string) => favorites.includes(id);

  const addProperty = (newProp: Property) => {
    setProperties((prev) => [newProp, ...prev]);
    
    // Check match with saved buyer request profile
    if (savedBuyerProfile.notificationsEnabled) {
      const matchScore = calculateMatchScore(newProp, savedBuyerProfile);
      if (matchScore >= 70) {
        showRichToast({
          id: `match-toast-${Date.now()}`,
          type: 'match',
          title: `⚡ تنبيه مطابقة طلبك العقاري (${matchScore}%)`,
          message: `تم إضافة عقار جديد ("${newProp.title}") في ${newProp.city} - ${newProp.district} بسعر ${new Intl.NumberFormat('ar-SA').format(newProp.price)} ر.س يطابق شروط ملف طلبك الحافظ!`,
          matchedProperty: newProp,
          matchPercentage: matchScore,
          actionLabel: 'عرض العقار المطابق الآن'
        });
      } else {
        showToast('تم نشر عقارك بنجاح وإخضاعه للتقييم الذكي!');
      }
    } else {
      showToast('تم نشر عقارك بنجاح وإخضاعه للتقييم الذكي!');
    }

    setActiveTab('home');
  };

  const triggerMatchNotificationDemo = () => {
    const demoProperty: Property = {
      id: `prop-demo-${Date.now()}`,
      title: 'شقة فاخرة مودرن بدخول ذكي وموقف خاص',
      type: savedBuyerProfile.propertyType === 'all' ? 'apartment' : savedBuyerProfile.propertyType,
      listingType: savedBuyerProfile.purpose,
      price: Math.round(savedBuyerProfile.maxBudget * 0.92),
      city: savedBuyerProfile.city,
      district: savedBuyerProfile.district || 'الملقا',
      area: savedBuyerProfile.minArea + 20,
      rooms: savedBuyerProfile.minRooms + 1,
      bathrooms: 3,
      description: 'شقة مودرن جديدة كلياً بتشطيب سوبر لوكس، تقع في أرقى الأحياء السكنية القريبة من كافة الخدمات والمدارس والمساجد.',
      images: [
        'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80'
      ],
      features: ['موقف سيارة', 'مصعد', 'مطبخ راكب', 'دخول ذكي', 'تكييف مركزي'],
      lat: 24.774265,
      lng: 46.638575,
      isVerified: true,
      isFeatured: true,
      createdAt: new Date().toISOString().split('T')[0],
      seller: {
        name: 'مكتب الرؤية المباشرة للعقارات',
        phone: '+966500998877',
        whatsapp: '966500998877',
        type: 'agent',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
      },
      aiMetrics: {
        fairPriceEstimate: Math.round(savedBuyerProfile.maxBudget * 0.95),
        pricePerMeter: 6800,
        marketComparison: 'below_market',
        roiPercentage: 8.5,
        aiScore: 9.4,
        summary: 'عقار ممتاز بسعر أقل من متوسط السوق بالمنطقة بنسبة 6% وفرصة استثمارية واعدة.'
      }
    };

    setProperties((prev) => [demoProperty, ...prev]);

    const matchScore = calculateMatchScore(demoProperty, savedBuyerProfile);

    showRichToast({
      id: `match-toast-demo-${Date.now()}`,
      type: 'match',
      title: `⚡ تنبيه مطابقة لملف طلبك العقاري (${matchScore}%)`,
      message: `تم إدراج عقار جديد ("${demoProperty.title}") في ${demoProperty.city} بسعر ${new Intl.NumberFormat('ar-SA').format(demoProperty.price)} ر.س يطابق معايير طلب الشراء المحفوظ لديم!`,
      matchedProperty: demoProperty,
      matchPercentage: matchScore,
      actionLabel: 'معاينة العقار المطابق'
    });
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const t = (key: keyof typeof translations.ar): string => {
    return translations[language][key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        properties,
        activeTab,
        setActiveTab,
        selectedProperty,
        setSelectedProperty,
        filters,
        setFilters,
        resetFilters,
        favorites,
        toggleFavorite,
        isFavorite,
        addProperty,
        language,
        setLanguage,
        t,
        theme,
        toggleTheme,
        isPro,
        setIsPro,
        isAssistantOpen,
        setIsAssistantOpen,
        isSidebarOpen,
        setIsSidebarOpen,
        isSubscriptionOpen,
        setIsSubscriptionOpen,
        isFeedbackOpen,
        setIsFeedbackOpen,
        toastMessage,
        showToast,
        richToast,
        showRichToast,
        dismissRichToast,
        savedBuyerProfile,
        setSavedBuyerProfile,
        triggerMatchNotificationDemo,
        decks,
        addDeck,
        updateDeck,
        deleteDeck,
        selectedDeckForStudy,
        setSelectedDeckForStudy,
        leaderboardEntries,
        addLeaderboardEntry,
        quizHistoryLogs,
        addQuizHistoryLog,
        deleteQuizHistoryLog,
        clearQuizHistoryLogs,
        studyStreak,
        lastStudyDate,
        studyHistoryDates,
        recordStudySession,
        comparedPropertyIds,
        toggleCompareProperty,
        clearCompareProperties,
        isCompareModalOpen,
        setIsCompareModalOpen
      }}
    >
      <div dir={language === 'ar' ? 'rtl' : 'ltr'} className={theme === 'dark' ? 'dark' : ''}>
        {children}
      </div>
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

