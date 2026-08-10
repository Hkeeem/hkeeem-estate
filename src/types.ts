export type PropertyType = 'apartment' | 'villa' | 'land' | 'commercial' | 'office' | 'chalet';
export type ListingType = 'sale' | 'rent';

export interface PropertyHistoricalPrice {
  period: string; // e.g., 'Q1 2024', 'Q2 2024', etc.
  price: number;
  pricePerMeter: number;
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  listingType: ListingType;
  price: number;
  city: string;
  district: string;
  area: number; // in m²
  rooms: number;
  bathrooms: number;
  description: string;
  images: string[];
  features: string[];
  lat: number;
  lng: number;
  isVerified: boolean;
  isFeatured: boolean;
  createdAt: string;
  historicalPrices?: PropertyHistoricalPrice[];
  seller: {
    name: string;
    phone: string;
    whatsapp: string;
    type: 'owner' | 'agent' | 'company';
    avatar: string;
  };
  aiMetrics: {
    fairPriceEstimate: number;
    pricePerMeter: number;
    marketComparison: 'fair' | 'above_market' | 'below_market';
    roiPercentage: number;
    aiScore: number;
    summary: string;
  };
}

export interface FilterState {
  city: string;
  type: PropertyType | 'all';
  listingType: ListingType | 'all';
  minPrice: number;
  maxPrice: number;
  minArea: number;
  maxArea: number;
  rooms: number | 'all';
  searchQuery: string;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'ai_score';
}

export interface ValuationResult {
  estimatedFairPrice: number;
  pricePerMeter: number;
  marketComparison: 'fair' | 'above_market' | 'below_market';
  roiPercentage: number;
  aiScore: number;
  summary: string;
  keyPros: string[];
  investmentAdvice: string;
}

export interface YearlyProjection {
  year: string;
  conservativePrice: number;
  realisticPrice: number;
  optimisticPrice: number;
  expectedGrowthPercent: number;
}

export interface FeatureScoreImpact {
  feature: string;
  impactPercent: number;
  description: string;
}

export interface PricePredictionResult {
  currentPrice: number;
  projected3YearPrice: number;
  projected5YearPrice: number;
  total5YearGrowthPercent: number;
  yearlyProjections: YearlyProjection[];
  confidenceScore: number;
  riskLevel: string;
  growthDrivers: string[];
  marketTrendsImpact: string;
  featureScoreImpact: FeatureScoreImpact[];
  recommendation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface MarketTrendData {
  cityOverview: string;
  averagePriceApartment: number;
  averagePriceVilla: number;
  averagePriceLand: number;
  expectedGrowthYearly: string;
  topDistricts: string[];
  aiRecommendation: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  hint?: string;
  category?: string;
  easeFactor?: number;
  interval?: number;
  repetitions?: number;
  nextReviewDate?: string;
  lastReviewedAt?: string;
  status?: 'new' | 'learning' | 'mastered';
}

export interface FlashcardDeck {
  id: string;
  title: string;
  description: string;
  category: string;
  cards: Flashcard[];
  createdAt: string;
  updatedAt: string;
}

export interface QuizLeaderboardEntry {
  id: string;
  userName: string;
  deckId: string;
  deckTitle: string;
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  streak: number;
  badge: string;
  date: string;
  quizType: 'mcq' | 'self_grade';
}

export interface QuizSessionLog {
  id: string;
  deckId: string;
  deckTitle: string;
  date: string;
  score: number;
  totalQuestions: number;
  accuracyPct: number;
  timeSpentSeconds: number;
  quizType: 'mcq' | 'self_grade';
  badge?: string;
}

export interface SavedBuyerProfile {
  id: string;
  title: string;
  purpose: ListingType;
  propertyType: PropertyType | 'all';
  city: string;
  district: string;
  maxBudget: number;
  minArea: number;
  minRooms: number;
  requiredFeatures: string[];
  notificationsEnabled: boolean;
  createdAt: string;
}

export interface RichToast {
  id: string;
  type?: 'match' | 'success' | 'info';
  title?: string;
  message: string;
  matchedProperty?: Property;
  matchPercentage?: number;
  actionLabel?: string;
}

export type ViewTab = 'home' | 'smart_search' | 'map' | 'add' | 'favorites' | 'statistics' | 'profile' | 'deck_builder' | 'alhkmy_store' | 'saudi_services' | 'dashboard' | 'terms' | 'privacy';

export type BadgeCategory = 'decks' | 'streak' | 'goals' | 'accuracy' | 'special';
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface StudyBadge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  category: BadgeCategory;
  categoryLabel: string;
  rarity: BadgeRarity;
  xpReward: number;
  currentProgress: number;
  maxProgress: number;
  unitLabel: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  criteriaRequirement: string;
}
