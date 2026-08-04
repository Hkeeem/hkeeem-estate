import React, { useState, useRef, useEffect } from 'react';
import { Property } from '../types';
import { 
  X, Compass, Maximize2, Minimize2, ZoomIn, ZoomOut, 
  Play, Pause, RotateCcw, ChevronLeft, ChevronRight, 
  Sparkles, Layers, Info, Navigation, Eye, CheckCircle2
} from 'lucide-react';

interface VirtualTourModalProps {
  property: Property;
  onClose: () => void;
}

export const VirtualTourModal: React.FC<VirtualTourModalProps> = ({ property, onClose }) => {
  // Room Panoramas setup
  const rooms = [
    {
      id: 'living',
      name: 'الصالة الرئيسية والمدخل',
      image: property.images[0] || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
      description: 'تشطيبات مودرن فاخرة مع إضاءة طبيعية واسعة وأرضيات رخام إيطالي.',
      hotspots: [
        { id: 'h1', x: 35, y: 55, label: 'انتقل إلى المطبخ', targetRoom: 'kitchen' },
        { id: 'h2', x: 70, y: 45, label: 'إطلالة البانوراما', detail: 'زجاج مزدوج عازل للحرارة والصوت (Double Glaze)' }
      ]
    },
    {
      id: 'master',
      name: 'جناح الماستر الرئاسي',
      image: property.images[1] || 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1600&q=80',
      description: 'غرفة نوم واسعة مزودة بفراندة خاصة ودورة مياه ورخام فاخر.',
      hotspots: [
        { id: 'h3', x: 50, y: 60, label: 'خزانة الملابس الذكية', detail: 'نظام إضاءة مخفية واستشعار بالحركة' }
      ]
    },
    {
      id: 'kitchen',
      name: 'المطبخ المودرن المجهز',
      image: property.images[2] || 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1600&q=80',
      description: 'مطابخ ألمانية حديثة مجهزة بأجهزة المنيوم وجودة عالية.',
      hotspots: [
        { id: 'h4', x: 40, y: 50, label: 'العودة للصالة', targetRoom: 'living' }
      ]
    },
    {
      id: 'outdoor',
      name: 'الحوش والمجلس الخارجي',
      image: property.images[3] || property.images[0],
      description: 'جلسات خارجية راقية مع مساحات خضراء ومدخل سيارة مستمر.',
      hotspots: [
        { id: 'h5', x: 60, y: 50, label: 'المدخل الرئيسي', targetRoom: 'living' }
      ]
    }
  ];

  const [activeRoomIndex, setActiveRoomIndex] = useState(0);
  const activeRoom = rooms[activeRoomIndex];

  // 360 Viewport controls state
  const [rotation, setRotation] = useState(0); // 0 to 360 deg
  const [zoom, setZoom] = useState(1); // 1 to 2x
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [activeHotspotDetail, setActiveHotspotDetail] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-rotation effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isAutoRotate && !isDragging) {
      interval = setInterval(() => {
        setRotation((prev) => (prev + 0.35) % 360);
      }, 30);
    }
    return () => clearInterval(interval);
  }, [isAutoRotate, isDragging]);

  // Mouse drag handlers for interactive 360 pan
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - startX;
    setRotation((prev) => (prev - deltaX * 0.4 + 360) % 360);
    setStartX(e.clientX);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch drag handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setStartX(e.touches[0].clientX);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - startX;
    setRotation((prev) => (prev - deltaX * 0.5 + 360) % 360);
    setStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-2 sm:p-4 transition-opacity">
      <div 
        ref={containerRef}
        className="relative w-full max-w-5xl h-[85vh] sm:h-[90vh] bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col select-none"
      >
        
        {/* Top Control Bar */}
        <div className="absolute top-0 inset-x-0 z-30 p-4 bg-gradient-to-b from-slate-950/90 via-slate-950/40 to-transparent flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
              <Compass className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-black uppercase tracking-wider">
                  360° Virtual Tour
                </span>
                <h3 className="font-extrabold text-sm sm:text-base text-white line-clamp-1">
                  {property.title}
                </h3>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                غرفة: <span className="text-emerald-400 font-bold">{activeRoom.name}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Auto Rotate Toggle */}
            <button
              onClick={() => setIsAutoRotate(!isAutoRotate)}
              className={`p-2.5 rounded-2xl backdrop-blur-md border text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isAutoRotate
                  ? 'bg-emerald-600/90 text-white border-emerald-400 shadow-lg'
                  : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:bg-slate-800'
              }`}
              title={isAutoRotate ? 'إيقاف الدوران التلقائي' : 'تشغيل الدوران التلقائي'}
            >
              {isAutoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span className="hidden sm:inline">{isAutoRotate ? 'دوران تلقائي' : 'تشغيل الدوران'}</span>
            </button>

            {/* Fullscreen Button */}
            <button
              onClick={toggleFullscreen}
              className="p-2.5 rounded-2xl bg-slate-900/80 text-slate-300 border border-slate-700 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
              title="ملء الشاشة"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Close Modal Button */}
            <button
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-rose-500/80 hover:bg-rose-600 text-white border border-rose-400/50 transition-all cursor-pointer shadow-lg"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Interactive 360 Viewport Container */}
        <div 
          className="relative flex-1 w-full h-full overflow-hidden cursor-grab active:cursor-grabbing bg-slate-900"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Panoramic Image with Transform (360 Horizontal Pan Simulation) */}
          <div 
            className="absolute inset-0 w-full h-full transition-transform duration-75 ease-out"
            style={{
              backgroundImage: `url(${activeRoom.image})`,
              backgroundSize: `${220 * zoom}% 100%`,
              backgroundPosition: `${(rotation / 360) * 100}% center`,
              backgroundRepeat: 'repeat-x'
            }}
          />

          {/* Panoramic Light/Vignette Overlay */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-black/40 via-transparent to-black/40" />

          {/* Center Drag Hint Indicator */}
          {!isDragging && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center gap-2 bg-slate-950/70 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl border border-white/10 animate-fade-in opacity-80">
              <Navigation className="w-5 h-5 text-emerald-400 animate-bounce" />
              <span className="text-xs font-extrabold">اسحب بالماوس للاستكشاف 360°</span>
            </div>
          )}

          {/* Compass HUD Overlay */}
          <div className="absolute top-20 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800 text-slate-200 text-xs font-bold shadow-xl">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>زاواية الرؤية: {Math.round(rotation)}°</span>
          </div>

          {/* Interactive Hotspots Overlaid */}
          {activeRoom.hotspots.map((spot) => {
            // Adjust hotspot position relative to current rotation angle
            const adjustedX = (spot.x + (rotation / 360) * 100) % 100;

            return (
              <div
                key={spot.id}
                style={{ left: `${adjustedX}%`, top: `${spot.y}%` }}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2 transition-all duration-100"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (spot.targetRoom) {
                      const idx = rooms.findIndex((r) => r.id === spot.targetRoom);
                      if (idx !== -1) setActiveRoomIndex(idx);
                    } else if (spot.detail) {
                      setActiveHotspotDetail(spot.detail);
                    }
                  }}
                  className="group relative flex items-center gap-2 p-2 rounded-full bg-emerald-500/90 text-white border-2 border-white shadow-xl hover:scale-110 active:scale-95 transition-all cursor-pointer animate-pulse"
                >
                  <Eye className="w-4 h-4 text-white" />
                  <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-extrabold whitespace-nowrap pl-1">
                    {spot.label}
                  </span>
                </button>
              </div>
            );
          })}

          {/* Hotspot Detail Modal Box */}
          {activeHotspotDetail && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 max-w-sm w-11/12 bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 p-4 rounded-2xl shadow-2xl space-y-2 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>تفاصيل التشطيب والمميزات</span>
                </div>
                <button 
                  onClick={() => setActiveHotspotDetail(null)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-medium">
                {activeHotspotDetail}
              </p>
            </div>
          )}

          {/* Zoom & Rotation Controls Bar */}
          <div className="absolute bottom-20 right-4 z-20 flex flex-col gap-1.5">
            <button
              onClick={() => setZoom((z) => Math.min(z + 0.25, 2))}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-md cursor-pointer"
              title="تكبير"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(z - 0.25, 1))}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-md cursor-pointer"
              title="تصغير"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={() => { setRotation(0); setZoom(1); }}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-white border border-slate-700 shadow-md cursor-pointer"
              title="إعادة ضبط الرؤية"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Room Switcher Bar */}
        <div className="z-30 p-3 bg-slate-950/90 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <Info className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="line-clamp-1">{activeRoom.description}</span>
          </div>

          {/* Room Thumbnail Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0">
            {rooms.map((room, idx) => (
              <button
                key={room.id}
                onClick={() => {
                  setActiveRoomIndex(idx);
                  setActiveHotspotDetail(null);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                  activeRoomIndex === idx
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg ring-2 ring-emerald-500/30'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="w-5 h-5 rounded-lg overflow-hidden shrink-0 border border-white/20">
                  <img src={room.image} alt={room.name} className="w-full h-full object-cover" />
                </div>
                <span>{room.name}</span>
              </button>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
};
