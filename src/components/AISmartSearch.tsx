import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Property, PropertyType, ListingType, SavedBuyerProfile } from '../types';
import { MOCK_REQUESTS, PropertyRequest } from '../data/mockRequests';
import { PropertyCard } from './PropertyCard';
import { CITIES } from '../data/mockProperties';
import { 
  Sparkles, Search, Sliders, CheckCircle2, XCircle, ChevronDown, 
  Building2, Home, MapPin, DollarSign, Maximize2, ShieldCheck, 
  Compass, Check, Phone, MessageSquare, ArrowRight, RefreshCw, Flame, UserCheck, Filter,
  Bell, BookmarkCheck, Save, Zap, ArrowLeftRight, Columns, Scale, Star, X, Bed, Bath,
  ExternalLink, TrendingUp, Plus, Trash2, Eye, CheckCircle
} from 'lucide-react';

interface MatchedPropertyResult {
  property: Property;
  matchPercentage: number;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
}

interface MatchedRequestResult {
  request: PropertyRequest;
  matchPercentage: number;
  matchedCriteria: string[];
  unmatchedCriteria: string[];
}

export const AISmartSearch: React.FC = () => {
  const { 
    properties, 
    setSelectedProperty, 
    savedBuyerProfile, 
    setSavedBuyerProfile, 
    triggerMatchNotificationDemo, 
    showToast, 
    t 
  } = useApp();

  // Mode state: 'offers' (عرض - عقارات للبيع والايجار) or 'requests' (طلب - طلبات الشراء والايجار)
  const [searchMode, setSearchMode] = useState<'offers' | 'requests'>('offers');

  // Side-by-Side Property Comparison State
  const [comparePropertyIds, setComparePropertyIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Toggle Property for Side-by-Side Comparison
  const toggleCompareProperty = (id: string) => {
    setComparePropertyIds((prev) => {
      if (prev.includes(id)) {
        const filtered = prev.filter((item) => item !== id);
        showToast('تم إزالة العقار من المقارنة الجانبية');
        return filtered;
      }
      if (prev.length >= 2) {
        showToast('تم تحديث المقارنة الجانبية باختيار العقار الجديد');
        return [prev[1], id];
      }
      showToast('✨ تم إضافة العقار للمقارنة الجانبية');
      return [...prev, id];
    });
  };

  // Auto compare top 2 matched properties
  const handleAutoCompareTopTwo = () => {
    if (matchedOffers.length < 2) {
      showToast('يلزم وجود عقارين على الأقل في النتائج للبدء بالمقارنة الجانبية');
      return;
    }
    const top1 = matchedOffers[0].property.id;
    const top2 = matchedOffers[1].property.id;
    setComparePropertyIds([top1, top2]);
    setIsCompareModalOpen(true);
    showToast('⚖️ تم فتح جدول المقارنة الجانبية لأعلى عقارين مطابقين!');
  };

  // Search Criteria Form State
  const [purpose, setPurpose] = useState<ListingType>(savedBuyerProfile.purpose || 'sale');
  const [propertyType, setPropertyType] = useState<PropertyType | 'all'>(savedBuyerProfile.propertyType || 'all');
  const [minPrice, setMinPrice] = useState<string>('500000');
  const [maxPrice, setMaxPrice] = useState<string>(savedBuyerProfile.maxBudget ? String(savedBuyerProfile.maxBudget) : '2000000');
  const [minArea, setMinArea] = useState<string>(savedBuyerProfile.minArea ? String(savedBuyerProfile.minArea) : '100');
  const [maxArea, setMaxArea] = useState<string>('500');
  const [minRooms, setMinRooms] = useState<number>(savedBuyerProfile.minRooms || 1);
  const [selectedCity, setSelectedCity] = useState<string>(savedBuyerProfile.city || 'الرياض');
  const [selectedDistrict, setSelectedDistrict] = useState<string>(savedBuyerProfile.district || 'all');
  const [finishingLevel, setFinishingLevel] = useState<string>('أي تشطيب');

  // Save current criteria as Buyer Request profile
  const handleSaveBuyerProfile = () => {
    const updatedProfile: SavedBuyerProfile = {
      id: `req-profile-${Date.now()}`,
      title: `طلب ${propertyType === 'all' ? 'عقار' : propertyType === 'apartment' ? 'شقة' : 'فيلا'} في ${selectedCity}`,
      purpose,
      propertyType,
      city: selectedCity,
      district: selectedDistrict,
      maxBudget: parseFloat(maxPrice) || 2000000,
      minArea: parseFloat(minArea) || 100,
      minRooms,
      requiredFeatures: selectedFeatures,
      notificationsEnabled: true,
      createdAt: new Date().toISOString().split('T')[0]
    };

    setSavedBuyerProfile(updatedProfile);
    showToast('✨ تم حفظ ملف طلب الشراء بنجاح وتفعيل تنبيهات التوست المباشرة عند إدراج أي عقار مطابق!');
  };

  // Toggle notification toggle in profile
  const toggleNotifications = () => {
    setSavedBuyerProfile((prev) => {
      const updated = { ...prev, notificationsEnabled: !prev.notificationsEnabled };
      showToast(updated.notificationsEnabled ? '🔔 تم تفعيل إشعارات المطابقة المباشرة' : '🔕 تم إيقاف إشعارات المطابقة');
      return updated;
    });
  };

  // Selected Amenities Chips
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'مسجد', 'مدارس', 'سوبرماركت'
  ]);

  // Selected Features Chips
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'موقف سيارة', 'مصعد'
  ]);

  // Results Trigger State
  const [hasSearched, setHasSearched] = useState<boolean>(true);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  // Available Amenities list from screenshots
  const ALL_SERVICES = [
    'مسجد', 'مدارس', 'مستشفى', 'سوبرماركت', 'مول', 
    'صيدلية', 'حدائق', 'نادي رياضي', 'كورنيش', 'أمن', 'طريق رئيسي'
  ];

  // Available Features list from screenshots
  const ALL_FEATURES = [
    'مسبح', 'مجلس مستقل', 'غرفة سائق', 'غرفة خادمة', 'مطبخ راكب', 
    'حديقة', 'موقف سيارة', 'موقف سيارتين', 'موقف 3 سيارات', 'مصعد', 
    'تراس', 'مفروش', 'مفروش جزئياً'
  ];

  // Available Finishing Levels
  const FINISHING_LEVELS = [
    'أي تشطيب', 'سوبر لوكس', 'لوكس', 'عادي', 'نظام عظم'
  ];

  // Property types list with labels
  const PROPERTY_TYPES: { id: PropertyType | 'all'; label: string }[] = [
    { id: 'all', label: 'الكل' },
    { id: 'apartment', label: 'شقة' },
    { id: 'villa', label: 'فيلا' },
    { id: 'land', label: 'أرض' },
    { id: 'chalet', label: 'دوبلكس' },
    { id: 'commercial', label: 'استوديو' },
    { id: 'office', label: 'مكتب' },
  ];

  // Toggle Services pill selector
  const toggleService = (service: string) => {
    setSelectedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

  // Toggle Features pill selector
  const toggleFeature = (feature: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feature)
        ? prev.filter((f) => f !== feature)
        : [...prev, feature]
    );
  };

  // Calculate Matches for Offers (العروض)
  const matchedOffers = useMemo(() => {
    const numMinPrice = parseFloat(minPrice) || 0;
    const numMaxPrice = parseFloat(maxPrice) || Infinity;
    const numMinArea = parseFloat(minArea) || 0;
    const numMaxArea = parseFloat(maxArea) || Infinity;

    return properties.map((prop): MatchedPropertyResult => {
      let scoreWeight = 0;
      let maxScoreWeight = 100;
      const matched: string[] = [];
      const unmatched: string[] = [];

      // 1. Purpose match (20 points)
      if (prop.listingType === purpose) {
        scoreWeight += 20;
        matched.push(`الغرض مطبق: ${purpose === 'sale' ? 'شراء' : 'إيجار'}`);
      } else {
        unmatched.push(`الغرض مختلف: المطلوب ${purpose === 'sale' ? 'شراء' : 'إيجار'}`);
      }

      // 2. Property Type match (20 points)
      if (propertyType === 'all' || prop.type === propertyType) {
        scoreWeight += 20;
        matched.push(`نوع العقار مطبق`);
      } else {
        unmatched.push(`النوع غير مطبق`);
      }

      // 3. Price match (20 points)
      if (prop.price >= numMinPrice && prop.price <= numMaxPrice) {
        scoreWeight += 20;
        matched.push(`السعر ضمن الميزانية (${new Intl.NumberFormat('ar-SA').format(prop.price)} ر.س)`);
      } else if (prop.price < numMinPrice) {
        scoreWeight += 12;
        matched.push(`السعر أقل من الحد الأدنى للميزانية`);
      } else {
        const excess = prop.price - numMaxPrice;
        if (excess <= numMaxPrice * 0.15) {
          scoreWeight += 10;
          unmatched.push(`السعر أعلى بفارق بسيط عن الميزانية`);
        } else {
          unmatched.push(`السعر يتجاوز الميزانية القصوى`);
        }
      }

      // 4. City & District match (15 points)
      if (selectedCity === 'all' || prop.city === selectedCity) {
        if (selectedDistrict === 'all' || prop.district === selectedDistrict) {
          scoreWeight += 15;
          matched.push(`الموقع مطبق: ${prop.city} - حي ${prop.district}`);
        } else {
          scoreWeight += 10;
          matched.push(`المدينة مطبقة (${prop.city})`);
        }
      } else {
        unmatched.push(`الموقع في مدينة أخرى (${prop.city})`);
      }

      // 5. Area & Rooms match (10 points)
      if (prop.area >= numMinArea && prop.area <= numMaxArea && prop.rooms >= minRooms) {
        scoreWeight += 10;
        matched.push(`المساحة والغرف مطابقة (${prop.area} م² - ${prop.rooms} غرف)`);
      } else {
        unmatched.push(`تفاصيل المساحة أو عدد الغرف مختلفة`);
      }

      // 6. Requested Features match (15 points)
      if (selectedFeatures.length > 0) {
        const matchedFeats = selectedFeatures.filter((f) =>
          prop.features.some((pf) => pf.includes(f) || f.includes(pf))
        );
        const featRatio = matchedFeats.length / selectedFeatures.length;
        scoreWeight += Math.round(featRatio * 15);

        if (matchedFeats.length > 0) {
          matched.push(`المميزات المتوفرة: ${matchedFeats.join('، ')}`);
        }
        if (matchedFeats.length < selectedFeatures.length) {
          const missing = selectedFeatures.filter((f) => !matchedFeats.includes(f));
          unmatched.push(`مميزات غير متوفرة: ${missing.join('، ')}`);
        }
      } else {
        scoreWeight += 15;
      }

      const matchPercentage = Math.min(Math.max(Math.round((scoreWeight / maxScoreWeight) * 100), 45), 99);

      return {
        property: prop,
        matchPercentage,
        matchedCriteria: matched,
        unmatchedCriteria: unmatched
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [properties, purpose, propertyType, minPrice, maxPrice, minArea, maxArea, minRooms, selectedCity, selectedDistrict, selectedFeatures]);

  // Calculate Matches for Requests (الطلبات)
  const matchedRequests = useMemo(() => {
    const numMinPrice = parseFloat(minPrice) || 0;
    const numMaxPrice = parseFloat(maxPrice) || Infinity;

    return MOCK_REQUESTS.map((req): MatchedRequestResult => {
      let scoreWeight = 0;
      const matched: string[] = [];
      const unmatched: string[] = [];

      // 1. Purpose match (25 pts)
      if (req.purpose === purpose) {
        scoreWeight += 25;
        matched.push(`الطلب يرغب بـ ${purpose === 'sale' ? 'الشراء' : 'الإيجار'}`);
      } else {
        unmatched.push(`الطلب يبحث عن ${req.purpose === 'sale' ? 'شراء' : 'إيجار'}`);
      }

      // 2. Property Type match (25 pts)
      if (propertyType === 'all' || req.propertyType === propertyType) {
        scoreWeight += 25;
        matched.push(`نوع العقار مطلوب من العميل`);
      } else {
        unmatched.push(`نوع العقار مختلف عن طلب العميل`);
      }

      // 3. City match (20 pts)
      if (req.targetCity === selectedCity) {
        scoreWeight += 20;
        matched.push(`المدينة مطابقة (${req.targetCity})`);
      } else {
        unmatched.push(`العميل يبحث في ${req.targetCity}`);
      }

      // 4. Budget overlap (20 pts)
      if (req.maxBudget >= numMinPrice && req.minBudget <= numMaxPrice) {
        scoreWeight += 20;
        matched.push(`ميزانية العميل متوافقة (${new Intl.NumberFormat('ar-SA').format(req.maxBudget)} ر.س)`);
      } else {
        unmatched.push(`ميزانية العميل خارج نطاق السعر المحدد`);
      }

      // 5. Features match (10 pts)
      if (selectedFeatures.length > 0) {
        const reqFeats = req.requiredFeatures.filter((f) => selectedFeatures.includes(f));
        scoreWeight += Math.min(reqFeats.length * 3, 10);
        if (reqFeats.length > 0) {
          matched.push(`طلبات متميزة مطابقة: ${reqFeats.join('، ')}`);
        }
      } else {
        scoreWeight += 10;
      }

      const matchPercentage = Math.min(Math.max(Math.round(scoreWeight), 50), 98);

      return {
        request: req,
        matchPercentage,
        matchedCriteria: matched,
        unmatchedCriteria: unmatched
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [purpose, propertyType, minPrice, maxPrice, selectedCity, selectedFeatures]);

  const handleExecuteSearch = () => {
    setIsSearching(true);
    setTimeout(() => {
      setIsSearching(false);
      setHasSearched(true);
      // Smooth scroll to results section
      const resElem = document.getElementById('search-results-section');
      if (resElem) {
        resElem.scrollIntoView({ behavior: 'smooth' });
      }
    }, 400);
  };

  return (
    <div className="space-y-6 pb-24">
      
      {/* Golden Header Banner matching screenshots */}
      <div className="relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-slate-950 shadow-2xl border border-amber-400/40">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-amber-300/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 bg-yellow-200/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 text-xs font-black border border-amber-400/30 shadow-lg">
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin-slow" />
            <span>ذكاء اصطناعي موجه 2.0</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            البحث العقاري الذكي
          </h1>
          
          <p className="text-xs sm:text-sm font-bold text-slate-900/90 leading-relaxed">
            أدخل متطلباتك ونطابقها مع أفضل العروض والطلبات العقارية في السوق بنسب دقيقة ومحدثة فورياً.
          </p>
        </div>
      </div>

      {/* Saved Buyer Profile Notification Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/80 rounded-3xl p-5 border border-amber-500/40 shadow-xl space-y-4 text-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-400/30">
              <BookmarkCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-sm text-amber-300">
                  ملف طلب الشراء المحفوظ للتنبيهات المباشرة
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold border border-amber-400/30">
                  نشط
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium mt-0.5">
                {savedBuyerProfile.title} • {savedBuyerProfile.city} • الميزانية حتى {new Intl.NumberFormat('ar-SA').format(savedBuyerProfile.maxBudget)} ر.س
              </p>
            </div>
          </div>

          {/* Toggle Live Notifications Button */}
          <button
            type="button"
            onClick={toggleNotifications}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 border ${
              savedBuyerProfile.notificationsEnabled
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-md'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            <Bell className={`w-4 h-4 ${savedBuyerProfile.notificationsEnabled ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span>{savedBuyerProfile.notificationsEnabled ? 'تنبيهات التوست مفعلة' : 'التنبيهات معطلة'}</span>
          </button>
        </div>

        {/* Profile Controls Row */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-800">
          <button
            type="button"
            onClick={handleSaveBuyerProfile}
            className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-amber-400/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>حفظ الشروط الحالية كملف طلب للأنشطة والتنبيهات</span>
          </button>

          <button
            type="button"
            onClick={triggerMatchNotificationDemo}
            className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-300"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>🔔 محاكاة وصول عرض مطابق (إشعار توست)</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs (واجهتين: عرض وطلب) */}
      <div className="bg-slate-900/90 dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-800 shadow-xl flex items-center gap-2">
        <button
          onClick={() => setSearchMode('offers')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            searchMode === 'offers'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>واجهة العروض (البحث في العقارات المتاحة)</span>
        </button>

        <button
          onClick={() => setSearchMode('requests')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 ${
            searchMode === 'requests'
              ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400/40'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>واجهة الطلبات (البحث في طلبات المشترين)</span>
        </button>
      </div>

      {/* Interactive Form Panel (Dark luxury style matching screenshots) */}
      <div className="bg-slate-900/95 dark:bg-slate-900/95 rounded-3xl p-5 sm:p-7 border border-slate-800/90 shadow-2xl space-y-6 text-slate-100">
        
        {/* 1. الغرض من العقار */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <Home className="w-4 h-4 text-amber-400" />
            <span>الغرض من العقار</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPurpose('sale')}
              className={`py-3 px-4 rounded-2xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 border ${
                purpose === 'sale'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
            >
              <span>🏠 شراء</span>
            </button>
            <button
              type="button"
              onClick={() => setPurpose('rent')}
              className={`py-3 px-4 rounded-2xl text-xs font-extrabold transition-all cursor-pointer flex items-center justify-center gap-2 border ${
                purpose === 'rent'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                  : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
            >
              <span>🔑 إيجار</span>
            </button>
          </div>
        </div>

        {/* 2. نوع العقار */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <Building2 className="w-4 h-4 text-amber-400" />
            <span>نوع العقار</span>
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {PROPERTY_TYPES.map((pt) => (
              <button
                key={pt.id}
                type="button"
                onClick={() => setPropertyType(pt.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  propertyType === pt.id
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md font-black'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700/80 hover:bg-slate-800'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. الميزانية (ر.س) */}
        <div className="space-y-2.5">
          <label className="flex items-center justify-between text-xs font-black text-amber-400">
            <span className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-amber-400" />
              <span>الميزانية (ر.س)</span>
            </span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block mb-1">الحد الأدنى</span>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="500,000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block mb-1">الحد الأقصى</span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="2,000,000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          </div>
        </div>

        {/* 4. المساحة والغرف */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <Maximize2 className="w-4 h-4 text-amber-400" />
            <span>المساحة والغرف</span>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block mb-1">المساحة من (م²)</span>
              <input
                type="number"
                value={minArea}
                onChange={(e) => setMinArea(e.target.value)}
                placeholder="100"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block mb-1">المساحة إلى (م²)</span>
              <input
                type="number"
                value={maxArea}
                onChange={(e) => setMaxArea(e.target.value)}
                placeholder="500"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50"
              />
            </div>
          </div>

          <div>
            <span className="text-[10px] text-slate-400 font-bold block mb-1.5">عدد الغرف (الحد الأدنى)</span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {[1, 2, 3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setMinRooms(num)}
                  className={`flex-1 min-w-[42px] py-2 rounded-xl text-xs font-black transition-all border ${
                    minRooms === num
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                      : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                  }`}
                >
                  {num === 6 ? '6+' : num}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 5. الموقع المفضل */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>الموقع المفضل</span>
          </label>
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="w-full px-3.5 py-3 rounded-2xl bg-slate-800/80 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50 cursor-pointer"
          >
            {CITIES.map((c) => (
              <option key={c.id} value={c.nameAr} className="bg-slate-900 text-white">
                أحد أحياء {c.nameAr}
              </option>
            ))}
          </select>
        </div>

        {/* 6. مستوى التشطيب */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>مستوى التشطيب</span>
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {FINISHING_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setFinishingLevel(level)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  finishingLevel === level
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md font-black'
                    : 'bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* 7. الخدمات المطلوبة */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <Sliders className="w-4 h-4 text-amber-400" />
            <span>الخدمات المطلوبة</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_SERVICES.map((srv) => {
              const isSelected = selectedServices.includes(srv);
              return (
                <button
                  key={srv}
                  type="button"
                  onClick={() => toggleService(srv)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/90 text-slate-950 border-amber-400 shadow-md font-extrabold'
                      : 'bg-slate-800/60 text-slate-300 border-slate-700/80 hover:bg-slate-800'
                  }`}
                >
                  {srv}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8. المميزات المطلوبة */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-xs font-black text-amber-400">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>المميزات المطلوبة</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_FEATURES.map((feat) => {
              const isSelected = selectedFeatures.includes(feat);
              return (
                <button
                  key={feat}
                  type="button"
                  onClick={() => toggleFeature(feat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500/90 text-slate-950 border-amber-400 shadow-md font-extrabold'
                      : 'bg-slate-800/60 text-slate-300 border-slate-700/80 hover:bg-slate-800'
                  }`}
                >
                  {feat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Glowing Search CTA Button */}
        <div className="pt-3">
          <button
            onClick={handleExecuteSearch}
            disabled={isSearching}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 text-slate-950 font-black text-sm sm:text-base shadow-xl shadow-amber-500/30 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-300"
          >
            {isSearching ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>جاري الحساب ومطابقة الذكاء الاصطناعي...</span>
              </>
            ) : (
              <>
                <Search className="w-5 h-5 stroke-[3]" />
                <span>ابحث عن أفضل تطابق</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Results Section displaying Match Percentages (عرض نسبة التطابق) */}
      {hasSearched && (
        <div id="search-results-section" className="space-y-6 pt-4 animate-fade-in">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  {searchMode === 'offers' 
                    ? `أعلى العروض المتاحة مطابقةً لمتطلباتك (${matchedOffers.length})`
                    : `أعلى طلبات المشترين مطابقةً لعقارك (${matchedRequests.length})`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  مُرتبة تلقائياً حسب أعلى نسبة تطابق خوارزمية
                </p>
              </div>
            </div>
          </div>

          {/* MODE 1: OFFERS MATCH RESULTS (عرض) */}
          {searchMode === 'offers' && (
            <div className="space-y-6">

              {/* Side-by-Side Comparison Toolbar */}
              {matchedOffers.length >= 2 && (
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-4 border border-indigo-500/30 shadow-xl flex flex-wrap items-center justify-between gap-3 text-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <ArrowLeftRight className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-2">
                        <span>ميزة المقارنة الجانبية (Side-by-side)</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-400/30">
                          {comparePropertyIds.length} / 2 عقارات محددة
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-300">
                        قارن خصائص وأسعار ومؤشرات التقييم الذكي لعقارين جنباً إلى جنب في جدول واحد
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleAutoCompareTopTwo}
                      className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer border border-amber-300"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>مقارنة أعلى عرضين تلقائياً</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (comparePropertyIds.length === 0 && matchedOffers.length >= 2) {
                          setComparePropertyIds([matchedOffers[0].property.id, matchedOffers[1].property.id]);
                        }
                        setIsCompareModalOpen(true);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Columns className="w-4 h-4 text-emerald-400" />
                      <span>فتح جدول المقارنة</span>
                    </button>
                  </div>
                </div>
              )}

              {matchedOffers.length === 0 ? (
                <div className="p-12 text-center bg-slate-900/60 rounded-3xl border border-slate-800">
                  <XCircle className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-300">لم يتم العثور على عروض مطابقة للشروط الحالية</p>
                  <p className="text-xs text-slate-500 mt-1">جرب توسيع نطاق الميزانية أو تقليل الشروط الخاصة</p>
                </div>
              ) : (
                matchedOffers.map(({ property, matchPercentage, matchedCriteria, unmatchedCriteria }) => {
                  const isSelectedForCompare = comparePropertyIds.includes(property.id);

                  return (
                    <div 
                      key={property.id} 
                      className={`relative bg-white dark:bg-slate-900 rounded-3xl p-5 border shadow-xl transition-all space-y-4 ${
                        isSelectedForCompare
                          ? 'border-amber-400 ring-2 ring-amber-400/20 bg-amber-500/5 dark:bg-slate-900'
                          : 'border-slate-200 dark:border-slate-800 hover:border-amber-500/50'
                      }`}
                    >
                      
                      {/* Top Row: Match Score Badge & Title & Compare CTA */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-4">
                        
                        {/* Radial Match Score Pill */}
                        <div className="flex items-center gap-2">
                          <div className={`px-4 py-2 rounded-2xl text-xs font-black shadow-lg flex items-center gap-1.5 border ${
                            matchPercentage >= 85
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 ring-2 ring-emerald-500/20'
                              : matchPercentage >= 70
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}>
                            <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                            <span className="text-sm font-black">{matchPercentage}%</span>
                            <span className="text-[11px] font-bold">نسبة التطابق</span>
                          </div>

                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                            {matchPercentage >= 90 ? 'تطابق ممتازة جداً' : matchPercentage >= 75 ? 'تطابق قوي' : 'تطابق متوسط'}
                          </span>
                        </div>

                        {/* AI Price Badge & Side-by-Side Add Toggle */}
                        <div className="flex items-center gap-2">
                          <div className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold">
                            تقييم الذكاء: <span className="text-amber-500 font-extrabold">{property.aiMetrics.aiScore}/10</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleCompareProperty(property.id)}
                            className={`py-1.5 px-3 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 border cursor-pointer ${
                              isSelectedForCompare
                                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-amber-500/10 hover:text-amber-500 hover:border-amber-500/30'
                            }`}
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5" />
                            <span>{isSelectedForCompare ? '✓ مضاف للمقارنة' : '+ قارن العقار'}</span>
                          </button>
                        </div>

                      </div>

                      {/* Matched Criteria Breakdown Box */}
                      <div className="bg-slate-50 dark:bg-slate-950/70 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-800/80 space-y-2 text-xs">
                        <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span>تحليل التطابق بالتفصيل:</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {matchedCriteria.map((m, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                              <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" />
                              <span className="line-clamp-1">{m}</span>
                            </div>
                          ))}
                          {unmatchedCriteria.map((u, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-slate-400 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shrink-0" />
                              <span className="line-clamp-1">{u}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Property Card Sub-View */}
                      <PropertyCard property={property} />

                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* MODE 2: REQUESTS MATCH RESULTS (طلب) */}
          {searchMode === 'requests' && (
            <div className="space-y-4">
              {matchedRequests.map(({ request, matchPercentage, matchedCriteria, unmatchedCriteria }) => (
                <div 
                  key={request.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4"
                >
                  
                  {/* Top Header Row with Match Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                    
                    <div className="flex items-center gap-3">
                      <img 
                        src={request.clientAvatar} 
                        alt={request.clientName} 
                        className="w-12 h-12 rounded-2xl object-cover border-2 border-amber-400 shadow-md" 
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                            {request.clientName}
                          </h4>
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[10px] font-black border border-amber-400/30">
                            {request.clientType === 'investor' ? 'مستثمر جاد' : request.clientType === 'buyer' ? 'مشتري جاد' : 'مستأجر'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          تاريخ الطلب: {request.createdAt} • المستهدف: {request.targetCity} ({request.targetDistricts.join('، ')})
                        </p>
                      </div>
                    </div>

                    {/* Match Score Badge */}
                    <div className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3.5 py-1.5 rounded-2xl text-xs font-black shadow-lg">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-sm font-black">{matchPercentage}%</span>
                      <span>نسبة التطابق</span>
                    </div>

                  </div>

                  {/* Request Summary & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-950/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 text-xs font-bold">
                    <div>
                      <span className="text-slate-400 block text-[10px]">الميزانية المرصودة</span>
                      <span className="text-emerald-500 font-extrabold text-sm">
                        حتى {new Intl.NumberFormat('ar-SA').format(request.maxBudget)} ر.س
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">نوع العقار والغرض</span>
                      <span className="text-slate-200">
                        {request.propertyType === 'apartment' ? 'شقة' : request.propertyType === 'villa' ? 'فيلا' : 'عقار'} ({request.purpose === 'sale' ? 'شراء' : 'إيجار'})
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">المواصفات المطلوبة</span>
                      <span className="text-slate-200">
                        {request.minRooms} غرف على الأقل • {request.minArea} م² • {request.finishingLevel}
                      </span>
                    </div>
                  </div>

                  {/* Client Notes */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-200 dark:border-slate-700/60 font-medium italic">
                    "{request.notes}"
                  </p>

                  {/* Criteria Breakdown */}
                  <div className="space-y-1.5 text-xs">
                    <span className="font-bold text-slate-400 block">نقاط المطابقة مع طلب العميل:</span>
                    <div className="flex flex-wrap gap-2">
                      {matchedCriteria.map((m, i) => (
                        <span key={i} className="px-2.5 py-1 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold">
                          ✓ {m}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <a
                      href={`https://wa.me/${request.whatsapp}?text=${encodeURIComponent(`أهلاً ${request.clientName}، لدي عقار مطابق لطلبك الموثق برقم ${request.id}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>تواصل واتساب مع صاحب الطلب</span>
                    </a>
                    <a
                      href={`tel:${request.phone}`}
                      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all"
                    >
                      <Phone className="w-4 h-4" />
                      <span>اتصال</span>
                    </a>
                  </div>

                </div>
              ))}
            </div>
          )}

        </div>
      )}

      {/* SIDE-BY-SIDE PROPERTY COMPARISON MODAL */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in dir-rtl">
          
          <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-auto max-h-[92vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <ArrowLeftRight className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base sm:text-lg text-white flex items-center gap-2">
                    <span>جدول المقارنة الجانبية الشاملة (Side-by-side)</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-black border border-amber-400/30">
                      مقارنة ذكية
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300">
                    مقارنة تفصيلية بين خصائص العقارين، الأسعار، المساحات، والتقييم الاستثماري الذكي
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="إغلاق المقارنة"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content - Scrollable Table */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
              
              {(() => {
                const list = matchedOffers.length > 0 ? matchedOffers.map(m => m.property) : properties;
                
                let pA = list.find(p => p.id === comparePropertyIds[0]);
                let pB = list.find(p => p.id === comparePropertyIds[1]);

                if (!pA) pA = list[0];
                if (!pB) pB = list.find(p => p.id !== pA?.id) || list[1] || list[0];

                const formatNum = (val: number) => new Intl.NumberFormat('ar-SA').format(val);

                const pA_pricePerM = pA.aiMetrics?.pricePerMeter || Math.round(pA.price / (pA.area || 1));
                const pB_pricePerM = pB.aiMetrics?.pricePerMeter || Math.round(pB.price / (pB.area || 1));

                const pA_match = matchedOffers.find(m => m.property.id === pA?.id)?.matchPercentage || 92;
                const pB_match = matchedOffers.find(m => m.property.id === pB?.id)?.matchPercentage || 88;

                return (
                  <div className="space-y-6">

                    {/* Property Swapper Dropdowns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                      
                      {/* Select Property A */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-black text-amber-500 block">العقار الأول (A):</label>
                        <select
                          value={pA.id}
                          onChange={(e) => setComparePropertyIds([e.target.value, pB.id])}
                          className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                        >
                          {list.map((p) => (
                            <option key={p.id} value={p.id} disabled={p.id === pB.id}>
                              {p.title} - ({formatNum(p.price)} ر.س) - {p.city}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Select Property B */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-black text-emerald-500 block">العقار الثاني (B):</label>
                        <select
                          value={pB.id}
                          onChange={(e) => setComparePropertyIds([pA.id, e.target.value])}
                          className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                        >
                          {list.map((p) => (
                            <option key={p.id} value={p.id} disabled={p.id === pA.id}>
                              {p.title} - ({formatNum(p.price)} ر.س) - {p.city}
                            </option>
                          ))}
                        </select>
                      </div>

                    </div>

                    {/* SIDE-BY-SIDE MATRIX TABLE */}
                    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg">
                      <table className="w-full text-right text-xs">
                        
                        {/* Table Header: Property Cards */}
                        <thead>
                          <tr className="bg-slate-900 text-white border-b border-slate-800">
                            <th className="p-4 w-1/4 font-extrabold text-amber-400">
                              معيار المقارنة
                            </th>
                            <th className="p-4 w-3/8 font-extrabold text-amber-300 border-r border-slate-800">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[10px] ml-1">A</span>
                              {pA.title}
                            </th>
                            <th className="p-4 w-3/8 font-extrabold text-emerald-400 border-r border-slate-800">
                              <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] ml-1">B</span>
                              {pB.title}
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                          
                          {/* Row 1: Photos & Detail Action */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              معاينة العقار
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800">
                              <div className="space-y-2">
                                <img src={pA.images[0]} alt={pA.title} className="w-full h-32 object-cover rounded-xl shadow-md border border-slate-200 dark:border-slate-700" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProperty(pA);
                                    setIsCompareModalOpen(false);
                                  }}
                                  className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>عرض تفاصيل العقار A</span>
                                </button>
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800">
                              <div className="space-y-2">
                                <img src={pB.images[0]} alt={pB.title} className="w-full h-32 object-cover rounded-xl shadow-md border border-slate-200 dark:border-slate-700" />
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedProperty(pB);
                                    setIsCompareModalOpen(false);
                                  }}
                                  className="w-full py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>عرض تفاصيل العقار B</span>
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Row 2: Price (السعر الإجمالي) */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950/50">
                              💰 السعر الإجمالي
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-extrabold text-sm text-slate-900 dark:text-white">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{formatNum(pA.price)} ر.س</span>
                                {pA.price < pB.price && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                                    🟢 الأوفر سعراً (وفر {formatNum(pB.price - pA.price)} ر.س)
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-extrabold text-sm text-slate-900 dark:text-white">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{formatNum(pB.price)} ر.س</span>
                                {pB.price < pA.price && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                                    🟢 الأوفر سعراً (وفر {formatNum(pA.price - pB.price)} ر.س)
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Row 3: Total Area (المساحة) */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950/50">
                              📐 المساحة الإجمالية
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{pA.area} م²</span>
                                {pA.area > pB.area && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-black border border-amber-500/30">
                                    📐 مساحة أكبر (+{pA.area - pB.area} م²)
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{pB.area} م²</span>
                                {pB.area > pA.area && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-black border border-amber-500/30">
                                    📐 مساحة أكبر (+{pB.area - pA.area} م²)
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Row 4: Price per m² (سعر المتر المربع) */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950/50">
                              📊 سعر المتر المربع
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{formatNum(pA_pricePerM)} ر.س / م²</span>
                                {pA_pricePerM < pB_pricePerM && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                                    🟢 سعر متر أفضل
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>{formatNum(pB_pricePerM)} ر.س / م²</span>
                                {pB_pricePerM < pA_pricePerM && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-black border border-emerald-500/30">
                                    🟢 سعر متر أفضل
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Row 5: AI Smart Valuation Score (التقييم الذكي AI) */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50 bg-amber-500/5 dark:bg-amber-950/20">
                            <td className="p-4 font-black text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-950/40">
                              🤖 التقييم الذكي AI
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-amber-500 text-sm flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                                  {pA.aiMetrics?.aiScore || 8.5} / 10
                                </span>
                                {pA.aiMetrics?.aiScore >= pB.aiMetrics?.aiScore && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black shadow-xs">
                                    ⭐ التقييم الأعلى
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-emerald-500 text-sm flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                                  {pB.aiMetrics?.aiScore || 8.5} / 10
                                </span>
                                {pB.aiMetrics?.aiScore > pA.aiMetrics?.aiScore && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black shadow-xs">
                                    ⭐ التقييم الأعلى
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Row 6: Match Percentage */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950/50">
                              🔥 نسبة المطابقة لطلبك
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black text-emerald-600 dark:text-emerald-400">
                              {pA_match}% تطابق
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black text-emerald-600 dark:text-emerald-400">
                              {pB_match}% تطابق
                            </td>
                          </tr>

                          {/* Row 7: Property Type & Purpose */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              نوع العقار والغرض
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-medium">
                              {pA.type === 'apartment' ? 'شقة' : pA.type === 'villa' ? 'فيلا' : 'عقار'} ({pA.listingType === 'sale' ? 'بيع' : 'إيجار'})
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-medium">
                              {pB.type === 'apartment' ? 'شقة' : pB.type === 'villa' ? 'فيلا' : 'عقار'} ({pB.listingType === 'sale' ? 'بيع' : 'إيجار'})
                            </td>
                          </tr>

                          {/* Row 8: City & District */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              📍 المدينة والحي
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              {pA.city} - حي {pA.district}
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              {pB.city} - حي {pB.district}
                            </td>
                          </tr>

                          {/* Row 9: Bedrooms & Bathrooms */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              🛏️ عدد الغرف والحمامات
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-medium">
                              {pA.rooms} غرف • {pA.bathrooms} حمامات
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-medium">
                              {pB.rooms} غرف • {pB.bathrooms} حمامات
                            </td>
                          </tr>

                          {/* Row 10: Market Price Comparison */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              🏷️ تقييم سعر السوق
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <span className={`px-2.5 py-1 rounded-lg text-[11px] ${
                                pA.aiMetrics?.marketComparison === 'below_market' 
                                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                                  : 'bg-teal-500/20 text-teal-600 dark:text-teal-400'
                              }`}>
                                {pA.aiMetrics?.marketComparison === 'below_market' ? 'أقل من سعر السوق (فرصة)' : 'سعر سوق عادل'}
                              </span>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-bold">
                              <span className={`px-2.5 py-1 rounded-lg text-[11px] ${
                                pB.aiMetrics?.marketComparison === 'below_market' 
                                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
                                  : 'bg-teal-500/20 text-teal-600 dark:text-teal-400'
                              }`}>
                                {pB.aiMetrics?.marketComparison === 'below_market' ? 'أقل من سعر السوق (فرصة)' : 'سعر سوق عادل'}
                              </span>
                            </td>
                          </tr>

                          {/* Row 11: Expected ROI */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              📈 العائد الاستثماري المتوقع
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black text-emerald-600 dark:text-emerald-400">
                              {pA.aiMetrics?.roiPercentage || 6.5}% سنوياً
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800 font-black text-emerald-600 dark:text-emerald-400">
                              {pB.aiMetrics?.roiPercentage || 6.0}% سنوياً
                            </td>
                          </tr>

                          {/* Row 12: Features Chips */}
                          <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            <td className="p-4 font-bold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/50">
                              ✨ المميزات والخدمات
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800">
                              <div className="flex flex-wrap gap-1">
                                {pA.features.map((f, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                                    ✓ {f}
                                  </span>
                                ))}
                              </div>
                            </td>
                            <td className="p-4 border-r border-slate-200 dark:border-slate-800">
                              <div className="flex flex-wrap gap-1">
                                {pB.features.map((f, i) => (
                                  <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                                    ✓ {f}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>

                        </tbody>
                      </table>
                    </div>

                    {/* AI Smart Comparison Synthesis Card */}
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-amber-500/30 text-white space-y-3 shadow-xl">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          <Sparkles className="w-5 h-5 animate-pulse" />
                        </div>
                        <h4 className="font-extrabold text-sm text-amber-300">
                          توصية المستشار العقاري الذكي بناءً على المقارنة الجانبية
                        </h4>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed font-medium">
                        {pA.price < pB.price
                          ? `يتفوق **العقار (A)** بالسعر الإجمالي الأوفر بفارق ${formatNum(pB.price - pA.price)} ر.س، بينما يمتاز **العقار (B)** بميزات إضافية أو مساحة تتناسب مع التقييم الاستثماري. ننصح باختيار العقار A إذا كانت الميزانية أولوية قصوى.`
                          : `يتفوق **العقار (B)** بالسعر الإجمالي الأوفر بفارق ${formatNum(pA.price - pB.price)} ر.س، بينما يمتاز **العقار (A)** بمساحة أكبر وتقييم ذكي أعلى (${pA.aiMetrics?.aiScore}/10). ننصح باختيار العقار A لراحة الاستخدام على المدى الطويل.`}
                      </p>
                    </div>

                  </div>
                );
              })()}

            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(false)}
                className="py-2.5 px-6 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all cursor-pointer"
              >
                إغلاق المقارنة
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
