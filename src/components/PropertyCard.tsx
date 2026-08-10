import React, { useState } from 'react';
import { Property } from '../types';
import { Heart, MapPin, Bed, Bath, Maximize2, Sparkles, CheckCircle2, Phone, MessageSquare, Compass, ShieldCheck, Landmark, Scale, Share2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VirtualTourModal } from './VirtualTourModal';

interface PropertyCardProps {
  property: Property;
  onSelect?: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onSelect }) => {
  const { toggleFavorite, isFavorite, setSelectedProperty, t, comparedPropertyIds, toggleCompareProperty, showToast } = useApp();
  const [isTourOpen, setIsTourOpen] = useState(false);
  const favorite = isFavorite(property.id);
  const isCompared = comparedPropertyIds.includes(property.id);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareData = {
      title: property.title,
      text: `🏠 ${property.title}\n📍 ${property.city}، ${property.district}\n💰 السعر: ${formatCurrency(property.price)} ر.س\n\nتصفح العقار التفصيلي عبر منصة حكيم العقارية الذكية:`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showToast('🔗 تم فتح خيارات المشاركة بنجاح');
        return;
      } catch (err) {
        // User cancelled or platform error, fall through to clipboard
      }
    }

    try {
      const textToCopy = `${shareData.text}\n${shareData.url}`;
      await navigator.clipboard.writeText(textToCopy);
      showToast('📋 تم نسخ تفاصيل ورابط العقار إلى الحافظة بنجاح!');
    } catch (err) {
      showToast('🔗 تم تجهيز رابط العقار للمشاركة');
    }
  };

  const handleCardClick = () => {
    if (onSelect) {
      onSelect();
    } else {
      setSelectedProperty(property);
    }
  };

  const marketTag = () => {
    if (property.aiMetrics.marketComparison === 'below_market') {
      return { label: t('belowMarket'), bg: 'bg-emerald-500 text-white' };
    }
    if (property.aiMetrics.marketComparison === 'above_market') {
      return { label: t('aboveMarket'), bg: 'bg-amber-500 text-white' };
    }
    return { label: t('marketPrice'), bg: 'bg-teal-600 text-white' };
  };

  const tagInfo = marketTag();

  return (
    <div 
      className={`group relative bg-white dark:bg-slate-800/90 rounded-2xl overflow-hidden border shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col cursor-pointer ${
        isCompared 
          ? 'ring-2 ring-amber-400 border-amber-400/80 shadow-amber-500/10 dark:ring-amber-500' 
          : 'border-slate-200/80 dark:border-slate-700/80'
      }`}
      onClick={handleCardClick}
    >
      {/* Property Image & Badges Overlay */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        <img
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient Shadow Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-black/20" />

        {/* Listing Type Tag (Sale/Rent) */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <span className={`px-2.5 py-1 text-xs font-bold rounded-lg backdrop-blur-md shadow-xs ${
            property.listingType === 'sale' 
              ? 'bg-emerald-600/90 text-white' 
              : 'bg-cyan-600/90 text-white'
          }`}>
            {property.listingType === 'sale' ? t('forSale') : t('forRent')}
          </span>

          {property.isVerified && (
            <span className="px-2 py-1 text-xs font-bold rounded-lg bg-white/90 text-slate-800 backdrop-blur-md flex items-center gap-1 shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              {t('verifiedProperty')}
            </span>
          )}
        </div>

        {/* Compare, Favorite & 360° Tour Buttons */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleCompareProperty(property.id);
            }}
            className={`px-2.5 py-1.5 rounded-xl backdrop-blur-md transition-all active:scale-90 shadow-md text-xs font-extrabold flex items-center gap-1 cursor-pointer border ${
              isCompared
                ? 'bg-amber-500 text-slate-950 border-amber-300 ring-2 ring-amber-400/50'
                : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border-slate-200/50 dark:border-slate-700 hover:text-amber-500'
            }`}
            title={isCompared ? 'إلغاء التحديد للمقارنة' : 'تحديد العقار للمقارنة'}
          >
            <Scale className={`w-3.5 h-3.5 ${isCompared ? 'text-slate-950' : 'text-amber-500'}`} />
            <span className="text-[11px] font-extrabold">{isCompared ? 'محدد' : 'مقارنة'}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(property.id);
            }}
            className={`p-2 rounded-xl backdrop-blur-md transition-transform active:scale-90 shadow-md cursor-pointer ${
              favorite
                ? 'bg-rose-500 text-white'
                : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-rose-500'
            }`}
            title="حفظ في المفضلة"
          >
            <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-emerald-500 backdrop-blur-md transition-transform active:scale-90 shadow-md cursor-pointer border border-slate-200/50 dark:border-slate-700/80"
            title="مشاركة العقار"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsTourOpen(true);
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-emerald-600 text-white backdrop-blur-md transition-all active:scale-90 shadow-md text-xs font-bold border border-slate-700/80 hover:border-emerald-400 cursor-pointer"
            title="عرض الجولة الافتراضية 360°"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-400 animate-spin-slow" />
            <span className="hidden sm:inline">جولة 360°</span>
          </button>
        </div>

        {/* AI Valuation Rating Tag at Bottom of Image */}
        <div className="absolute bottom-3 right-3 left-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900/80 backdrop-blur-md text-white text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{t('aiScore')}: {property.aiMetrics.aiScore}/10</span>
          </div>

          <span className={`px-2 py-1 rounded-lg text-[11px] font-bold shadow-xs ${tagInfo.bg}`}>
            {tagInfo.label}
          </span>
        </div>
      </div>

      {/* Card Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">{property.city}، {property.district}</span>
          </div>

          {/* Title */}
          <h3 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {property.title}
          </h3>

          {/* Saudi Real Estate Official Verification Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 text-[10px] font-black flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-500" />
              <span>مرخص فال (REGA)</span>
            </span>

            {property.listingType === 'rent' ? (
              <span className="px-2 py-0.5 rounded-md bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800 text-[10px] font-black flex items-center gap-1">
                <Landmark className="w-3 h-3 text-cyan-500" />
                <span>موثق في إيجار</span>
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800 text-[10px] font-black flex items-center gap-1">
                <Landmark className="w-3 h-3 text-teal-500" />
                <span>مؤهل لسكني</span>
              </span>
            )}
          </div>
        </div>

        {/* Price & ROI */}
        <div className="flex items-baseline justify-between pt-1 border-t border-slate-100 dark:border-slate-700/60">
          <div>
            <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {formatCurrency(property.price)}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mx-1">
              ر.س {property.listingType === 'rent' ? '/سنوياً' : ''}
            </span>
          </div>

          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">{t('roi')}</span>
            <span className="text-xs font-bold text-teal-600 dark:text-teal-400">
              {property.aiMetrics.roiPercentage}%
            </span>
          </div>
        </div>

        {/* Property Specs (Rooms, Baths, Area) */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-700/60 text-xs font-medium text-slate-600 dark:text-slate-300">
          {property.rooms > 0 && (
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-700/40 px-2 py-1.5 rounded-lg justify-center">
              <Bed className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.rooms} غرف</span>
            </div>
          )}

          {property.bathrooms > 0 && (
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-700/40 px-2 py-1.5 rounded-lg justify-center">
              <Bath className="w-3.5 h-3.5 text-slate-400" />
              <span>{property.bathrooms} حمام</span>
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-700/40 px-2 py-1.5 rounded-lg justify-center">
            <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
            <span>{property.area} م²</span>
          </div>
        </div>

        {/* Contact & Virtual Tour Quick Buttons */}
        <div className="flex items-center gap-2 pt-2" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => setIsTourOpen(true)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-600 hover:text-white dark:hover:bg-teal-600 dark:hover:text-white transition-colors text-xs font-bold cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-teal-500" />
            <span>جولة 360°</span>
          </button>

          <a
            href={`https://wa.me/${property.seller.whatsapp}?text=${encodeURIComponent(`أهلاً، استفسر عن عقار: ${property.title}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors text-xs font-bold"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t('whatsapp')}</span>
          </a>

          <a
            href={`tel:${property.seller.phone}`}
            className="flex items-center justify-center p-2 rounded-xl bg-slate-100 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
            title="اتصال هاتفي"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleShare}
            className="flex items-center justify-center p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 dark:hover:text-white transition-colors cursor-pointer"
            title="مشاركة العقار"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Render 360 Virtual Tour Modal when active */}
      {isTourOpen && (
        <VirtualTourModal
          property={property}
          onClose={() => setIsTourOpen(false)}
        />
      )}
    </div>
  );
};
