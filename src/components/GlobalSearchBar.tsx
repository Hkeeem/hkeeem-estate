import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Building2, Layers, Sparkles, TrendingUp, MapPin, Award, ArrowRight, Command, Flame, ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Property, FlashcardDeck } from '../types';

export const GlobalSearchBar: React.FC = () => {
  const { 
    filters, 
    setFilters, 
    properties, 
    decks, 
    setActiveTab, 
    setSelectedProperty,
    language 
  } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'properties' | 'decks' | 'features'>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const query = filters.searchQuery.trim().toLowerCase();

  // Close dropdown on click outside or Esc
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Filter matching properties
  const matchingProperties: Property[] = React.useMemo(() => {
    if (!query) return [];
    return properties.filter((p) => {
      const matchTitle = p.title.toLowerCase().includes(query);
      const matchCity = p.city.toLowerCase().includes(query);
      const matchDistrict = p.district.toLowerCase().includes(query);
      const matchType = p.type.toLowerCase().includes(query);
      const matchDesc = p.description.toLowerCase().includes(query);
      return matchTitle || matchCity || matchDistrict || matchType || matchDesc;
    }).slice(0, 4);
  }, [properties, query]);

  // Filter matching flashcard decks
  const matchingDecks: FlashcardDeck[] = React.useMemo(() => {
    if (!query) return [];
    return decks.filter((d) => {
      const matchTitle = d.title.toLowerCase().includes(query);
      const matchCat = d.category.toLowerCase().includes(query);
      const matchDesc = d.description.toLowerCase().includes(query);
      const matchCards = d.cards.some(
        (c) => c.front.toLowerCase().includes(query) || c.back.toLowerCase().includes(query)
      );
      return matchTitle || matchCat || matchDesc || matchCards;
    }).slice(0, 3);
  }, [decks, query]);

  // Filter matching application features
  const allFeatures = [
    { id: 'smart_search', title: 'البحث العقاري الذكي والطلبات', icon: Sparkles, desc: 'مطابقة العروض مع الطلبات العقارية تلقائياً' },
    { id: 'analytics', title: 'تحليلات وإحصائيات السوق', icon: TrendingUp, desc: 'مؤشرات الأسعار واتجاهات الأحياء' },
    { id: 'deck_builder', title: 'منشئ البطاقات التعليمية', icon: Layers, desc: 'بطاقات التقييم العقاري والمراجعة' },
    { id: 'deck_builder_quiz', title: 'وضع الاختبارات والتحدي (Quiz Mode)', icon: Award, desc: 'اختبر معلوماتك وسجل في لوحة الصدارة' },
    { id: 'favorites', title: 'العقارات المفضلة', icon: Sparkles, desc: 'قائمة العقارات المحفوظة' },
    { id: 'profile', title: 'الملف الشخصي والطلبات', icon: Building2, desc: 'إدارة الطلبات والتفضيلات العقارية' }
  ];

  const matchingFeatures = React.useMemo(() => {
    if (!query) return [];
    return allFeatures.filter((f) => 
      f.title.toLowerCase().includes(query) || f.desc.toLowerCase().includes(query)
    );
  }, [query]);

  const hasResults = matchingProperties.length > 0 || matchingDecks.length > 0 || matchingFeatures.length > 0;

  const handleSelectProperty = (p: Property) => {
    setSelectedProperty(p);
    setActiveTab('home');
    setIsOpen(false);
  };

  const handleSelectDeck = (deck: FlashcardDeck) => {
    setActiveTab('deck_builder');
    setIsOpen(false);
  };

  const handleSelectFeature = (featureId: string) => {
    if (featureId === 'deck_builder_quiz') {
      setActiveTab('deck_builder');
    } else {
      setActiveTab(featureId as any);
    }
    setIsOpen(false);
  };

  const clearQuery = () => {
    setFilters((prev) => ({ ...prev, searchQuery: '' }));
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-xl mx-auto">
      
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 pointer-events-none" />
        <input
          type="text"
          value={filters.searchQuery}
          onChange={(e) => {
            setFilters((prev) => ({ ...prev, searchQuery: e.target.value }));
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={
            language === 'ar'
              ? 'ابحث بالكلمات المفتاحية (عقارات، بطاقات تعليمية، أحياء، تحليلات)...'
              : 'Search keywords (properties, flashcards, analytics)...'
          }
          className="w-full pr-10 pl-9 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:bg-white dark:focus:bg-slate-900 transition-all shadow-inner"
        />

        {filters.searchQuery ? (
          <button
            onClick={clearQuery}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            title="مسح البحث"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 hidden sm:inline-block bg-slate-200 dark:bg-slate-700/80 px-1.5 py-0.5 rounded-md">
            ⌘K
          </span>
        )}
      </div>

      {/* Instant Search Results Dropdown Panel */}
      {isOpen && query.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 overflow-hidden animate-slide-down max-h-[75vh] flex flex-col">
          
          {/* Category Filter Chips Header */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-[11px] font-black text-slate-500 dark:text-slate-400">
              نتائج البحث الفوري عن: <span className="text-emerald-600 dark:text-emerald-400 font-black">"{query}"</span>
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  filterType === 'all'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                الكل
              </button>
              <button
                onClick={() => setFilterType('properties')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  filterType === 'properties'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                عقارات ({matchingProperties.length})
              </button>
              <button
                onClick={() => setFilterType('decks')}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                  filterType === 'decks'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                بطاقات ({matchingDecks.length})
              </button>
            </div>
          </div>

          {/* Results List */}
          <div className="p-3 overflow-y-auto space-y-4 divide-y divide-slate-100 dark:divide-slate-800/60">
            
            {!hasResults && (
              <div className="p-6 text-center space-y-2">
                <Search className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                <p className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  لم نجد نتائج مطابقة للكلمة المفتاحية "{query}"
                </p>
                <p className="text-[11px] text-slate-400">
                  جرب البحث بمصطلحات أخرى مثل: الرياض، الملقا، شقة، تقييم، أو عائد.
                </p>
              </div>
            )}

            {/* Properties Results */}
            {(filterType === 'all' || filterType === 'properties') && matchingProperties.length > 0 && (
              <div className="pt-2 first:pt-0 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>العقارات المطابقة ({matchingProperties.length})</span>
                  </span>
                  <button
                    onClick={() => {
                      setActiveTab('home');
                      setIsOpen(false);
                    }}
                    className="text-[10px] text-slate-400 hover:text-emerald-500 font-bold flex items-center gap-0.5"
                  >
                    <span>عرض الكل في الصفحة</span>
                    <ChevronLeft className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {matchingProperties.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => handleSelectProperty(p)}
                      className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border border-slate-100 dark:border-slate-800 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={p.images[0]}
                          alt={p.title}
                          className="w-10 h-10 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {p.title}
                          </h5>
                          <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <span>{p.city} • {p.district}</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-left shrink-0">
                        <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 block">
                          {new Intl.NumberFormat('ar-SA').format(p.price)} ر.س
                        </span>
                        <span className="text-[9px] font-bold text-slate-400">
                          {p.listingType === 'sale' ? 'للبيع' : 'للايجار'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Flashcard Decks Results */}
            {(filterType === 'all' || filterType === 'decks') && matchingDecks.length > 0 && (
              <div className="pt-3 space-y-2">
                <span className="text-[11px] font-black text-amber-500 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>مجموعات البطاقات التعليمية ({matchingDecks.length})</span>
                </span>

                <div className="space-y-1.5">
                  {matchingDecks.map((d) => (
                    <div
                      key={d.id}
                      onClick={() => handleSelectDeck(d)}
                      className="p-2.5 rounded-2xl bg-amber-500/5 hover:bg-amber-500/15 border border-amber-500/20 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0">
                        <h5 className="text-xs font-extrabold text-slate-900 dark:text-white truncate group-hover:text-amber-500 transition-colors">
                          {d.title}
                        </h5>
                        <p className="text-[10px] text-slate-400 font-medium truncate">
                          {d.category} • {d.cards.length} بطاقات دراسية
                        </p>
                      </div>

                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-400 text-[10px] font-bold shrink-0">
                        استعراض البطاقات
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Application Features Shortcuts */}
            {(filterType === 'all' || filterType === 'features') && matchingFeatures.length > 0 && (
              <div className="pt-3 space-y-2">
                <span className="text-[11px] font-black text-cyan-500 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>المميزات والأدوات المتاحة</span>
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {matchingFeatures.map((f) => {
                    const IconComp = f.icon;
                    return (
                      <div
                        key={f.id}
                        onClick={() => handleSelectFeature(f.id)}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700 transition-all cursor-pointer flex items-center gap-2 group"
                      >
                        <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-500">
                          <IconComp className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <h6 className="text-[11px] font-bold text-slate-900 dark:text-white truncate group-hover:text-cyan-500">
                            {f.title}
                          </h6>
                          <p className="text-[9px] text-slate-400 truncate">{f.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>

          {/* Footer Bar */}
          <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/80 text-center">
            <span className="text-[10px] text-slate-400 font-medium">
              اضغط <kbd className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[9px] font-mono">ESC</kbd> للإغلاق أو اختر أي عنصر للانتقال السريع.
            </span>
          </div>

        </div>
      )}

    </div>
  );
};
