import {
  ActivityLevel,
  AdCategory,
  DailyTargets,
  MealEntry,
  SmartAdProduct,
  UserGoal,
  UserProfile,
} from '../types';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

export const GOAL_LABELS: Record<UserGoal, string> = {
  lose: 'خسارة الوزن وتقليل الدهون',
  maintain: 'الحفاظ على الوزن والتوازن',
  gain: 'بناء العضلات والتضخيم النظيف',
};

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'خامل (عمل مكتبي بدون تمرين)',
  light: 'نشاط خفيف (1–3 أيام تمرين)',
  moderate: 'نشاط متوسط (3–5 أيام تمرين)',
  active: 'نشيط (6–7 أيام تمرين)',
  very_active: 'نشاط عالي جداً (مجهود بدني يومي)',
};

export function getTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateDailyTargets(profile: UserProfile): DailyTargets {
  const base =
    10 * profile.weightKg +
    6.25 * profile.heightCm -
    5 * profile.age +
    (profile.gender === 'male' ? 5 : -161);

  const bmr = Math.round(base);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);

  let goalAdjusted = tdee;
  if (profile.goal === 'lose') {
    goalAdjusted = Math.max(1200, tdee - 450);
  } else if (profile.goal === 'gain') {
    goalAdjusted = tdee + 320;
  }

  const calories =
    profile.customCalorieTarget && profile.customCalorieTarget >= 1000
      ? Math.round(profile.customCalorieTarget)
      : goalAdjusted;

  // Macro ratios tailored by goal
  const ratios =
    profile.goal === 'lose'
      ? { protein: 0.34, carbs: 0.36, fat: 0.3 }
      : profile.goal === 'gain'
      ? { protein: 0.28, carbs: 0.48, fat: 0.24 }
      : { protein: 0.28, carbs: 0.42, fat: 0.3 };

  const proteinG = Math.round((calories * ratios.protein) / 4);
  const carbsG = Math.round((calories * ratios.carbs) / 4);
  const fatG = Math.round((calories * ratios.fat) / 9);

  return { bmr, tdee, calories, proteinG, carbsG, fatG };
}

export function summarizeMeals(meals: MealEntry[]) {
  return meals.reduce(
    (acc, m) => ({
      calories: acc.calories + m.calories,
      protein: acc.protein + m.protein,
      carbs: acc.carbs + m.carbs,
      fat: acc.fat + m.fat,
      fiber: acc.fiber + (m.fiber ?? 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}

/**
 * Ranks smart ad recommendations based on the user's primary goal AND live daily macro deficits.
 * Ensures recommendations remain genuinely relevant and non-intrusive.
 */
export function selectContextualAds(
  products: SmartAdProduct[],
  profile: UserProfile,
  targets: DailyTargets,
  consumed: { calories: number; protein: number; carbs: number; fat: number },
  waterMl: number,
  dismissedIds: string[],
  mutedCategories: AdCategory[]
): SmartAdProduct[] {
  const proteinProgress = targets.proteinG > 0 ? consumed.protein / targets.proteinG : 1;
  const waterProgress = profile.waterTargetMl > 0 ? waterMl / profile.waterTargetMl : 1;

  const eligible = products.filter(
    (item) => !dismissedIds.includes(item.id) && !mutedCategories.includes(item.category)
  );

  const scored = eligible.map((item) => {
    let score = 0;

    // Primary goal alignment
    const goalIndex = item.targetGoals.indexOf(profile.goal);
    if (goalIndex === 0) score += 50;
    else if (goalIndex > 0) score += 25;

    // Real-time deficit contextual boost
    if (item.triggerMacroDeficit === 'protein' && proteinProgress < 0.7) {
      score += 35;
    }
    if (item.triggerMacroDeficit === 'water' && waterProgress < 0.5) {
      score += 32;
    }
    if (
      item.triggerMacroDeficit === 'calories' &&
      profile.goal === 'lose' &&
      consumed.calories > targets.calories * 0.6
    ) {
      score += 28;
    }
    if (
      item.triggerMacroDeficit === 'calories' &&
      profile.goal === 'gain' &&
      consumed.calories < targets.calories * 0.65
    ) {
      score += 28;
    }

    // Quality & rating tiebreaker
    score += item.rating * 2;

    return { item, score };
  });

  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.item);
}
