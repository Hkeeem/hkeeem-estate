import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { CategoryFilter } from './components/CategoryFilter';
import { SearchBar } from './components/SearchBar';
import { PropertyCard } from './components/PropertyCard';
import { MapWrapper } from './components/MapWrapper';
import { PropertyDetailView } from './components/PropertyDetailView';
import { AddPropertyModal } from './components/AddPropertyModal';
import { MarketStatsView } from './components/MarketStatsView';
import { AISmartSearch } from './components/AISmartSearch';
import { AIAssistantModal } from './components/AIAssistantModal';
import { SubscriptionModal } from './components/SubscriptionModal';
import { FeedbackModal } from './components/FeedbackModal';
import { ProfileView } from './components/ProfileView';
import { DeckBuilder } from './components/DeckBuilder';
import { AlhkmyStoreView } from './components/AlhkmyStoreView';
import { SaudiOfficialServicesView } from './components/SaudiOfficialServicesView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { TermsAndPrivacyView } from './components/TermsAndPrivacyView';
import { ComparePropertiesModal } from './components/ComparePropertiesModal';
import { CompareFloatingBar } from './components/CompareFloatingBar';
import { Building2, Heart, Sparkles, AlertCircle, Bell, X, Flame, Eye, ArrowRight } from 'lucide-react';

const MainContent: React.FC = () => {
  const { 
    properties, 
    activeTab, 
    filters, 
    favorites, 
    selectedProperty, 
    setSelectedProperty, 
    toastMessage, 
    richToast,
    dismissRichToast,
    isCompareModalOpen,
    setIsCompareModalOpen,
    t 
  } = useApp();

  // Filter properties logic
  const filteredProperties = properties.filter((p) => {
    // City filter
    if (filters.city !== 'all' && p.city !== filters.city) return false;
    
    // Type filter
    if (filters.type !== 'all' && p.type !== filters.type) return false;

    // Listing type filter
    if (filters.listingType !== 'all' && p.listingType !== filters.listingType) return false;

    // Price range
    if (p.price > filters.maxPrice) return false;

    // Area range
    if (p.area < filters.minArea) return false;

    // Search query match
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchCity = p.city.toLowerCase().includes(q);
      const matchDistrict = p.district.toLowerCase().includes(q);
      if (!matchTitle && !matchCity && !matchDistrict) return false;
    }

    return true;
  }).sort((a, b) => {
    if (filters.sortBy === 'price_asc') return a.price - b.price;
    if (filters.sortBy === 'price_desc') return b.price - a.price;
    if (filters.sortBy === 'ai_score') return b.aiMetrics.aiScore - a.aiMetrics.aiScore;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  // Favorites list
  const favoriteProperties = properties.filter((p) => favorites.includes(p.id));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors selection:bg-emerald-500 selection:text-white">
      
      {/* Top Header */}
      <Header />

      {/* Standard Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-20 inset-x-4 z-50 max-w-md mx-auto bg-slate-900/95 text-white px-4 py-3 rounded-2xl border border-emerald-500/50 shadow-2xl flex items-center gap-3 backdrop-blur-md animate-slide-down">
          <Sparkles className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="text-xs font-bold flex-1">{toastMessage}</span>
        </div>
      )}

      {/* Rich Match Notification Toast Banner (Buyer Request Match Alert) */}
      {richToast && (
        <div className="fixed top-20 inset-x-4 z-50 max-w-lg mx-auto bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/90 text-white p-4 sm:p-5 rounded-3xl border-2 border-amber-400/80 shadow-2xl shadow-amber-500/20 backdrop-blur-2xl space-y-3 animate-slide-down">
          
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/40 relative">
                <Bell className="w-5 h-5 animate-bounce" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-ping" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-black text-xs sm:text-sm text-amber-300">
                    {richToast.title || 'تنبيه مطابقة جديد!'}
                  </h4>
                  {richToast.matchPercentage && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-black flex items-center gap-1">
                      <Flame className="w-3 h-3 text-amber-400" />
                      <span>{richToast.matchPercentage}% مطابقة</span>
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-medium text-slate-300 mt-0.5 leading-relaxed">
                  {richToast.message}
                </p>
              </div>
            </div>

            <button
              onClick={dismissRichToast}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action button if matched property is present */}
          {richToast.matchedProperty && (
            <div className="flex items-center gap-2 pt-1 border-t border-slate-800/80">
              <button
                onClick={() => {
                  if (richToast.matchedProperty) {
                    setSelectedProperty(richToast.matchedProperty);
                    dismissRichToast();
                  }
                }}
                className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4 stroke-[2.5]" />
                <span>{richToast.actionLabel || 'عرض العقار المطابق'}</span>
              </button>
            </div>
          )}

        </div>
      )}

      {/* Main Container Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* HOME VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-6 pb-20">
            
            {/* Search Bar & Category Filter */}
            <div className="space-y-3">
              <SearchBar />
              <CategoryFilter />
            </div>

            {/* Results Counter Bar */}
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Building2 className="w-4 h-4 text-emerald-500" />
                عرض {filteredProperties.length} عقار متاح
              </span>
              <span>مُصنفة ومقيمة بالذكاء الاصطناعي</span>
            </div>

            {/* Property Cards Grid */}
            {filteredProperties.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-8 space-y-3">
                <AlertCircle className="w-12 h-12 text-slate-400 mx-auto" />
                <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200">
                  لم نجد عقارات تطابق خيارات الفلترة الحالية
                </h3>
                <p className="text-xs text-slate-500">
                  جرب توسيع نطاق السعر أو اختيار مدينة أو نوع عقار آخر
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}

          </div>
        )}

        {/* AI SMART SEARCH VIEW (مطابقة العروض والطلبات) */}
        {activeTab === 'smart_search' && <AISmartSearch />}

        {/* MAP VIEW */}
        {activeTab === 'map' && (
          <div className="pb-20">
            <MapWrapper 
              properties={properties} 
              onSelectProperty={(p) => setSelectedProperty(p)} 
            />
          </div>
        )}

        {/* ADD LISTING VIEW */}
        {activeTab === 'add' && <AddPropertyModal />}

        {/* FAVORITES VIEW */}
        {activeTab === 'favorites' && (
          <div className="max-w-5xl mx-auto space-y-6 pb-20">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 flex items-center gap-3">
              <Heart className="w-6 h-6 text-rose-500 fill-current" />
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {t('savedProperties')} ({favoriteProperties.length})
                </h2>
                <p className="text-xs text-slate-500">
                  قائمة العقارات والمشاريع التي قمت بحفظها للمراجعة والتواصل
                </p>
              </div>
            </div>

            {favoriteProperties.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 space-y-2">
                <Heart className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="font-bold text-slate-600 dark:text-slate-300 text-sm">
                  {t('noFavorites')}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteProperties.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* STATISTICS VIEW */}
        {activeTab === 'statistics' && <MarketStatsView />}

        {/* PROFILE VIEW */}
        {activeTab === 'profile' && <ProfileView />}

        {/* DECK BUILDER VIEW */}
        {activeTab === 'deck_builder' && <DeckBuilder />}

        {/* ALHKMY STORE VIEW */}
        {activeTab === 'alhkmy_store' && <AlhkmyStoreView />}

        {/* SAUDI OFFICIAL SERVICES VIEW */}
        {activeTab === 'saudi_services' && <SaudiOfficialServicesView />}

        {/* ADMIN DASHBOARD VIEW */}
        {activeTab === 'dashboard' && <AdminDashboardView />}

        {/* TERMS AND CONDITIONS VIEW */}
        {activeTab === 'terms' && <TermsAndPrivacyView initialTab="terms" />}

        {/* PRIVACY POLICY VIEW */}
        {activeTab === 'privacy' && <TermsAndPrivacyView initialTab="privacy" />}

      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <PropertyDetailView
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}

      {/* AI Assistant Chat Modal */}
      <AIAssistantModal />

      {/* Subscription Modal */}
      <SubscriptionModal />

      {/* Feedback Modal */}
      <FeedbackModal />

      {/* Compare Floating Bar & Modal */}
      <CompareFloatingBar />
      {isCompareModalOpen && (
        <ComparePropertiesModal onClose={() => setIsCompareModalOpen(false)} />
      )}

      {/* Side Navigation Drawer */}
      <Sidebar />

      {/* Bottom Nav Bar */}
      <BottomNav />

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
