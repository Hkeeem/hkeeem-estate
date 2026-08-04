import React, { useState } from 'react';
import { Property, PropertyType, ListingType } from '../types';
import { Sparkles, Wand2, Plus, ArrowRight, Loader2, Building2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES, generateHistoricalPrices } from '../data/mockProperties';

export const AddPropertyModal: React.FC = () => {
  const { addProperty, showToast, t } = useApp();

  const [mode, setMode] = useState<'manual' | 'ai'>('ai'); // AI default
  const [pastedText, setPastedText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  // Form Fields
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PropertyType>('apartment');
  const [listingType, setListingType] = useState<ListingType>('sale');
  const [city, setCity] = useState('الرياض');
  const [district, setDistrict] = useState('');
  const [price, setPrice] = useState<number | ''>('');
  const [area, setArea] = useState<number | ''>('');
  const [rooms, setRooms] = useState<number | ''>(4);
  const [bathrooms, setBathrooms] = useState<number | ''>(3);
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('موقف خاص, دخول ذكي, مصعد');

  // AI Import API Call
  const handleAIExtract = async () => {
    if (!pastedText.trim()) {
      showToast('الرجاء لصق نص الإعلان العقاري أولاً');
      return;
    }

    setIsExtracting(true);
    try {
      const res = await fetch('/api/ai-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pastedText })
      });
      const data = await res.json();

      if (data.title) setTitle(data.title);
      if (data.type) setType(data.type as PropertyType);
      if (data.listingType) setListingType(data.listingType as ListingType);
      if (data.city) setCity(data.city);
      if (data.district) setDistrict(data.district);
      if (data.price) setPrice(data.price);
      if (data.area) setArea(data.area);
      if (data.rooms) setRooms(data.rooms);
      if (data.bathrooms) setBathrooms(data.bathrooms);
      if (data.description) setDescription(data.description);
      if (data.features && Array.isArray(data.features)) {
        setFeaturesText(data.features.join(', '));
      }

      setMode('manual');
      showToast('تم استخراج تفاصيل العقار وتعبئتها تلقائياً بواسطة الذكاء الاصطناعي!');
    } catch (e) {
      showToast('حدث خطأ أثناء استخراج التفاصيل من النص');
    } finally {
      setIsExtracting(false);
    }
  };

  // Submit Listing
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !price || !area) {
      showToast('يرجى ملء كافة الحقول الأساسية (العنوان، السعر، المساحة)');
      return;
    }

    const numPrice = Number(price);
    const numArea = Number(area);

    const newProperty: Property = {
      id: `prop-${Date.now()}`,
      title,
      type,
      listingType,
      price: numPrice,
      city,
      district: district || 'وسط المدينة',
      area: numArea,
      rooms: Number(rooms) || 0,
      bathrooms: Number(bathrooms) || 0,
      description: description || 'عقار جديد معروض للبيع أو الإيجار بمواصفات جيدة.',
      images: [
        type === 'villa' 
          ? 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80'
          : type === 'land'
          ? 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
          : 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
      ],
      features: featuresText.split(',').map((s) => s.trim()).filter(Boolean),
      lat: 24.7136,
      lng: 46.6753,
      isVerified: true,
      isFeatured: true,
      createdAt: new Date().toISOString().split('T')[0],
      historicalPrices: generateHistoricalPrices(numPrice, numArea),
      seller: {
        name: 'مستخدم الذكاء العقاري',
        phone: '+966500000000',
        whatsapp: '966500000000',
        type: 'owner',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
      },
      aiMetrics: {
        fairPriceEstimate: Math.round(numPrice * 0.98),
        pricePerMeter: Math.round(numPrice / numArea),
        marketComparison: 'fair',
        roiPercentage: 8.0,
        aiScore: 8.9,
        summary: 'عقار تم استخراجه وتقييمه حديثاً عبر نظام الذكاء العقاري الذكي.'
      }
    };

    addProperty(newProperty);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20">
      
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {t('addPropertyTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              أضف عقارك بسهولة عبر إدخال البيانات أو استيرادها تلقائياً بالنص بالذكاء الاصطناعي
            </p>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-900/80 p-1.5 rounded-2xl">
          <button
            type="button"
            onClick={() => setMode('ai')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'ai'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{t('aiImport')} (مُستحسن)</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('manual')}
            className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              mode === 'manual'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{t('manualEntry')}</span>
          </button>
        </div>
      </div>

      {/* AI Import Section */}
      {mode === 'ai' && (
        <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 border border-emerald-500/30 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
            <Wand2 className="w-5 h-5" />
            <span>استخراج البيانات التلقائي بالذكاء الاصطناعي</span>
          </div>

          <textarea
            rows={5}
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder={t('pasteListingText')}
            className="w-full p-4 rounded-2xl bg-black/40 border border-emerald-500/30 text-white text-xs font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-300">
              💡 مثال: "شقة للبيع بالرياض الملقا مساحة 200م 4 غرف 3 حمامات بسعر 1.2 مليون ر.س بلكونة وموقف خاص"
            </span>

            <button
              type="button"
              onClick={handleAIExtract}
              disabled={isExtracting}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg disabled:opacity-50"
            >
              {isExtracting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('extracting')}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>{t('extractDetails')}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Main Listing Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-700 shadow-sm space-y-5">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          
          {/* Title */}
          <div className="sm:col-span-2">
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('propertyTitle')} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: شقة مودرن فاخرة مع موقف خاص"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>

          {/* Type */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('propertyType')}
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as PropertyType)}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            >
              <option value="apartment">شقة</option>
              <option value="villa">فيلا</option>
              <option value="land">أرض</option>
              <option value="commercial">تجاري</option>
              <option value="office">مكتب</option>
              <option value="chalet">شاليه</option>
            </select>
          </div>

          {/* Listing Type */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('listingType')}
            </label>
            <select
              value={listingType}
              onChange={(e) => setListingType(e.target.value as ListingType)}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            >
              <option value="sale">{t('forSale')}</option>
              <option value="rent">{t('forRent')}</option>
            </select>
          </div>

          {/* City */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('city')}
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            >
              {CITIES.filter(c => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>{c.nameAr}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              اسم الحي
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="مثال: الملقا، الياسمين"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>

          {/* Price */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('price')} *
            </label>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              placeholder="مثال: 1200000"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-emerald-600 dark:text-emerald-400"
            />
          </div>

          {/* Area */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('area')} *
            </label>
            <input
              type="number"
              required
              value={area}
              onChange={(e) => setArea(Number(e.target.value))}
              placeholder="مثال: 200"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>

          {/* Rooms & Baths */}
          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('rooms')}
            </label>
            <input
              type="number"
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>

          <div>
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('bathrooms')}
            </label>
            <input
              type="number"
              value={bathrooms}
              onChange={(e) => setBathrooms(Number(e.target.value))}
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold"
            />
          </div>

          {/* Description */}
          <div className="sm:col-span-2">
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              {t('description')}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أدخل الوصف التفصيلي للعقار، التشطيبات، والخدمات القريبة..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
            />
          </div>

          {/* Features */}
          <div className="sm:col-span-2">
            <label className="text-slate-700 dark:text-slate-300 block mb-1">
              المميزات (مفصولة بفاصلة)
            </label>
            <input
              type="text"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="موقف خاص, دخول ذكي, مصعد, مسبح"
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-medium"
            />
          </div>

        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Building2 className="w-5 h-5" />
          <span>{t('submitListing')}</span>
        </button>

      </form>

    </div>
  );
};
