import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, ArrowUpDown, Sparkles, Flame } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/mockProperties';

export const SearchBar: React.FC = () => {
  const { filters, setFilters, resetFilters, setActiveTab, t, language } = useApp();
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-700 shadow-sm transition-all space-y-3">
      
      {/* Golden AI Smart Matcher Quick Launch Banner */}
      <button
        onClick={() => setActiveTab('smart_search')}
        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-amber-600 to-yellow-500 text-slate-950 font-black text-xs shadow-md shadow-amber-500/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-between border border-amber-400"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-slate-950 animate-spin-slow" />
          <span>البحث العقاري الذكي (مطابقة العروض والطلبات)</span>
        </div>
        <div className="flex items-center gap-1 bg-slate-950/80 text-amber-300 px-2 py-0.5 rounded-lg text-[10px]">
          <Flame className="w-3 h-3 text-amber-400" />
          <span>نسبة تطابق 98%</span>
        </div>
      </button>
      
      {/* Search Input & City Selector Row */}
      <div className="flex flex-col sm:flex-row items-center gap-2">
        
        {/* Main Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => setFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder={t('searchPlaceholder')}
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              title="مسح البحث"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* City Selector */}
        <select
          value={filters.city}
          onChange={(e) => setFilters((prev) => ({ ...prev, city: e.target.value }))}
          className="w-full sm:w-44 py-2.5 px-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer"
        >
          {CITIES.map((c) => (
            <option key={c.id} value={c.id}>
              {language === 'ar' ? c.nameAr : c.nameEn}
            </option>
          ))}
        </select>

        {/* Sale / Rent Toggle */}
        <div className="flex items-center bg-slate-100 dark:bg-slate-900/80 p-1 rounded-xl w-full sm:w-auto border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setFilters((prev) => ({ ...prev, listingType: 'all' }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filters.listingType === 'all'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            الكل
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, listingType: 'sale' }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filters.listingType === 'sale'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {t('forSale')}
          </button>
          <button
            onClick={() => setFilters((prev) => ({ ...prev, listingType: 'rent' }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filters.listingType === 'rent'
                ? 'bg-cyan-600 text-white shadow-2xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {t('forRent')}
          </button>
        </div>

        {/* Filter Toggle & Sort Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial ${
              showAdvanced
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>تصفية</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 px-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 flex-1 sm:flex-initial">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="py-2.5 bg-transparent border-none text-xs font-bold text-slate-800 dark:text-white focus:outline-none cursor-pointer"
            >
              <option value="newest">الأحدث</option>
              <option value="price_asc">الأقل سعراً</option>
              <option value="price_desc">الأعلى سعراً</option>
              <option value="ai_score">أعلى تقييم ذكاء</option>
            </select>
          </div>
        </div>

      </div>

      {/* Popular Keyword Chips Row */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
        <span className="text-[10px] font-extrabold text-slate-400 shrink-0">
          كلمات شائعة:
        </span>
        {[
          'الملقا',
          'فيلا',
          'شقة',
          'الرياض',
          'جدة',
          'عائد استثماري',
          'تجاري',
          'الشاطئ'
        ].map((tag) => {
          const isSelected = filters.searchQuery === tag;
          return (
            <button
              key={tag}
              type="button"
              onClick={() =>
                setFilters((prev) => ({
                  ...prev,
                  searchQuery: isSelected ? '' : tag
                }))
              }
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-xs scale-105'
                  : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200/50 dark:border-slate-800'
              }`}
            >
              {tag}
            </button>
          );
        })}

        {filters.searchQuery && (
          <button
            onClick={() => setFilters((prev) => ({ ...prev, searchQuery: '' }))}
            className="px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 text-[10px] font-bold mr-auto cursor-pointer flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            <span>مسح فلتر الكلمات</span>
          </button>
        )}
      </div>

      {/* Advanced Filter Panel */}
      {showAdvanced && (
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-700/80 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium">
          
          {/* Max Price Slider */}
          <div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300 mb-1 font-bold">
              <span>{t('priceRange')}</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                حتى {new Intl.NumberFormat('ar-SA').format(filters.maxPrice)} ر.س
              </span>
            </div>
            <input
              type="range"
              min="100000"
              max="20000000"
              step="100000"
              value={filters.maxPrice}
              onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: Number(e.target.value) }))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Min Area Slider */}
          <div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300 mb-1 font-bold">
              <span>{t('areaRange')}</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                أكبر من {filters.minArea} م²
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="2000"
              step="50"
              value={filters.minArea}
              onChange={(e) => setFilters((prev) => ({ ...prev, minArea: Number(e.target.value) }))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Reset Filters Button */}
          <div className="flex items-end justify-end">
            <button
              onClick={resetFilters}
              className="w-full py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-700/80 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 text-slate-700 dark:text-slate-300 transition-colors font-bold text-center cursor-pointer"
            >
              {t('resetFilters')}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
