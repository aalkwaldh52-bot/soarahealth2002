import { useEffect, useMemo, useRef, useState } from 'react';
import { SMART_AD_PRODUCTS } from './data/smartAds';
import {
  AdCategory,
  AdTelemetry,
  AppTab,
  MealEntry,
  MealPeriod,
  SmartAdProduct,
  SubscriptionState,
  SubscriptionTier,
  UserGoal,
  UserProfile,
} from './types';
import {
  calculateDailyTargets,
  getTodayKey,
  selectContextualAds,
  summarizeMeals,
} from './utils/nutrition';
import { TopHeader } from './components/TopHeader';
import { DashboardView } from './components/DashboardView';
import { CalculatorAndScannerView } from './components/CalculatorAndScannerView';
import { SmartMarketplaceView } from './components/SmartMarketplaceView';
import { MonetizationView } from './components/MonetizationView';
import { PrivacyPolicyView, ContactUsView } from './components/LegalAndContactViews';
import { AddMealModal } from './components/AddMealModal';
import { PartnerOfferModal } from './components/PartnerOfferModal';

const STORAGE_KEYS = {
  PROFILE: 'soara_profile_v1',
  MEALS: 'soara_meals_v1',
  WATER: 'soara_water_v1',
  TELEMETRY: 'soara_ad_telemetry_v1',
  SUBSCRIPTION: 'soara_subscription_v1',
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'مستخدم سُعرة',
  gender: 'male',
  age: 29,
  weightKg: 82,
  heightCm: 176,
  activityLevel: 'moderate',
  goal: 'lose',
  customCalorieTarget: null,
  waterTargetMl: 2500,
};

const DEFAULT_MEALS: MealEntry[] = [
  {
    id: 'seed-1',
    name: 'فول مدمس بزيت الزيتون',
    period: 'breakfast',
    calories: 260,
    protein: 14,
    carbs: 34,
    fat: 8,
    fiber: 9,
    serving: 'صحن (200 غ)',
    source: 'library',
    timestamp: new Date().toISOString(),
    dateKey: getTodayKey(),
  },
  {
    id: 'seed-2',
    name: 'صدر دجاج مشوي بالأعشاب',
    period: 'lunch',
    calories: 245,
    protein: 45,
    carbs: 0,
    fat: 6,
    fiber: 0,
    serving: '150 غ',
    source: 'library',
    timestamp: new Date().toISOString(),
    dateKey: getTodayKey(),
  },
  {
    id: 'seed-3',
    name: 'أرز بسمتي مسلوق',
    period: 'lunch',
    calories: 205,
    protein: 4,
    carbs: 44,
    fat: 1,
    fiber: 2,
    serving: 'كوب مطبوخ (160 غ)',
    source: 'library',
    timestamp: new Date().toISOString(),
    dateKey: getTodayKey(),
  },
];

const DEFAULT_TELEMETRY: AdTelemetry = {
  impressions: 1,
  clicks: 0,
  estimatedAdRevenueSar: 0,
  dismissedIds: [],
  mutedCategories: [],
  showAdsInPro: false,
  clickedProductIds: [],
};

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  tier: 'free',
  aiScansUsedToday: 0,
  lastScanDate: getTodayKey(),
  upgradedAt: null,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [profile, setProfile] = useState<UserProfile>(() =>
    readStorage(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE)
  );
  const [meals, setMeals] = useState<MealEntry[]>(() =>
    readStorage(STORAGE_KEYS.MEALS, DEFAULT_MEALS)
  );
  const [waterByDate, setWaterByDate] = useState<Record<string, number>>(() =>
    readStorage(STORAGE_KEYS.WATER, { [getTodayKey()]: 1000 })
  );
  const [telemetry, setTelemetry] = useState<AdTelemetry>(() =>
    readStorage(STORAGE_KEYS.TELEMETRY, DEFAULT_TELEMETRY)
  );
  const [subscription, setSubscription] = useState<SubscriptionState>(() => {
    const stored = readStorage(STORAGE_KEYS.SUBSCRIPTION, DEFAULT_SUBSCRIPTION);
    const today = getTodayKey();
    if (stored.lastScanDate !== today) {
      return { ...stored, aiScansUsedToday: 0, lastScanDate: today };
    }
    return stored;
  });

  const [addMealOpen, setAddMealOpen] = useState(false);
  const [defaultMealPeriod, setDefaultMealPeriod] = useState<MealPeriod>('lunch');
  const [inspectedProduct, setInspectedProduct] = useState<SmartAdProduct | null>(null);

  const todayKey = getTodayKey();
  const todayMeals = useMemo(
    () => meals.filter((m) => m.dateKey === todayKey),
    [meals, todayKey]
  );
  const todayWaterMl = waterByDate[todayKey] ?? 0;

  const targets = useMemo(() => calculateDailyTargets(profile), [profile]);
  const consumed = useMemo(() => summarizeMeals(todayMeals), [todayMeals]);

  const rankedAds = useMemo(
    () =>
      selectContextualAds(
        SMART_AD_PRODUCTS,
        profile,
        targets,
        consumed,
        todayWaterMl,
        telemetry.dismissedIds,
        telemetry.mutedCategories
      ),
    [profile, targets, consumed, todayWaterMl, telemetry.dismissedIds, telemetry.mutedCategories]
  );

  const topContextualAd = rankedAds[0] ?? null;

  const adReasonContext = useMemo(() => {
    if (!topContextualAd) return '';
    const remainingProtein = Math.max(0, targets.proteinG - consumed.protein);
    if (
      topContextualAd.triggerMacroDeficit === 'protein' &&
      remainingProtein >= 25
    ) {
      return `متبقي لك ${remainingProtein} غ بروتين لإكمال هدف اليوم — ${topContextualAd.matchSummary[profile.goal]}`;
    }
    if (
      topContextualAd.triggerMacroDeficit === 'water' &&
      todayWaterMl < profile.waterTargetMl * 0.6
    ) {
      return `شربت ${(todayWaterMl / 1000).toFixed(1)} لتر فقط اليوم — ${topContextualAd.matchSummary[profile.goal]}`;
    }
    return topContextualAd.matchSummary[profile.goal];
  }, [topContextualAd, targets.proteinG, consumed.protein, todayWaterMl, profile.waterTargetMl, profile.goal]);

  // Persist changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
  }, [meals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WATER, JSON.stringify(waterByDate));
  }, [waterByDate]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TELEMETRY, JSON.stringify(telemetry));
  }, [telemetry]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(subscription));
  }, [subscription]);

  // Track subtle native ad impression once per active product/tab view
  const lastImpressedRef = useRef<string | null>(null);
  useEffect(() => {
    const isPro = subscription.tier !== 'free';
    const adVisible =
      activeTab === 'dashboard' && topContextualAd !== null && (!isPro || telemetry.showAdsInPro);

    if (adVisible && topContextualAd) {
      const impressionKey = `${todayKey}:${topContextualAd.id}`;
      if (lastImpressedRef.current !== impressionKey) {
        lastImpressedRef.current = impressionKey;
        setTelemetry((prev) => ({
          ...prev,
          impressions: prev.impressions + 1,
        }));
      }
    }
  }, [activeTab, topContextualAd, subscription.tier, telemetry.showAdsInPro, todayKey]);

  const handleNavigateTab = (tab: AppTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAddMeal = (period: MealPeriod = 'lunch') => {
    setDefaultMealPeriod(period);
    setAddMealOpen(true);
  };

  const handleAddMeal = (meal: MealEntry) => {
    setMeals((prev) => [meal, ...prev]);
  };

  const handleDeleteMeal = (id: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  };

  const handleAddWater = (deltaMl: number) => {
    setWaterByDate((prev) => ({
      ...prev,
      [todayKey]: Math.max(0, (prev[todayKey] ?? 0) + deltaMl),
    }));
  };

  const handleChangeGoal = (goal: UserGoal) => {
    setProfile((prev) => ({ ...prev, goal, customCalorieTarget: null }));
  };

  const handleInspectProduct = (product: SmartAdProduct) => {
    setTelemetry((prev) => ({
      ...prev,
      clicks: prev.clicks + 1,
      estimatedAdRevenueSar: Number((prev.estimatedAdRevenueSar + product.cpcSar).toFixed(2)),
      clickedProductIds: prev.clickedProductIds.includes(product.id)
        ? prev.clickedProductIds
        : [...prev.clickedProductIds, product.id],
    }));
    setInspectedProduct(product);
  };

  const handleOutboundClick = (product: SmartAdProduct) => {
    setTelemetry((prev) => ({
      ...prev,
      clicks: prev.clicks + 1,
      estimatedAdRevenueSar: Number((prev.estimatedAdRevenueSar + product.cpcSar).toFixed(2)),
      clickedProductIds: prev.clickedProductIds.includes(product.id)
        ? prev.clickedProductIds
        : [...prev.clickedProductIds, product.id],
    }));
  };

  const handleDismissAd = (productId: string) => {
    setTelemetry((prev) => ({
      ...prev,
      dismissedIds: prev.dismissedIds.includes(productId)
        ? prev.dismissedIds
        : [...prev.dismissedIds, productId],
    }));
  };

  const handleToggleMuteCategory = (category: AdCategory) => {
    setTelemetry((prev) => {
      const exists = prev.mutedCategories.includes(category);
      return {
        ...prev,
        mutedCategories: exists
          ? prev.mutedCategories.filter((c) => c !== category)
          : [...prev.mutedCategories, category],
      };
    });
  };

  const handleRestoreDismissed = () => {
    setTelemetry((prev) => ({ ...prev, dismissedIds: [] }));
  };

  const handleSelectTier = (tier: SubscriptionTier) => {
    setSubscription((prev) => ({
      ...prev,
      tier,
      upgradedAt: tier === 'free' ? null : new Date().toISOString(),
    }));
  };

  const handleToggleShowAdsInPro = (show: boolean) => {
    setTelemetry((prev) => ({ ...prev, showAdsInPro: show }));
  };

  const handleIncrementAiScan = () => {
    setSubscription((prev) => ({
      ...prev,
      aiScansUsedToday: prev.lastScanDate === todayKey ? prev.aiScansUsedToday + 1 : 1,
      lastScanDate: todayKey,
    }));
  };

  const handleResetLocalData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setProfile(DEFAULT_PROFILE);
    setMeals([]);
    setWaterByDate({ [todayKey]: 0 });
    setTelemetry(DEFAULT_TELEMETRY);
    setSubscription(DEFAULT_SUBSCRIPTION);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9] text-[#0F172A]">
      <TopHeader
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        onOpenAddMeal={() => handleOpenAddMeal('lunch')}
      />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-7">
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={profile}
            targets={targets}
            todayMeals={todayMeals}
            waterMl={todayWaterMl}
            subscription={subscription}
            showAdsInPro={telemetry.showAdsInPro}
            contextualAd={topContextualAd}
            adReasonContext={adReasonContext}
            onChangeGoal={handleChangeGoal}
            onOpenAddMeal={handleOpenAddMeal}
            onDeleteMeal={handleDeleteMeal}
            onAddWater={handleAddWater}
            onInspectAd={handleInspectProduct}
            onDismissAd={handleDismissAd}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'calculator' && (
          <CalculatorAndScannerView
            profile={profile}
            targets={targets}
            subscription={subscription}
            onSaveProfile={setProfile}
            onAddMeal={handleAddMeal}
            onIncrementAiScan={handleIncrementAiScan}
            onNavigateTab={handleNavigateTab}
          />
        )}

        {activeTab === 'marketplace' && (
          <SmartMarketplaceView
            userGoal={profile.goal}
            telemetry={telemetry}
            onInspectProduct={handleInspectProduct}
            onOutboundClick={handleOutboundClick}
            onToggleMuteCategory={handleToggleMuteCategory}
            onRestoreDismissed={handleRestoreDismissed}
          />
        )}

        {activeTab === 'revenue' && (
          <MonetizationView
            subscription={subscription}
            telemetry={telemetry}
            onSelectTier={handleSelectTier}
            onToggleShowAdsInPro={handleToggleShowAdsInPro}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyPolicyView onResetLocalData={handleResetLocalData} />
        )}

        {activeTab === 'contact' && <ContactUsView />}
      </main>

      <footer className="border-t border-[#E2E8E4] bg-[#FFFFFF] py-4 px-4 sm:px-6">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>سُعرة — إدارة التغذية والسعرات اليومية</span>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigateTab('marketplace')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              توصيات الهدف
            </button>
            <button
              type="button"
              onClick={() => handleNavigateTab('revenue')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              الباقات وعوائد التطبيق
            </button>
            <button
              type="button"
              onClick={() => handleNavigateTab('privacy')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              سياسة الخصوصية
            </button>
            <button
              type="button"
              onClick={() => handleNavigateTab('contact')}
              className="hover:text-[#0F172A] cursor-pointer"
            >
              تواصل معنا
            </button>
          </div>
        </div>
      </footer>

      <AddMealModal
        isOpen={addMealOpen}
        defaultPeriod={defaultMealPeriod}
        onClose={() => setAddMealOpen(false)}
        onAddMeal={handleAddMeal}
      />

      <PartnerOfferModal
        product={inspectedProduct}
        userGoal={profile.goal}
        onClose={() => setInspectedProduct(null)}
        onOutboundClick={handleOutboundClick}
      />
    </div>
  );
}
