import { Property, PropertyHistoricalPrice } from '../types';

export function generateHistoricalPrices(currentPrice: number, area: number): PropertyHistoricalPrice[] {
  const periods = ['Q1 2024', 'Q2 2024', 'Q3 2024', 'Q4 2024', 'Q1 2025', 'Q2 2025', 'Q3 2025'];
  const startFactor = 0.82;
  const numSteps = periods.length - 1;
  const factorStep = (1 - startFactor) / numSteps;

  return periods.map((period, index) => {
    const variation = index === numSteps ? 0 : (Math.sin(index * 1.8) * 0.012);
    const factor = startFactor + (index * factorStep) + variation;
    const price = Math.round((currentPrice * factor) / 1000) * 1000 || Math.round(currentPrice * factor);
    const pricePerMeter = area > 0 ? Math.round(price / area) : 0;
    return {
      period,
      price,
      pricePerMeter
    };
  });
}

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    title: 'شقة مودرن فاخرة مع بلكونة وبانوراما',
    type: 'apartment',
    listingType: 'sale',
    price: 1150000,
    city: 'الرياض',
    district: 'الملقا',
    area: 195,
    rooms: 4,
    bathrooms: 3,
    description: 'شقة فاخرة بتصميم مودرن في أرقى أحياء شمال الرياض (حي الملقا). تتضمن صالة واسعة بإضاءة طبيعية، مطبخ راكب بالكامل، موقف سيارات خاص تحت الأرض، ونظام دخول ذكي للعمائر.',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['موقف خاص', 'دخول ذكي', 'مكيفات راكبة', 'مطبخ مجهز', 'مصعد إيطالي', 'ضمانات هندسية'],
    lat: 24.8115,
    lng: 46.6119,
    isVerified: true,
    isFeatured: true,
    createdAt: '2026-07-20',
    historicalPrices: generateHistoricalPrices(1150000, 195),
    seller: {
      name: 'شركة المدى العقارية',
      phone: '+966501234567',
      whatsapp: '966501234567',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 1200000,
      pricePerMeter: 5897,
      marketComparison: 'below_market',
      roiPercentage: 8.5,
      aiScore: 9.3,
      summary: 'سعر مميز أقل بنسبة 4% عن متوسط أسعار حي الملقا خلال الربع الحالي، مع عائد إيجاري متوقع قوي براتب إيجاري سنوي يصل لـ 95,000 ريال.'
    }
  },
  {
    id: 'prop-2',
    title: 'فيلا مودرن مع مسبح وحديقة خاصة',
    type: 'villa',
    listingType: 'sale',
    price: 3450000,
    city: 'الرياض',
    district: 'الياسمين',
    area: 380,
    rooms: 6,
    bathrooms: 6,
    description: 'فيلا مودرن مستقلة بشمال الرياض، واجهة مودرن ألمنيوم مع زجاج سيكوريت دبل، مسبح خارجي متصل بجلسة حديقة، ملحق خارجي، غرفة سائق، وتأسيس مصعد.',
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['مسبح خاص', 'حديقة منزلية', 'تأسيس مصعد', 'غرفة سائق', 'غرفة خادمة', 'كاميرات مراقبة'],
    lat: 24.8250,
    lng: 46.6380,
    isVerified: true,
    isFeatured: true,
    createdAt: '2026-07-22',
    historicalPrices: generateHistoricalPrices(3450000, 380),
    seller: {
      name: 'عبدالرحمن العتيبي (المطور)',
      phone: '+966555543210',
      whatsapp: '966555543210',
      type: 'owner',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 3500000,
      pricePerMeter: 9078,
      marketComparison: 'fair',
      roiPercentage: 6.8,
      aiScore: 9.1,
      summary: 'السعر يطابق تماماً القيمة العادلة المعتمدة في حي الياسمين بالنسبة للفلل الذكية حديثة البناء.'
    }
  },
  {
    id: 'prop-3',
    title: 'شقة إطلالة بحرية فاخرة ببرج الكورنيش',
    type: 'apartment',
    listingType: 'sale',
    price: 1850000,
    city: 'جدة',
    district: 'الشاطئ',
    area: 220,
    rooms: 3,
    bathrooms: 3,
    description: 'إطلالة مباشرة خلابة على البحر الأحمر بكورنيش جدة، تشطيبات فندقية درجة أولى، نادي رياضي مشترك، حراسة أمنية 24/7، ومواقف مخصصة.',
    images: [
      'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['إطلالة بحرية', 'جيم مشترك', 'حراسة 24 ساعة', 'خدمة الفندقة', 'بلكونة واسعة'],
    lat: 21.5833,
    lng: 39.1167,
    isVerified: true,
    isFeatured: false,
    createdAt: '2026-07-24',
    historicalPrices: generateHistoricalPrices(1850000, 220),
    seller: {
      name: 'مجموعة البحر الأحمر العقارية',
      phone: '+966541112233',
      whatsapp: '966541112233',
      type: 'agent',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 1900000,
      pricePerMeter: 8409,
      marketComparison: 'below_market',
      roiPercentage: 9.1,
      aiScore: 9.5,
      summary: 'عقار ذو جاذبية إيجارية عالية جداً لموظفي الشركات والسياحة البحرية بجدة.'
    }
  },
  {
    id: 'prop-4',
    title: 'أرض تجارية مميزة على طريق الملك فهد',
    type: 'land',
    listingType: 'sale',
    price: 12000000,
    city: 'الرياض',
    district: 'العارض',
    area: 1200,
    rooms: 0,
    bathrooms: 0,
    description: 'أرض تجارية سكنية واجهة شرقية بطول 30 متر على شارع تجاري 60م، موقع استراتيجي ينفع لإقامة مجمع تجاري مكاتب أو معرض سكن تجاري.',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1628744876497-eb30460be9f6?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['شارع تجاري 60م', 'واجهة شرقية', 'تراخيص معتمدة', 'صك إلكتروني حديث'],
    lat: 24.8700,
    lng: 46.6000,
    isVerified: true,
    isFeatured: false,
    createdAt: '2026-07-25',
    historicalPrices: generateHistoricalPrices(12000000, 1200),
    seller: {
      name: 'الوسيط خالد الشمري',
      phone: '+966567890123',
      whatsapp: '966567890123',
      type: 'agent',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 12500000,
      pricePerMeter: 10000,
      marketComparison: 'fair',
      roiPercentage: 10.2,
      aiScore: 9.6,
      summary: 'فرصة استثمارية وتطويرية عالية النمو نظرًا لاتجاه العمران والتوسع نحو شمال الرياض.'
    }
  },
  {
    id: 'prop-5',
    title: 'مكتب ذكي مؤثث بالكامل ببرج تجاري',
    type: 'office',
    listingType: 'rent',
    price: 140000,
    city: 'الخبر',
    district: 'الحزام الذهبي',
    area: 160,
    rooms: 5,
    bathrooms: 2,
    description: 'مكتب إداري مؤثث بأرقى قطع الأثاث المكتبي الحديث، غرفة اجتماعات مجهزة بشاشة ذكية، كوفي كورنر، إنترنت فايبر سرعة عالية، واستقبال للزوار.',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['مؤثث بالكامل', 'غرفة اجتماعات', 'إنترنت سريع', 'استقبال VIP', 'مواقف مخصصة'],
    lat: 26.2886,
    lng: 50.2083,
    isVerified: true,
    isFeatured: false,
    createdAt: '2026-07-26',
    historicalPrices: generateHistoricalPrices(140000, 160),
    seller: {
      name: 'مكاتب المستقبل للرجال والأعمال',
      phone: '+966533344556',
      whatsapp: '966533344556',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 145000,
      pricePerMeter: 875,
      marketComparison: 'fair',
      roiPercentage: 7.9,
      aiScore: 8.8,
      summary: 'سعر الإيجار السنوي يتماشى مع الأبراج التجارية الفاخرة بالخبر.'
    }
  },
  {
    id: 'prop-6',
    title: 'شاليه وشاطئ خاص بإطلالة هادئة',
    type: 'chalet',
    listingType: 'rent',
    price: 3500,
    city: 'الدمام',
    district: 'حي العزيزية',
    area: 450,
    rooms: 3,
    bathrooms: 4,
    description: 'شاليه راقي للإيجار اليومي أو الأسبوعي مع مسبح مفلتر، مسطحات خضراء، جلسات خارجية مطلة على الخور، منطقة شواء، وألعاب أطفال.',
    images: [
      'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['مسبح مفلتر', 'منطقة شواء', 'مسطحات خضراء', 'ألعاب أطفال', 'خصوصية عالية'],
    lat: 26.4344,
    lng: 50.1033,
    isVerified: true,
    isFeatured: true,
    createdAt: '2026-07-27',
    historicalPrices: generateHistoricalPrices(3500, 450),
    seller: {
      name: 'منتجعات العزيزية',
      phone: '+966599988776',
      whatsapp: '966599988776',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 3800,
      pricePerMeter: 7.7,
      marketComparison: 'below_market',
      roiPercentage: 11.5,
      aiScore: 9.2,
      summary: 'إيجار يومي تنافسي جداً مقارنة بالمنتجعات الشاطئية المجاورة خلال المواسم والإجازات.'
    }
  },
  {
    id: 'prop-7',
    title: 'شقة فاخرة بجوار الحرم المكي الشريف',
    type: 'apartment',
    listingType: 'sale',
    price: 1850000,
    city: 'مكة المكرمة',
    district: 'حي الشوقية',
    area: 180,
    rooms: 5,
    bathrooms: 3,
    description: 'شقة سكنية استثمارية فاخرة تقع في موقع مميز بالقرب من الدائري الثالث وسهولة الوصول للمسجد الحرام. تشطيبات الترا سوبر لوكس وإغلاق الكتروني.',
    images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['قريبة من الحرم', 'دخول ذكي', 'موقف خاص', 'مصعدين', 'مصلى خاص بالعمائر'],
    lat: 21.3891,
    lng: 39.8579,
    isVerified: true,
    isFeatured: true,
    createdAt: '2026-07-28',
    historicalPrices: generateHistoricalPrices(1850000, 180),
    seller: {
      name: 'شركة جوار مكة العقارية',
      phone: '+966511223344',
      whatsapp: '966511223344',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 1900000,
      pricePerMeter: 10277,
      marketComparison: 'below_market',
      roiPercentage: 9.8,
      aiScore: 9.5,
      summary: 'عائد إيجاري موسمي مرتفع جداً في مواسم العمرة والحج.'
    }
  },
  {
    id: 'prop-8',
    title: 'فيلا مودرن مستقلة مع حديقة بانورامية',
    type: 'villa',
    listingType: 'sale',
    price: 1650000,
    city: 'أبها',
    district: 'حي المنسك',
    area: 380,
    rooms: 7,
    bathrooms: 5,
    description: 'فيلا فاخرة بتصميم جبلي حديث ومطلات ساحرة على مرتفعات أبها الجميلة، حوش واسع ومجلس خارجي بتصميم تراثي عسيري حديث.',
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['مطلات جبلية', 'جلسة خارجية', 'تدفئة مركزية', 'مواقف تتسع لسيارتين', 'ديكور عسيري مودرن'],
    lat: 18.2164,
    lng: 42.5053,
    isVerified: true,
    isFeatured: true,
    createdAt: '2026-07-29',
    historicalPrices: generateHistoricalPrices(1650000, 380),
    seller: {
      name: 'مجموعة قمم عسير للتطوير',
      phone: '+966555443322',
      whatsapp: '966555443322',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 1700000,
      pricePerMeter: 4342,
      marketComparison: 'fair',
      roiPercentage: 7.2,
      aiScore: 9.0,
      summary: 'طلب عالي جداً في مواسم الصيف والسياحة الجبلية في منطقة عسير.'
    }
  },
  {
    id: 'prop-9',
    title: 'أرض سكنية تجارية ممتازة بالقرب من نيوم',
    type: 'land',
    listingType: 'sale',
    price: 980000,
    city: 'تبوك',
    district: 'حي المهرجان',
    area: 750,
    rooms: 0,
    bathrooms: 0,
    description: 'أرض بموقع استراتيجي مميز بمدينة تبوك على طريق حيوي متجه لمشاريع نيوم والبحر الأحمر، فرصة ممتازة للمستثمرين وبناء المجمعات.',
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['موقع استثماري', 'قريبة من نيوم', 'مستوية ومجهزة', 'صك إلكتروني موثق'],
    lat: 28.3835,
    lng: 36.5662,
    isVerified: true,
    isFeatured: false,
    createdAt: '2026-07-30',
    historicalPrices: generateHistoricalPrices(980000, 750),
    seller: {
      name: 'مكتب تبوك لخدمات العقار',
      phone: '+966544332211',
      whatsapp: '966544332211',
      type: 'agent',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 1050000,
      pricePerMeter: 1306,
      marketComparison: 'below_market',
      roiPercentage: 12.0,
      aiScore: 9.4,
      summary: 'نمو سعري سريع متوقع نظراً لقربها من النطاق الاقتصادي لمشروع نيوم.'
    }
  },
  {
    id: 'prop-10',
    title: 'شقة فاخرة بتشطيب راقي بقلب القصيم',
    type: 'apartment',
    listingType: 'sale',
    price: 590000,
    city: 'بريدة',
    district: 'حي الصفراء',
    area: 210,
    rooms: 5,
    bathrooms: 3,
    description: 'شقة عائلية كبيرة بتصميم كلاسيكي حديث في حي الصفراء ببريدة. قريبة من المدارس والمراكز التجارية والمستشفيات.',
    images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80'
    ],
    features: ['موقد راكب', 'مصعد حديث', 'موقف مظلل', 'ضمانات السباكة والكهرباء'],
    lat: 26.3260,
    lng: 43.9750,
    isVerified: true,
    isFeatured: false,
    createdAt: '2026-08-01',
    historicalPrices: generateHistoricalPrices(590000, 210),
    seller: {
      name: 'عقارات نجد والقصيم',
      phone: '+966588776655',
      whatsapp: '966588776655',
      type: 'company',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
    },
    aiMetrics: {
      fairPriceEstimate: 620000,
      pricePerMeter: 2809,
      marketComparison: 'below_market',
      roiPercentage: 8.1,
      aiScore: 8.9,
      summary: 'سعر متر مميز جداً بالنسبة للخدمات والموقع الحيوى بمنطقة القصيم.'
    }
  }
];

export const CITIES = [
  { id: 'all', nameAr: 'جميع مدن المملكة (13 منطقة)', nameEn: 'All KSA Regions', region: 'المملكة', lat: 24.7136, lng: 46.6753 },
  { id: 'الرياض', nameAr: 'الرياض', nameEn: 'Riyadh', region: 'الرياض', lat: 24.7136, lng: 46.6753 },
  { id: 'جدة', nameAr: 'جدة', nameEn: 'Jeddah', region: 'مكة المكرمة', lat: 21.5433, lng: 39.1728 },
  { id: 'مكة المكرمة', nameAr: 'مكة المكرمة', nameEn: 'Makkah', region: 'مكة المكرمة', lat: 21.3891, lng: 39.8579 },
  { id: 'المدينة المنورة', nameAr: 'المدينة المنورة', nameEn: 'Madinah', region: 'المدينة المنورة', lat: 24.5247, lng: 39.5692 },
  { id: 'الدمام', nameAr: 'الدمام', nameEn: 'Dammam', region: 'الشرقية', lat: 26.4207, lng: 50.0888 },
  { id: 'الخبر', nameAr: 'الخبر', nameEn: 'Khobar', region: 'الشرقية', lat: 26.2172, lng: 50.1971 },
  { id: 'الأحساء', nameAr: 'الأحساء', nameEn: 'Al Ahsa', region: 'الشرقية', lat: 25.3833, lng: 49.5833 },
  { id: 'أبها', nameAr: 'أبها', nameEn: 'Abha', region: 'عسير', lat: 18.2164, lng: 42.5053 },
  { id: 'تبوك', nameAr: 'تبوك', nameEn: 'Tabuk', region: 'تبوك', lat: 28.3835, lng: 36.5662 },
  { id: 'بريدة', nameAr: 'بريدة', nameEn: 'Buraydah', region: 'القصيم', lat: 26.3260, lng: 43.9750 },
  { id: 'حائل', nameAr: 'حائل', nameEn: 'Hail', region: 'حائل', lat: 27.5236, lng: 41.6961 },
  { id: 'نجران', nameAr: 'نجران', nameEn: 'Najran', region: 'نجران', lat: 17.4933, lng: 44.1277 },
  { id: 'جازان', nameAr: 'جازان', nameEn: 'Jazan', region: 'جازان', lat: 16.8892, lng: 42.5511 },
  { id: 'السكاكا', nameAr: 'السكاكا', nameEn: 'Sakaka', region: 'الجوف', lat: 29.9697, lng: 40.2064 },
  { id: 'عرعر', nameAr: 'عرعر', nameEn: 'Arar', region: 'الحدود الشمالية', lat: 30.9753, lng: 41.0381 },
  { id: 'الباحة', nameAr: 'الباحة', nameEn: 'Al Baha', region: 'الباحة', lat: 20.0129, lng: 41.4676 }
];

export const PROPERTY_TYPES_LIST = [
  { id: 'all', labelAr: 'الكل', labelEn: 'All', iconName: 'Building2' },
  { id: 'apartment', labelAr: 'شقة', labelEn: 'Apartment', iconName: 'Home' },
  { id: 'villa', labelAr: 'فيلا', labelEn: 'Villa', iconName: 'Castle' },
  { id: 'land', labelAr: 'أرض', labelEn: 'Land', iconName: 'MapPin' },
  { id: 'commercial', labelAr: 'تجاري', labelEn: 'Commercial', iconName: 'Store' },
  { id: 'office', labelAr: 'مكتب', labelEn: 'Office', iconName: 'Briefcase' },
  { id: 'chalet', labelAr: 'شاليه', labelEn: 'Chalet', iconName: 'Trees' }
];
