import React, { useState, useMemo } from 'react';
import { APIProvider, Map as GoogleMap, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { Property } from '../types';
import { 
  MapPin, 
  Sparkles, 
  Building2, 
  Eye, 
  Compass, 
  Flame, 
  Layers, 
  TrendingUp, 
  BarChart3, 
  ChevronDown, 
  ChevronUp, 
  Info,
  Sliders,
  Navigation,
  Share2,
  Search,
  Copy,
  Check,
  LocateFixed,
  Globe,
  X,
  ExternalLink,
  Map as MapIcon,
  Key
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES } from '../data/mockProperties';

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface MapWrapperProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
}

export type HeatmapMetric = 'price_density' | 'ai_score';

interface DistrictStat {
  name: string;
  count: number;
  avgPrice: number;
  avgPricePerM2: number;
  minPrice: number;
  maxPrice: number;
  tier: 'high' | 'medium' | 'accessible';
  posX: number;
  posY: number;
}

// Haversine distance calculator in KM
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const MapWrapper: React.FC<MapWrapperProps> = ({ properties, onSelectProperty }) => {
  const { setSelectedProperty, showToast, t } = useApp();
  const [selectedPin, setSelectedPin] = useState<Property | null>(properties[0] || null);
  const [activeCity, setActiveCity] = useState<string>('الرياض');
  const [citySearchQuery, setCitySearchQuery] = useState<string>('');
  const [activeRegion, setActiveRegion] = useState<string>('all');
  
  // Geolocation & User position state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; addressName?: string } | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [locationPermissionStatus, setLocationPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Map Engine Mode: Google Maps vs Canvas Heatmap
  const [mapEngine, setMapEngine] = useState<'google_maps' | 'heatmap'>('google_maps');

  // Heatmap Overlay Controls State
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [heatmapMetric, setHeatmapMetric] = useState<HeatmapMetric>('price_density');
  const [heatmapIntensity, setHeatmapIntensity] = useState<'low' | 'medium' | 'high'>('medium');
  const [showDistrictTags, setShowDistrictTags] = useState<boolean>(true);
  const [showPins, setShowPins] = useState<boolean>(true);
  const [isDistrictListOpen, setIsDistrictListOpen] = useState<boolean>(false);
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string | null>(null);

  // Active City Coordinates for Google Maps Center
  const activeCityCoords = useMemo(() => {
    const cityObj = CITIES.find((c) => c.id === activeCity);
    return cityObj ? { lat: cityObj.lat, lng: cityObj.lng } : { lat: 24.7136, lng: 46.6753 };
  }, [activeCity]);

  // Request browser location permission & track current position
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      showToast('⚠️ متصفحك لا يدعم خاصية تحديد الموقع الجغرافي.');
      return;
    }

    setIsLocating(true);
    showToast('📍 جاري طلب إذن الوصول لموقعك وتحديد الإحداثيات...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setUserLocation({ lat, lng, addressName: 'موقعي الحالي' });
        setIsLocating(false);
        setLocationPermissionStatus('granted');
        showToast('✅ تم تحديد موقعك الحالي بنجاح! تم إظهار العقارات القريبة منك.');
      },
      (error) => {
        setIsLocating(false);
        setLocationPermissionStatus('denied');
        if (error.code === error.PERMISSION_DENIED) {
          showToast('❌ تم رفض إذن مشاركة الموقع. يرجى تفعيل الموقع من إعدادات المتصفح.');
        } else {
          showToast('⚠️ تعذر الحصول على الموقع الدقيق حالياً.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // Share Location & Map Link
  const handleShareMapLocation = (prop?: Property) => {
    const targetTitle = prop ? prop.title : `خريطة العقارات الكثيفة - ${activeCity}`;
    const targetLat = prop ? prop.lat : (userLocation ? userLocation.lat : 24.7136);
    const targetLng = prop ? prop.lng : (userLocation ? userLocation.lng : 46.6753);
    const mapUrl = `https://maps.google.com/?q=${targetLat},${targetLng}`;
    const shareText = `📍 ${targetTitle}\nتفقد هذا الموقع والعروض العقارية القريبة على خريطة حكيم العقارية الذكية:\n${mapUrl}`;

    if (navigator.share) {
      navigator.share({
        title: targetTitle,
        text: shareText,
        url: mapUrl
      }).catch(() => {
        // Fallback to clipboard
        navigator.clipboard.writeText(shareText);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
        showToast('🔗 تم نسخ رابط وموقع العقار بنجاح!');
      });
    } else {
      navigator.clipboard.writeText(shareText);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
      showToast('🔗 تم نسخ رابط وموقع العقار بنجاح!');
    }
  };

  // Filter cities by search or region tab
  const filteredCitiesList = useMemo(() => {
    return CITIES.filter((city) => {
      if (city.id === 'all') return true;
      if (activeRegion !== 'all' && city.region !== activeRegion) return false;
      if (citySearchQuery.trim()) {
        const query = citySearchQuery.trim().toLowerCase();
        return city.nameAr.toLowerCase().includes(query) || city.nameEn.toLowerCase().includes(query);
      }
      return true;
    });
  }, [activeRegion, citySearchQuery]);

  // Nearby properties sorted by distance to user location
  const nearbyProperties = useMemo(() => {
    if (!userLocation) return [];
    return properties
      .map((p) => {
        const dist = calculateDistanceKm(userLocation.lat, userLocation.lng, p.lat, p.lng);
        return { ...p, distanceKm: dist };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [userLocation, properties]);

  // Filter properties by active city on map & district selection if any
  const cityProperties = useMemo(() => {
    return properties.filter(p => {
      if (p.city !== activeCity) return false;
      if (selectedDistrictFilter && p.district !== selectedDistrictFilter) return false;
      return true;
    });
  }, [properties, activeCity, selectedDistrictFilter]);

  // Aggregate district statistics for current city
  const districtStats = useMemo<DistrictStat[]>(() => {
    const cityProps = properties.filter(p => p.city === activeCity);
    const districtMap: Record<string, {
      count: number;
      totalPrice: number;
      totalPricePerM2: number;
      minPrice: number;
      maxPrice: number;
      props: Property[];
    }> = {};

    // Group properties by district
    cityProps.forEach(p => {
      const dist = p.district || 'حي عام';
      const pricePerM2 = p.aiMetrics?.pricePerMeter || (p.area > 0 ? Math.round(p.price / p.area) : 0);
      
      if (!districtMap[dist]) {
        districtMap[dist] = {
          count: 0,
          totalPrice: 0,
          totalPricePerM2: 0,
          minPrice: p.price,
          maxPrice: p.price,
          props: []
        };
      }

      districtMap[dist].count += 1;
      districtMap[dist].totalPrice += p.price;
      districtMap[dist].totalPricePerM2 += pricePerM2;
      districtMap[dist].minPrice = Math.min(districtMap[dist].minPrice, p.price);
      districtMap[dist].maxPrice = Math.max(districtMap[dist].maxPrice, p.price);
      districtMap[dist].props.push(p);
    });

    // Provide default coordinates mapping for key districts for rich visual layout
    const districtPositions: Record<string, { posX: number; posY: number }> = {
      'الملقا': { posX: 28, posY: 32 },
      'الياسمين': { posX: 52, posY: 28 },
      'العارض': { posX: 68, posY: 22 },
      'حطين': { posX: 35, posY: 48 },
      'النخيل': { posX: 48, posY: 58 },
      'الصحافة': { posX: 62, posY: 42 },
      'الشاطئ': { posX: 38, posY: 35 },
      'النعيم': { posX: 58, posY: 48 },
      'الحزام الذهبي': { posX: 45, posY: 45 },
      'حي العزيزية': { posX: 50, posY: 50 }
    };

    const statsList: DistrictStat[] = Object.keys(districtMap).map((distName, index) => {
      const data = districtMap[distName];
      const avgPrice = Math.round(data.totalPrice / data.count);
      const avgPricePerM2 = Math.round(data.totalPricePerM2 / data.count);

      // Tier classification based on average price per m²
      let tier: 'high' | 'medium' | 'accessible' = 'accessible';
      if (avgPricePerM2 >= 7000) {
        tier = 'high';
      } else if (avgPricePerM2 >= 4500) {
        tier = 'medium';
      }

      // Default grid placement if district not explicitly mapped
      const defaultPos = {
        posX: 25 + ((index * 32) % 60),
        posY: 25 + ((index * 28) % 55)
      };
      const pos = districtPositions[distName] || defaultPos;

      return {
        name: distName,
        count: data.count,
        avgPrice,
        avgPricePerM2,
        minPrice: data.minPrice,
        maxPrice: data.maxPrice,
        tier,
        posX: pos.posX,
        posY: pos.posY
      };
    });

    // Sort districts by price density descending
    return statsList.sort((a, b) => b.avgPricePerM2 - a.avgPricePerM2);
  }, [properties, activeCity]);

  // Overall city density benchmarks
  const citySummary = useMemo(() => {
    if (districtStats.length === 0) return null;
    const totalCount = districtStats.reduce((acc, d) => acc + d.count, 0);
    const avgCityPricePerM2 = Math.round(
      districtStats.reduce((acc, d) => acc + (d.avgPricePerM2 * d.count), 0) / (totalCount || 1)
    );
    const highestDistrict = districtStats[0];
    const lowestDistrict = districtStats[districtStats.length - 1];

    return {
      totalCount,
      avgCityPricePerM2,
      highestDistrict,
      lowestDistrict
    };
  }, [districtStats]);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('ar-SA').format(val);
  };

  // Helper to determine heat blob color and glow based on selected metric
  const getHeatStyle = (item: { pricePerM2?: number; aiScore?: number; tier?: 'high' | 'medium' | 'accessible' }) => {
    if (heatmapMetric === 'price_density') {
      // Density based on price per meter or district tier
      const pM2 = item.pricePerM2 || (item.tier === 'high' ? 8000 : item.tier === 'medium' ? 5500 : 3500);
      if (pM2 >= 7000) {
        return {
          bg: 'from-rose-500/60 via-amber-500/40 to-transparent',
          badgeBg: 'bg-rose-600 text-white',
          border: 'border-rose-400',
          textColor: 'text-rose-400',
          label: 'كثافة مرتفعة (7,000+ ر.س/م²)',
          glowSize: 'w-56 h-56',
        };
      } else if (pM2 >= 4500) {
        return {
          bg: 'from-amber-400/50 via-yellow-500/30 to-transparent',
          badgeBg: 'bg-amber-600 text-white',
          border: 'border-amber-400',
          textColor: 'text-amber-400',
          label: 'كثافة متوسطة (4,500 - 7,000 ر.س/م²)',
          glowSize: 'w-48 h-48',
        };
      } else {
        return {
          bg: 'from-emerald-400/50 via-teal-500/30 to-transparent',
          badgeBg: 'bg-emerald-600 text-white',
          border: 'border-emerald-400',
          textColor: 'text-emerald-400',
          label: 'كثافة مناسبة (< 4,500 ر.س/م²)',
          glowSize: 'w-40 h-40',
        };
      }
    } else {
      // AI Score metric
      const score = item.aiScore || 8.5;
      if (score >= 9.0) {
        return {
          bg: 'from-emerald-400/50 via-teal-500/30 to-transparent',
          badgeBg: 'bg-emerald-500 text-white',
          border: 'border-emerald-400',
          textColor: 'text-emerald-400',
          label: 'ممتاز جداً (9.0+)',
          glowSize: 'w-48 h-48',
        };
      } else if (score >= 8.0) {
        return {
          bg: 'from-teal-400/40 via-cyan-500/25 to-transparent',
          badgeBg: 'bg-teal-600 text-white',
          border: 'border-teal-400',
          textColor: 'text-teal-400',
          label: 'جيد جداً (8.0+)',
          glowSize: 'w-40 h-40',
        };
      } else {
        return {
          bg: 'from-amber-400/40 via-yellow-500/20 to-transparent',
          badgeBg: 'bg-amber-600 text-white',
          border: 'border-amber-400',
          textColor: 'text-amber-400',
          label: 'متوسط (7.0+)',
          glowSize: 'w-32 h-32',
        };
      }
    }
  };

  // Intensity opacity multiplier
  const getIntensityOpacityClass = () => {
    if (heatmapIntensity === 'low') return 'opacity-50 blur-xl';
    if (heatmapIntensity === 'high') return 'opacity-95 blur-2xl';
    return 'opacity-80 blur-2xl';
  };

  return (
    <div className="relative w-full h-[calc(100vh-10rem)] min-h-[580px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-xl bg-slate-950 flex flex-col font-sans">
      
      {/* Top Map Control Bar */}
      <div className="absolute top-4 inset-x-4 z-20 flex flex-col gap-2.5 pointer-events-auto">
        
        {/* Row 1: Region Quick Tabs & Geolocation/Share Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          
          {/* Kingdom Regions Filter Bar */}
          <div className="flex items-center gap-1 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-lg overflow-x-auto max-w-full no-scrollbar">
            {[
              { id: 'all', name: '🇸🇦 جميع مناطق المملكة' },
              { id: 'الرياض', name: 'الرياض' },
              { id: 'مكة المكرمة', name: 'مكة وجدة' },
              { id: 'الشرقية', name: 'الشرقية (الدمام والخبر)' },
              { id: 'عسير', name: 'عسير وأبها' },
              { id: 'القصيم', name: 'القصيم وبريدة' },
              { id: 'تبوك', name: 'تبوك ونيوم' },
            ].map((reg) => (
              <button
                key={reg.id}
                onClick={() => {
                  setActiveRegion(reg.id);
                  if (reg.id !== 'all') {
                    const matchCity = CITIES.find(c => c.region === reg.id || c.id === reg.id);
                    if (matchCity) setActiveCity(matchCity.id);
                  }
                  setSelectedDistrictFilter(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeRegion === reg.id
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {reg.name}
              </button>
            ))}
          </div>

          {/* Action Buttons: Geolocation Permission & Location Share */}
          <div className="flex items-center gap-2">
            
            {/* Locate Me / Geolocation Button */}
            <button
              onClick={handleGetLocation}
              disabled={isLocating}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-black backdrop-blur-md transition-all border shadow-lg cursor-pointer ${
                userLocation
                  ? 'bg-sky-500/20 text-sky-300 border-sky-400/50 ring-2 ring-sky-400/30'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border-emerald-400'
              }`}
              title="السماح بمشاركة الموقع الجغرافي وتحديد موقعي على الخريطة"
            >
              <LocateFixed className={`w-4 h-4 ${isLocating ? 'animate-spin' : userLocation ? 'text-sky-300 animate-pulse' : 'text-white'}`} />
              <span>{isLocating ? 'جاري التحديد...' : userLocation ? 'موقعي محدد 📍' : 'تحديد موقعي الحالي'}</span>
            </button>

            {/* Share Map Location Button */}
            <button
              onClick={() => handleShareMapLocation()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-black bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 shadow-lg backdrop-blur-md cursor-pointer transition-all hover:scale-105"
              title="مشاركة رابط الخريطة والموقع الجغرافي"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-amber-400" />}
              <span>{copiedLink ? 'تم النسخ' : 'مشاركة الخريطة 🔗'}</span>
            </button>

          </div>

        </div>

        {/* Row 2: All Saudi Cities Bar & Quick Search & Heatmap Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          
          {/* City Selector Pills */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-800 shadow-lg overflow-x-auto max-w-full no-scrollbar">
            <div className="flex items-center gap-1 px-2 text-[11px] font-extrabold text-slate-400 border-l border-slate-800 shrink-0">
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span>المدن:</span>
            </div>

            {filteredCitiesList.filter(c => c.id !== 'all').map((city) => (
              <button
                key={city.id}
                onClick={() => {
                  setActiveCity(city.id);
                  setSelectedDistrictFilter(null);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeCity === city.id
                    ? 'bg-amber-500 text-slate-950 font-black shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {city.nameAr}
              </button>
            ))}
          </div>

          {/* Quick City/District Search Input */}
          <div className="relative flex-1 max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={citySearchQuery}
              onChange={(e) => setCitySearchQuery(e.target.value)}
              placeholder="ابحث عن أي مدينة أو حي بالخيرات..."
              className="w-full pl-3 pr-9 py-1.5 bg-slate-900/90 text-white placeholder-slate-400 rounded-2xl text-xs border border-slate-800 focus:outline-none focus:border-amber-400 transition-colors shadow-inner"
            />
            {citySearchQuery && (
              <button
                onClick={() => setCitySearchQuery('')}
                className="absolute left-2 top-2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Map Engine Mode Selector */}
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 shadow-lg backdrop-blur-md">
            <button
              onClick={() => setMapEngine('google_maps')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mapEngine === 'google_maps'
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>خرائط قوقل Google Maps</span>
            </button>

            <button
              onClick={() => setMapEngine('heatmap')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                mapEngine === 'heatmap'
                  ? 'bg-gradient-to-r from-rose-600 via-amber-600 to-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span>خريطة الكثافة والأسعار</span>
            </button>
          </div>

        </div>

      </div>

      {/* Second Toolbar: Heatmap Settings Options (Intensity, Tags, Pins, District List Toggle) */}
      {showHeatmap && (
        <div className="absolute top-16 inset-x-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
          
          <div className="flex flex-wrap items-center gap-2 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-slate-800 text-[11px] font-bold text-slate-300 shadow-md">
            
            {/* Intensity Level Control */}
            <div className="flex items-center gap-1 border-l border-slate-800 pl-2">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-slate-400 ml-1">شدة التوهج:</span>
              {(['low', 'medium', 'high'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setHeatmapIntensity(level)}
                  className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                    heatmapIntensity === level
                      ? 'bg-slate-700 text-amber-300 font-extrabold'
                      : 'hover:text-white text-slate-400'
                  }`}
                >
                  {level === 'low' ? 'خفيف' : level === 'medium' ? 'متوسط' : 'عالي'}
                </button>
              ))}
            </div>

            {/* Toggle District Price Tags */}
            <button
              onClick={() => setShowDistrictTags(!showDistrictTags)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                showDistrictTags
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-slate-800/60 text-slate-400 border border-slate-700/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>وسوم أسعار الأحياء</span>
            </button>

            {/* Toggle Property Pins */}
            <button
              onClick={() => setShowPins(!showPins)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                showPins
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  : 'bg-slate-800/60 text-slate-400 border border-slate-700/50'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>دبابيس العقارات</span>
            </button>

          </div>

          {/* District Breakdown Drawer Toggle */}
          <button
            onClick={() => setIsDistrictListOpen(!isDistrictListOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-extrabold shadow-md backdrop-blur-md cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
            <span>تصنيف أحياء {activeCity} ({districtStats.length})</span>
            {isDistrictListOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

        </div>
      )}

      {/* Main Map View Area: Google Maps vs Canvas Heatmap */}
      <div className="relative flex-1 w-full h-full bg-slate-950 overflow-hidden min-h-[500px]">

        {mapEngine === 'google_maps' && hasValidKey ? (
          <div className="relative w-full h-full min-h-[500px] rounded-b-3xl overflow-hidden">
            <APIProvider apiKey={API_KEY} version="weekly">
              <GoogleMap
                key={`gmap-${activeCity}`}
                defaultCenter={activeCityCoords}
                center={activeCityCoords}
                defaultZoom={11}
                mapId="DEMO_MAP_ID"
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
                gestureHandling="greedy"
              >
                {/* User GPS Location Marker */}
                {userLocation && (
                  <AdvancedMarker
                    position={{ lat: userLocation.lat, lng: userLocation.lng }}
                    title="موقعي الحالي 📍"
                  >
                    <div className="relative flex items-center justify-center">
                      <span className="absolute w-8 h-8 rounded-full bg-sky-500/40 animate-ping" />
                      <div className="relative p-2 rounded-full bg-sky-600 text-white font-bold text-xs shadow-2xl border-2 border-white">
                        <LocateFixed className="w-4 h-4" />
                      </div>
                    </div>
                  </AdvancedMarker>
                )}

                {/* Property Markers */}
                {cityProperties.map((prop) => {
                  const isSelected = selectedPin?.id === prop.id;
                  return (
                    <AdvancedMarker
                      key={`gmap-pin-${prop.id}`}
                      position={{ lat: prop.lat, lng: prop.lng }}
                      title={prop.title}
                      onClick={() => setSelectedPin(prop)}
                    >
                      <Pin
                        background={isSelected ? '#f59e0b' : '#10b981'}
                        borderColor="#ffffff"
                        glyphColor="#ffffff"
                      />
                    </AdvancedMarker>
                  );
                })}

                {/* Info Window for Selected Property */}
                {selectedPin && (
                  <InfoWindow
                    position={{ lat: selectedPin.lat, lng: selectedPin.lng }}
                    onCloseClick={() => setSelectedPin(null)}
                  >
                    <div className="p-2.5 max-w-xs text-slate-900 font-sans text-right dir-rtl">
                      <img src={selectedPin.images[0]} alt={selectedPin.title} className="w-full h-24 object-cover rounded-xl mb-2" />
                      <h4 className="font-black text-xs text-slate-900 mb-1 line-clamp-1">{selectedPin.title}</h4>
                      <p className="text-[11px] text-slate-600 mb-1">{selectedPin.city} • حي {selectedPin.district}</p>
                      <p className="text-xs font-black text-emerald-600">{formatCurrency(selectedPin.price)} ر.س</p>
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPin.lat},${selectedPin.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black text-center flex items-center justify-center gap-1 transition-colors"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>توجيه قوقل ماب</span>
                        </a>
                        <button
                          onClick={() => setSelectedProperty(selectedPin)}
                          className="py-1.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold text-center border border-slate-300"
                        >
                          التفاصيل
                        </button>
                      </div>
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </APIProvider>
          </div>
        ) : (
          <>
            {/* Google Maps API Key Prompt Overlay when Key is Not Configured Yet */}
            {mapEngine === 'google_maps' && !hasValidKey && (
              <div className="absolute top-20 inset-x-4 sm:inset-x-6 z-30 max-w-xl mx-auto bg-slate-900/95 border border-amber-500/50 rounded-3xl p-5 shadow-2xl backdrop-blur-2xl text-right">
                <div className="flex items-start gap-3">
                  <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
                    <Key className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-black text-base text-white">ربط خرائط قوقل التفاعلية (Google Maps Platform) 🗺️</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      لتشغيل الخريطة المباشرة المفتوحة من Google Maps داخل التطبيق، يرجى تزويد مفتاح API الخاص بك:
                    </p>
                    <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800 text-[11px] text-slate-300 space-y-1 font-mono">
                      <p>1️⃣ احصل على المفتاح من: <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-amber-400 underline">Google Maps Console</a></p>
                      <p>2️⃣ افتح <strong>Settings ⚙️ (الإعدادات)</strong> أعلى الصفحة → <strong>Secrets</strong></p>
                      <p>3️⃣ اكتب الاسم: <code className="text-amber-400 bg-amber-950/60 px-1 py-0.5 rounded">GOOGLE_MAPS_PLATFORM_KEY</code></p>
                      <p>4️⃣ الصق المفتاح واضغط Enter (سيعاد البناء تلقائياً)</p>
                    </div>
                    <div className="pt-1 flex flex-wrap items-center gap-2">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${activeCityCoords.lat},${activeCityCoords.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>تصفح {activeCity} مباشرة في موقع قوقل ماب</span>
                      </a>
                      <button
                        onClick={() => setMapEngine('heatmap')}
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
                      >
                        عرض الخريطة الحرارية التفاعلية
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Topography Map Background Grid & Roads Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-60" />
            
            {/* Vector Simulated Urban Roads Grid */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-slate-800/70" strokeWidth="2.5" fill="none">
              <path d="M 0 140 Q 350 200, 700 120 T 1300 320" strokeWidth="9" className="stroke-slate-800/90" />
              <path d="M 220 0 Q 190 450, 480 850" strokeWidth="12" className="stroke-slate-800" />
              <path d="M 0 480 Q 550 520, 1100 450" strokeWidth="7" className="stroke-slate-800/80" />
              <path d="M 650 0 Q 620 400, 850 800" strokeWidth="8" className="stroke-slate-800/70" />
              <circle cx="480" cy="450" r="220" strokeWidth="2" strokeDasharray="6 6" className="stroke-amber-500/20" />
              <circle cx="280" cy="280" r="140" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-emerald-500/20" />
            </svg>

            {/* Center Compass Rose */}
            <div className="absolute top-28 right-4 z-10 p-2.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 text-emerald-400 shadow-md">
              <Compass className="w-5 h-5 animate-spin-slow" />
            </div>
          </>
        )}

        {/* Dynamic District Heatmap Legend Panel (Shown when Heatmap is active) */}
        {showHeatmap && (
          <div className="absolute top-28 left-4 z-20 bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl p-3.5 shadow-2xl space-y-3 text-xs max-w-xs pointer-events-auto">
            
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
              <div className="flex items-center gap-1.5 text-amber-300 font-extrabold">
                <Flame className="w-4 h-4 text-rose-500 animate-pulse" />
                <span>
                  {heatmapMetric === 'price_density' ? 'مقياس كثافة أسعار الأحياء' : 'مقياس جودة تقييم الذكاء'}
                </span>
              </div>
            </div>

            {/* Price Density Spectrum Ranges */}
            {heatmapMetric === 'price_density' ? (
              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 shadow-sm shadow-rose-500/50" />
                    <span className="text-slate-200 font-bold">كثافة أسعار مرتفعة</span>
                  </div>
                  <span className="text-rose-400 font-extrabold">7,000+ ر.س/م²</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 shadow-sm shadow-amber-400/50" />
                    <span className="text-slate-200 font-bold">كثافة أسعار متوسطة</span>
                  </div>
                  <span className="text-amber-400 font-extrabold">4,500 - 7,000 ر.س</span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 shadow-sm shadow-emerald-400/50" />
                    <span className="text-slate-200 font-bold">كثافة أسعار مناسبة</span>
                  </div>
                  <span className="text-emerald-400 font-extrabold">&lt; 4,500 ر.س/م²</span>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-[11px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50" />
                    <span className="text-slate-200 font-bold">ممتاز جداً</span>
                  </div>
                  <span className="text-emerald-400 font-extrabold">9.0 - 10.0</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-teal-400 shadow-sm shadow-teal-400/50" />
                    <span className="text-slate-200 font-bold">جيد جداً</span>
                  </div>
                  <span className="text-teal-400 font-extrabold">8.0 - 8.9</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50" />
                    <span className="text-slate-200 font-bold">متوسط</span>
                  </div>
                  <span className="text-amber-400 font-extrabold">7.0 - 7.9</span>
                </div>
              </div>
            )}

            {/* City Summary Benchmark Bar */}
            {citySummary && (
              <div className="pt-2 border-t border-slate-800/80 space-y-1 text-[10px] text-slate-400">
                <div className="flex items-center justify-between">
                  <span>متوسط سعر المتر بـ {activeCity}:</span>
                  <span className="text-emerald-400 font-bold">{formatCurrency(citySummary.avgCityPricePerM2)} ر.س/م²</span>
                </div>
                {citySummary.highestDistrict && (
                  <div className="flex items-center justify-between">
                    <span>أعلى الأحياء كثافة:</span>
                    <span className="text-rose-400 font-bold">{citySummary.highestDistrict.name}</span>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* Expanded District Breakdown Drawer Overlay */}
        {showHeatmap && isDistrictListOpen && (
          <div className="absolute top-28 right-4 z-30 w-72 bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-3xl p-4 shadow-2xl max-h-[calc(100vh-20rem)] overflow-y-auto pointer-events-auto space-y-3 text-xs animate-slide-down">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <h4 className="font-extrabold text-white">توزيع أسعار أحياء {activeCity}</h4>
              </div>
              <button
                onClick={() => setIsDistrictListOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {selectedDistrictFilter && (
              <div className="flex items-center justify-between px-2.5 py-1.5 bg-emerald-500/20 text-emerald-300 rounded-xl text-[11px] font-bold">
                <span>تصفية بحي: {selectedDistrictFilter}</span>
                <button
                  onClick={() => setSelectedDistrictFilter(null)}
                  className="hover:underline text-rose-300 cursor-pointer"
                >
                  إلغاء التصفية
                </button>
              </div>
            )}

            <div className="space-y-2">
              {districtStats.map((d) => {
                const heat = getHeatStyle({ pricePerM2: d.avgPricePerM2, tier: d.tier });
                const isSelected = selectedDistrictFilter === d.name;

                return (
                  <div
                    key={d.name}
                    onClick={() => {
                      if (selectedDistrictFilter === d.name) {
                        setSelectedDistrictFilter(null);
                      } else {
                        setSelectedDistrictFilter(d.name);
                      }
                    }}
                    className={`p-2.5 rounded-2xl border transition-all cursor-pointer hover:border-emerald-500/60 ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500 text-white ring-2 ring-emerald-500/30'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-1">
                      <span className="text-slate-100">{d.name}</span>
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black ${heat.badgeBg}`}>
                        {formatCurrency(d.avgPricePerM2)} ر.س/م²
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>{d.count} عقار متاح</span>
                      <span>متوسط العقار: {formatCurrency(d.avgPrice)} ر.س</span>
                    </div>

                    {/* Relative Price Density Progress Visualizer */}
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
                      <div
                        className={`h-full rounded-full ${
                          d.tier === 'high' ? 'bg-gradient-to-r from-rose-500 to-amber-500' :
                          d.tier === 'medium' ? 'bg-gradient-to-r from-amber-400 to-yellow-500' :
                          'bg-gradient-to-r from-emerald-400 to-teal-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(25, (d.avgPricePerM2 / 10000) * 100))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Heatmap Overlay Blobs & District Tags Canvas Layer */}
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="relative w-full max-w-3xl h-[420px]">
            
            {/* USER GPS RADAR LOCATION MARKER */}
            {userLocation && (
              <div
                style={{ top: '50%', right: '50%' }}
                className="absolute z-35 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              >
                <div className="relative flex items-center justify-center">
                  {/* Outer Radar Waves */}
                  <span className="absolute w-24 h-24 rounded-full bg-sky-500/20 border border-sky-400/40 animate-ping" />
                  <span className="absolute w-16 h-16 rounded-full bg-sky-400/30 animate-pulse" />
                  
                  {/* Center GPS Pin Badge */}
                  <div className="relative flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-600 text-white font-extrabold text-[11px] shadow-2xl border-2 border-white">
                    <LocateFixed className="w-3.5 h-3.5 animate-spin" />
                    <span>أنت هنا (موقعي الحقيقي 📍)</span>
                  </div>
                </div>
              </div>
            )}

            {/* DISTRICT HEATMAP OVERLAY BLOBS LAYER */}
            {showHeatmap && districtStats.map((dist) => {
              const heat = getHeatStyle({ pricePerM2: dist.avgPricePerM2, tier: dist.tier });
              const intensityOpacity = getIntensityOpacityClass();

              return (
                <React.Fragment key={`dist-heat-${dist.name}`}>
                  {/* District Central Heat Blob */}
                  <div
                    style={{ top: `${dist.posY}%`, right: `${dist.posX}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full bg-radial ${heat.bg} ${heat.glowSize} ${intensityOpacity} transition-all duration-700 animate-pulse-slow`}
                  />

                  {/* District Price Tag Floating Overlay */}
                  {showDistrictTags && (
                    <div
                      style={{ top: `${dist.posY - 12}%`, right: `${dist.posX}%` }}
                      onClick={() => setSelectedDistrictFilter(selectedDistrictFilter === dist.name ? null : dist.name)}
                      className={`absolute z-15 -translate-x-1/2 -translate-y-1/2 px-3 py-1 rounded-2xl border backdrop-blur-xl text-xs font-black shadow-2xl transition-all cursor-pointer hover:scale-110 ${
                        selectedDistrictFilter === dist.name
                          ? 'bg-amber-400 text-slate-950 border-amber-300 ring-4 ring-amber-400/30'
                          : 'bg-slate-950/90 text-white border-slate-700/80 hover:border-amber-400/80'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>{dist.name}:</span>
                        <span className={heat.textColor}>{formatCurrency(dist.avgPricePerM2)} ر.س/م²</span>
                      </div>
                    </div>
                  )}
                </React.Fragment>
              );
            })}

            {/* PROPERTY HEATMAP OVERLAY BLOBS LAYER (Individual property heat points) */}
            {showHeatmap && cityProperties.map((prop, idx) => {
              const posX = 18 + ((idx * 37) % 64);
              const posY = 22 + ((idx * 43) % 60);
              const heat = getHeatStyle({
                pricePerM2: prop.aiMetrics?.pricePerMeter || (prop.area > 0 ? Math.round(prop.price / prop.area) : 0),
                aiScore: prop.aiMetrics?.aiScore
              });

              return (
                <div
                  key={`heat-prop-${prop.id}`}
                  style={{ top: `${posY}%`, right: `${posX}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none rounded-full bg-radial ${heat.bg} w-36 h-36 opacity-70 blur-xl transition-all duration-700`}
                />
              );
            })}

            {/* PROPERTY PINS LAYER */}
            {cityProperties.length === 0 ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-center p-6">
                <Building2 className="w-12 h-12 text-slate-600 mb-2" />
                <p className="font-bold text-sm text-slate-300">لا توجد عقارات في {activeCity} مطابقة للفلترة الحالية</p>
                {selectedDistrictFilter && (
                  <button
                    onClick={() => setSelectedDistrictFilter(null)}
                    className="mt-2 text-xs font-bold text-emerald-400 underline hover:text-emerald-300 cursor-pointer"
                  >
                    عرض جميع أحياء {activeCity}
                  </button>
                )}
              </div>
            ) : (
              showPins && cityProperties.map((prop, idx) => {
                const posX = 18 + ((idx * 37) % 64);
                const posY = 22 + ((idx * 43) % 60);
                const isSelected = selectedPin?.id === prop.id;
                const pricePerM2 = prop.aiMetrics?.pricePerMeter || (prop.area > 0 ? Math.round(prop.price / prop.area) : 0);
                const heat = getHeatStyle({ pricePerM2, aiScore: prop.aiMetrics?.aiScore });

                // Distance if user location granted
                const distanceKm = userLocation
                  ? calculateDistanceKm(userLocation.lat, userLocation.lng, prop.lat, prop.lng)
                  : null;

                return (
                  <div
                    key={prop.id}
                    onClick={() => setSelectedPin(prop)}
                    style={{ top: `${posY}%`, right: `${posX}%` }}
                    className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all cursor-pointer group ${
                      isSelected ? 'scale-125 z-40' : 'hover:scale-110'
                    }`}
                  >
                    {/* Interactive Pin Bubble */}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl shadow-xl border font-bold text-xs whitespace-nowrap backdrop-blur-md transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-white border-emerald-300 ring-4 ring-emerald-500/40'
                        : showHeatmap
                          ? 'bg-slate-950/95 text-white border-slate-700/80 shadow-emerald-500/10'
                          : 'bg-slate-900/90 text-slate-100 border-slate-700 hover:border-emerald-500'
                    }`}>
                      <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      
                      {/* Detailed Pin Tag depending on Heatmap Mode */}
                      {showHeatmap ? (
                        <div className="flex items-center gap-1.5">
                          {heatmapMetric === 'price_density' ? (
                            <>
                              <span className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${heat.badgeBg}`}>
                                {formatCurrency(pricePerM2)} ر.س/م²
                              </span>
                              <span className="text-[11px] text-slate-300">{formatCurrency(prop.price)} ر.س</span>
                            </>
                          ) : (
                            <>
                              <span className={`px-1.5 py-0.5 rounded-lg text-[10px] font-black ${heat.badgeBg}`}>
                                {prop.aiMetrics.aiScore.toFixed(1)}/10
                              </span>
                              <span className="text-[11px] text-slate-300">{formatCurrency(prop.price)} ر.س</span>
                            </>
                          )}
                        </div>
                      ) : (
                        <span>{formatCurrency(prop.price)} ر.س</span>
                      )}

                      {/* Display Distance to User Location if active */}
                      {distanceKm !== null && (
                        <span className="px-1.5 py-0.5 rounded-md bg-sky-500/30 text-sky-200 text-[9px] font-black border border-sky-400/40">
                          {distanceKm < 1 ? `${Math.round(distanceKm * 1000)}م` : `${distanceKm} كم`}
                        </span>
                      )}
                    </div>

                    {/* Pulse Ring for Selected Pin */}
                    {isSelected && (
                      <span className="absolute -inset-1 rounded-2xl bg-emerald-400/40 animate-ping pointer-events-none" />
                    )}
                  </div>
                );
              })
            )}

          </div>
        </div>

        {/* Floating Nearby Deals Drawer (When User Location Available) */}
        {userLocation && nearbyProperties.length > 0 && (
          <div className="absolute top-28 left-4 z-30 w-72 bg-slate-900/95 backdrop-blur-2xl border border-sky-500/40 rounded-3xl p-3.5 shadow-2xl pointer-events-auto space-y-2 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-1.5 text-sky-400 font-extrabold">
                <Navigation className="w-4 h-4 text-sky-400 animate-bounce" />
                <span>أقرب العقارات من موقعك 📍</span>
              </div>
              <span className="text-[10px] text-slate-400 font-bold">{nearbyProperties.length} عقار</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {nearbyProperties.map((np) => (
                <div
                  key={`nearby-${np.id}`}
                  onClick={() => {
                    setSelectedPin(np);
                    setActiveCity(np.city);
                  }}
                  className="p-2 rounded-2xl bg-slate-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-sky-400 transition-all cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="line-clamp-1 flex-1">
                    <p className="font-bold text-white text-[11px] line-clamp-1">{np.title}</p>
                    <p className="text-[10px] text-slate-400">{np.city} • {np.district}</p>
                  </div>
                  <div className="text-left shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-black text-[10px] border border-sky-400/30">
                      {np.distanceKm < 1 ? `${Math.round(np.distanceKm * 1000)}م` : `${np.distanceKm} كم`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Property Preview Drawer at Bottom of Map */}
        {selectedPin && (
          <div className="absolute bottom-4 inset-x-4 z-20 pointer-events-auto">
            <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
              
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <img
                  src={selectedPin.images[0]}
                  alt={selectedPin.title}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-slate-800"
                />
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <span>تقييم الذكاء: {selectedPin.aiMetrics.aiScore}/10</span>
                    </span>
                    {selectedPin.aiMetrics?.pricePerMeter && (
                      <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {formatCurrency(selectedPin.aiMetrics.pricePerMeter)} ر.س/م²
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">
                    {selectedPin.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedPin.city} • حي {selectedPin.district} • {selectedPin.area} م² • {selectedPin.rooms} غرف
                  </p>
                  <p className="text-sm font-black text-emerald-400 mt-1">
                    {formatCurrency(selectedPin.price)} ر.س
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {/* Share property location button */}
                <button
                  onClick={() => handleShareMapLocation(selectedPin)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all border border-slate-700 flex items-center gap-1.5 cursor-pointer"
                  title="مشاركة موقع وتفاصيل هذا العقار"
                >
                  <Share2 className="w-4 h-4 text-amber-400" />
                  <span>مشاركة الموقع</span>
                </button>

                <button
                  onClick={() => setSelectedProperty(selectedPin)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-lg cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>{t('details')}</span>
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
