import React, { useMemo } from 'react';
import { Crown, Droplets, Plus, Trash2, Utensils } from 'lucide-react';
import {
  AppTab,
  DailyTargets,
  MealEntry,
  MealPeriod,
  SmartAdProduct,
  SubscriptionState,
  UserGoal,
  UserProfile,
} from '../types';
import { GOAL_LABELS, summarizeMeals } from '../utils/nutrition';
import { SmartAdCard } from './SmartAdCard';

interface DashboardViewProps {
  profile: UserProfile;
  targets: DailyTargets;
  todayMeals: MealEntry[];
  waterMl: number;
  subscription: SubscriptionState;
  showAdsInPro: boolean;
  contextualAd: SmartAdProduct | null;
  adReasonContext: string;
  onChangeGoal: (goal: UserGoal) => void;
  onOpenAddMeal: (period?: MealPeriod) => void;
  onDeleteMeal: (id: string) => void;
  onAddWater: (deltaMl: number) => void;
  onInspectAd: (product: SmartAdProduct) => void;
  onDismissAd: (productId: string) => void;
  onNavigateTab: (tab: AppTab) => void;
}

const PERIOD_META: { id: MealPeriod; label: string }[] = [
  { id: 'breakfast', label: 'الفطور' },
  { id: 'lunch', label: 'الغداء' },
  { id: 'dinner', label: 'العشاء' },
  { id: 'snack', label: 'سناك ومشروبات' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  targets,
  todayMeals,
  waterMl,
  subscription,
  showAdsInPro,
  contextualAd,
  adReasonContext,
  onChangeGoal,
  onOpenAddMeal,
  onDeleteMeal,
  onAddWater,
  onInspectAd,
  onDismissAd,
  onNavigateTab,
}) => {
  const consumed = useMemo(() => summarizeMeals(todayMeals), [todayMeals]);

  const remainingCalories = targets.calories - consumed.calories;
  const caloriePct = Math.min(100, Math.round((consumed.calories / Math.max(1, targets.calories)) * 100));
  const isOverCalories = remainingCalories < 0;

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (caloriePct / 100) * ringCircumference;

  const macroRows = [
    {
      label: 'البروتين',
      value: consumed.protein,
      target: targets.proteinG,
      color: 'bg-[#0F766E]',
    },
    {
      label: 'الكربوهيدرات',
      value: consumed.carbs,
      target: targets.carbsG,
      color: 'bg-[#0284C7]',
    },
    {
      label: 'الدهون الصحية',
      value: consumed.fat,
      target: targets.fatG,
      color: 'bg-[#D97706]',
    },
  ];

  const isPro = subscription.tier !== 'free';
  const shouldShowAd = contextualAd !== null && (!isPro || showAdsInPro);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Column: Daily Summary & Meal Log */}
      <div className="lg:col-span-8 space-y-6">
        {/* Daily Calorie & Macro Overview Card */}
        <section
          aria-label="ملخص السعرات اليومي"
          className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8E4]">
            <div>
              <div className="text-xs text-[#64748B] mb-1">
                ملخص اليوم
                <span aria-hidden="true"> · </span>
                {GOAL_LABELS[profile.goal]}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
                توازن السعرات والمغذيات
              </h1>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg">
              {(
                [
                  { id: 'lose', label: 'تنشيف' },
                  { id: 'maintain', label: 'ثبات' },
                  { id: 'gain', label: 'تضخيم' },
                ] as { id: UserGoal; label: string }[]
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onChangeGoal(g.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md smooth-settle whitespace-nowrap cursor-pointer ${
                    profile.goal === g.id
                      ? 'bg-[#FFFFFF] text-[#0F766E] border border-[#E2E8E4]'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-6 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
            {/* Circular Calorie Ring */}
            <div className="md:col-span-5 flex items-center gap-6">
              <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                <svg className="w-36 h-36 -rotate-90" viewBox="0 0 136 136" aria-hidden="true">
                  <circle
                    cx="68"
                    cy="68"
                    r={ringRadius}
                    fill="none"
                    stroke="#E8EFEA"
                    strokeWidth="10"
                  />
                  <circle
                    cx="68"
                    cy="68"
                    r={ringRadius}
                    fill="none"
                    stroke={isOverCalories ? '#DC2626' : '#0F766E'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="smooth-settle"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span
                    className={`font-mono text-2xl font-bold tabular-nums ${
                      isOverCalories ? 'text-[#DC2626]' : 'text-[#0F172A]'
                    }`}
                  >
                    {Math.abs(remainingCalories)}
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {isOverCalories ? 'تجاوزت الهدف' : 'سعرة متبقية'}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div>
                  <div className="text-xs text-[#64748B]">الهدف اليومي</div>
                  <div className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {targets.calories} سعرة
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">المستهلك</div>
                  <div className="font-mono font-semibold text-[#0F766E] tabular-nums">
                    {consumed.calories} سعرة
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#64748B]">النسبة</div>
                  <div className="font-mono text-xs text-[#334155] tabular-nums">
                    {caloriePct}% من الهدف
                  </div>
                </div>
              </div>
            </div>

            {/* Macro Progress Bars */}
            <div className="md:col-span-7 space-y-4 md:border-r md:border-[#E2E8E4] md:pr-8">
              {macroRows.map((macro) => {
                const pct = Math.min(100, Math.round((macro.value / Math.max(1, macro.target)) * 100));
                return (
                  <div key={macro.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0F172A]">{macro.label}</span>
                      <span className="font-mono text-[#475569] tabular-nums">
                        <strong className="text-[#0F172A]">{macro.value}</strong> / {macro.target} غ ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full bg-[#EFF4F2] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full smooth-settle ${macro.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}

              {/* Water Hydration Strip */}
              <div className="pt-3 border-t border-[#E2E8E4] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-[#334155]">
                  <Droplets className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                  <span>شرب الماء:</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {(waterMl / 1000).toFixed(2)} / {(profile.waterTargetMl / 1000).toFixed(1)} لتر
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onAddWater(-250)}
                    disabled={waterMl <= 0}
                    className="px-2.5 py-1 text-xs font-mono border border-[#E2E8E4] rounded-md text-[#475569] hover:text-[#0F172A] disabled:opacity-40 cursor-pointer"
                  >
                    -250 مل
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddWater(250)}
                    className="px-2.5 py-1 text-xs font-mono border border-[#0F766E]/30 bg-[#0F766E]/8 text-[#0F766E] hover:bg-[#0F766E]/15 rounded-md cursor-pointer"
                  >
                    +250 مل
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Daily Meal Log */}
        <section
          aria-label="سجل الوجبات اليومي"
          className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-[#E2E8E4] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0F172A]">
                سجل وجبات اليوم
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                {todayMeals.length} وجبات مسجلة
                <span aria-hidden="true"> · </span>
                إجمالي الألياف {consumed.fiber} غ
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateTab('calculator')}
                className="px-3 py-1.5 text-xs font-medium text-[#0F766E] border border-[#E2E8E4] hover:bg-[#F8FAF9] rounded-lg whitespace-nowrap cursor-pointer"
              >
                تحليل وجبة بالذكاء الاصطناعي
              </button>
              <button
                type="button"
                onClick={() => onOpenAddMeal('lunch')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>إضافة</span>
              </button>
            </div>
          </div>

          {todayMeals.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#F8FAF9] border border-[#E2E8E4] flex items-center justify-center mx-auto text-[#64748B]">
                <Utensils className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-[#0F172A]">لم تسجل أي وجبة اليوم بعد</p>
                <p className="text-xs text-[#64748B] max-w-md mx-auto">
                  ابدأ بإضافة وجبة من القائمة العربية أو استخدم الماسح الذكي لتقدير السعرات فوراً.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenAddMeal('breakfast')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تسجيل أول وجبة</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8E4]">
              {PERIOD_META.map((period) => {
                const items = todayMeals.filter((m) => m.period === period.id);
                const periodCalories = items.reduce((sum, i) => sum + i.calories, 0);

                return (
                  <div key={period.id} className="px-6 py-4">
                    <div className="flex items-center justify-between gap-4 mb-2.5">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#0F172A]">{period.label}</h3>
                        <span className="text-xs font-mono text-[#64748B] tabular-nums">
                          {periodCalories} سعرة
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenAddMeal(period.id)}
                        className="text-xs font-medium text-[#0F766E] hover:text-[#0D655E] cursor-pointer whitespace-nowrap"
                      >
                        + أضف إلى {period.label}
                      </button>
                    </div>

                    {items.length === 0 ? (
                      <p className="text-xs text-[#94A3B8]">لا توجد وجبات مسجلة في هذه الفترة.</p>
                    ) : (
                      <div className="divide-y divide-[#F1F5F3]">
                        {items.map((meal) => (
                          <div
                            key={meal.id}
                            className="py-2.5 flex items-center justify-between gap-4"
                          >
                            <div className="min-w-0">
                              <div className="text-sm text-[#0F172A] font-medium truncate">
                                {meal.name}
                              </div>
                              <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                                {meal.serving}
                                <span aria-hidden="true"> · </span>
                                بروتين {meal.protein}غ
                                <span aria-hidden="true"> · </span>
                                كارب {meal.carbs}غ
                                <span aria-hidden="true"> · </span>
                                دهون {meal.fat}غ
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                                {meal.calories} سعرة
                              </span>
                              <button
                                type="button"
                                onClick={() => onDeleteMeal(meal.id)}
                                aria-label={`حذف ${meal.name}`}
                                className="p-1.5 text-[#94A3B8] hover:text-[#DC2626] rounded-md cursor-pointer smooth-settle"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Contextual Side Rail: Smart Native Ad + Subscription Status */}
      <div className="lg:col-span-4 space-y-5">
        {shouldShowAd && contextualAd && (
          <SmartAdCard
            product={contextualAd}
            userGoal={profile.goal}
            reasonContext={adReasonContext}
            onInspect={onInspectAd}
            onDismiss={onDismissAd}
          />
        )}

        {!shouldShowAd && (
          <div className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-5 space-y-2.5">
            <div className="text-xs text-[#64748B]">
              {isPro && !showAdsInPro ? 'الوضع الخالي من الإعلانات مفعل' : 'توصيات الهدف'}
            </div>
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              مكملات ومعدات متوافقة مع هدفك
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              تصفح الأدوات والمكملات المصنفة حسب احتياجك اليومي في قسم التوصيات الذكية متى شئت.
            </p>
            <button
              type="button"
              onClick={() => onNavigateTab('marketplace')}
              className="text-xs font-medium text-[#0F766E] hover:underline cursor-pointer"
            >
              استعراض توصيات الهدف ←
            </button>
          </div>
        )}

        {/* Subscription / Upgrade Card */}
        <section className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs text-[#64748B]">
              {isPro ? 'عضوية مفعلة' : 'الباقة المجانية'}
            </div>
            <Crown className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
          </div>

          <h3 className="font-display text-sm font-semibold text-[#0F172A]">
            {isPro ? 'أنت مشترك في سُعرة برو' : 'ارفع دقة نتائجك مع سُعرة برو'}
          </h3>

          <p className="text-xs text-[#475569] leading-relaxed">
            {isPro
              ? 'تتمتع الآن بمسح غير محدود للوجبات بالذكاء الاصطناعي وتحكم كامل في عرض التوصيات.'
              : 'افتح تحليلات الماكروز المتقدمة، مسح الوجبات بالصور بلا حدود، وخيار تصفح بدون إعلانات.'}
          </p>

          <button
            type="button"
            onClick={() => onNavigateTab('revenue')}
            className={`w-full py-2 px-4 text-xs font-medium rounded-lg smooth-settle cursor-pointer whitespace-nowrap ${
              isPro
                ? 'bg-[#F8FAF9] text-[#0F172A] border border-[#E2E8E4] hover:bg-[#EFF4F2]'
                : 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
            }`}
          >
            {isPro ? 'إدارة الاشتراك وعوائد التطبيق' : 'عرض باقات برو (ابتداءً من 29 ر.س)'}
          </button>
        </section>
      </div>
    </div>
  );
};
