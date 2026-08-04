import { PropertyType, ListingType } from '../types';

export interface PropertyRequest {
  id: string;
  clientName: string;
  clientAvatar: string;
  clientType: 'buyer' | 'tenant' | 'investor';
  purpose: ListingType;
  propertyType: PropertyType;
  targetCity: string;
  targetDistricts: string[];
  minBudget: number;
  maxBudget: number;
  minArea: number;
  minRooms: number;
  finishingLevel: string;
  requiredServices: string[];
  requiredFeatures: string[];
  createdAt: string;
  phone: string;
  whatsapp: string;
  notes: string;
  urgency: 'high' | 'medium' | 'normal';
}

export const MOCK_REQUESTS: PropertyRequest[] = [
  {
    id: 'req-1',
    clientName: 'د. خالد العتيبي',
    clientAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    clientType: 'buyer',
    purpose: 'sale',
    propertyType: 'apartment',
    targetCity: 'الرياض',
    targetDistricts: ['الملقا', 'الياسمين', 'النرجس'],
    minBudget: 900000,
    maxBudget: 1300000,
    minArea: 170,
    minRooms: 4,
    finishingLevel: 'سوبر لوكس',
    requiredServices: ['مسجد', 'مدارس', 'سوبرماركت', 'طريق رئيسي'],
    requiredFeatures: ['موقف سيارة', 'مصعد', 'مطبخ راكب', 'دخول ذكي'],
    createdAt: '2026-07-27',
    phone: '+966501112233',
    whatsapp: '966501112233',
    notes: 'مطلوب شقة تمليك مودرن بشمال الرياض مجهزة بمطبخ ومكيفات راكبة جاهزة للسكن الفوري.',
    urgency: 'high'
  },
  {
    id: 'req-2',
    clientName: 'م. سارة السديري',
    clientAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
    clientType: 'investor',
    purpose: 'sale',
    propertyType: 'villa',
    targetCity: 'الرياض',
    targetDistricts: ['الياسمين', 'حطين', 'الملقا'],
    minBudget: 3000000,
    maxBudget: 4200000,
    minArea: 350,
    minRooms: 5,
    finishingLevel: 'سوبر لوكس',
    requiredServices: ['مسجد', 'حدائق', 'مول', 'أمن'],
    requiredFeatures: ['مسبح', 'حديقة', 'تأسيس مصعد', 'غرفة سائق', 'غرفة خادمة'],
    createdAt: '2026-07-26',
    phone: '+966554433221',
    whatsapp: '966554433221',
    notes: 'مطلوب فيلا مودرن مستقلة بمسبح ومساحة حوش واسعة، الدفع كاش.',
    urgency: 'high'
  },
  {
    id: 'req-3',
    clientName: 'الأستاذ فهد الغامدي',
    clientAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    clientType: 'tenant',
    purpose: 'rent',
    propertyType: 'apartment',
    targetCity: 'جدة',
    targetDistricts: ['الشاطئ', 'الروضة', 'المحمدية'],
    minBudget: 40000,
    maxBudget: 75000,
    minArea: 140,
    minRooms: 3,
    finishingLevel: 'لوكس',
    requiredServices: ['كورنيش', 'سوبرماركت', 'صيدلية'],
    requiredFeatures: ['موقف سيارة', 'مصعد', 'مطبخ راكب'],
    createdAt: '2026-07-25',
    phone: '+966567890123',
    whatsapp: '966567890123',
    notes: 'يبحث عن شقة للإيجار السنوي عوائل قرب الكورنيش بقسطين أو أربعة أقساط.',
    urgency: 'medium'
  },
  {
    id: 'req-4',
    clientName: 'شركة الأفق للاستثمار',
    clientAvatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
    clientType: 'investor',
    purpose: 'sale',
    propertyType: 'land',
    targetCity: 'الرياض',
    targetDistricts: ['النرجس', 'العارض', 'الملقا'],
    minBudget: 2500000,
    maxBudget: 6000000,
    minArea: 500,
    minRooms: 0,
    finishingLevel: 'أي تشطيب',
    requiredServices: ['طريق رئيسي', 'أمن'],
    requiredFeatures: [],
    createdAt: '2026-07-24',
    phone: '+966512349876',
    whatsapp: '966512349876',
    notes: 'مطلوب أرض سكنية أو تجارية زاوية بشمال الرياض للشراء المباشر.',
    urgency: 'normal'
  }
];
