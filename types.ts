export type UserGoal = 'lose' | 'maintain' | 'gain';

export type ActivityLevel =
  | 'sedentary'
  | 'light'
  | 'moderate'
  | 'active'
  | 'very_active';

export type Gender = 'male' | 'female';

export type MealPeriod = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type AppTab =
  | 'dashboard'
  | 'calculator'
  | 'marketplace'
  | 'revenue'
  | 'privacy'
  | 'contact';

export interface UserProfile {
  name: string;
  gender: Gender;
  age: number;
  weightKg: number;
  heightCm: number;
  activityLevel: ActivityLevel;
  goal: UserGoal;
  customCalorieTarget: number | null;
  waterTargetMl: number;
}

export interface DailyTargets {
  bmr: number;
  tdee: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface MealEntry {
  id: string;
  name: string;
  period: MealPeriod;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  serving: string;
  source: 'library' | 'ai' | 'custom';
  timestamp: string;
  dateKey: string;
}

export interface FoodItem {
  id: string;
  name: string;
  category: 'أطباق عربية' | 'بروتينات' | 'فطور' | 'سناك ومشروبات' | 'كربوهيدرات صحية';
  serving: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export type AdCategory = 'supplements' | 'equipment' | 'tools';

export interface SmartAdProduct {
  id: string;
  title: string;
  brand: string;
  category: AdCategory;
  categoryLabel: string;
  targetGoals: UserGoal[];
  triggerMacroDeficit?: 'protein' | 'calories' | 'water';
  priceSar: number;
  originalPriceSar?: number;
  commissionRate: number;
  cpcSar: number;
  imageUrl?: string;
  visualType: 'image' | 'hydration_vector' | 'fiber_vector';
  partnerName: string;
  productUrl: string;
  discountCode: string;
  discountPercent: number;
  matchSummary: Record<UserGoal, string>;
  highlights: string[];
  rating: number;
}

export interface AdTelemetry {
  impressions: number;
  clicks: number;
  estimatedAdRevenueSar: number;
  dismissedIds: string[];
  mutedCategories: AdCategory[];
  showAdsInPro: boolean;
  clickedProductIds: string[];
}

export type SubscriptionTier = 'free' | 'pro_monthly' | 'pro_annual';

export interface SubscriptionState {
  tier: SubscriptionTier;
  aiScansUsedToday: number;
  lastScanDate: string;
  upgradedAt: string | null;
}

export interface WeightEntry {
  dateKey: string;
  weightKg: number;
}
