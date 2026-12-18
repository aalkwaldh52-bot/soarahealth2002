import React, { useRef, useState } from 'react';
import { Camera, Check, Loader2, Plus, Sparkles, Upload } from 'lucide-react';
import {
  ActivityLevel,
  AppTab,
  DailyTargets,
  Gender,
  MealEntry,
  MealPeriod,
  SubscriptionState,
  UserGoal,
  UserProfile,
} from '../types';
import { ACTIVITY_LABELS, GOAL_LABELS, getTodayKey } from '../utils/nutrition';

interface CalculatorAndScannerViewProps {
  profile: UserProfile;
  targets: DailyTargets;
  subscription: SubscriptionState;
  onSaveProfile: (next: UserProfile) => void;
  onAddMeal: (meal: MealEntry) => void;
  onIncrementAiScan: () => void;
  onNavigateTab: (tab: AppTab) => void;
}

interface AnalyzedMealResult {
  mealName: string;
  servingSize: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  nutritionTip: string;
}

const FREE_DAILY_AI_LIMIT = 3;

export const CalculatorAndScannerView: React.FC<CalculatorAndScannerViewProps> = ({
  profile,
  targets,
  subscription,
  onSaveProfile,
  onAddMeal,
  onIncrementAiScan,
  onNavigateTab,
}) => {
  // Calculator local draft
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  // AI Scanner state
  const [mealDescription, setMealDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState<string>('image/jpeg');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<AnalyzedMealResult | null>(null);
  const [targetPeriod, setTargetPeriod] = useState<MealPeriod>('lunch');
  const [addedToLog, setAddedToLog] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPro = subscription.tier !== 'free';
  const scansRemaining = Math.max(0, FREE_DAILY_AI_LIMIT - subscription.aiScansUsedToday);
  const scanLimitReached = !isPro && scansRemaining === 0;

  const handleSaveCalculator = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setScanError('حجم الصورة كبير جداً. يرجى اختيار صورة أقل من 6 ميغابايت.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        setImagePreview(dataUrl);
        setImageBase64(dataUrl.slice(commaIdx + 1));
        setImageMime(file.type || 'image/jpeg');
        setScanError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (scanLimitReached) {
      setScanError('استنفدت الحد المجاني اليومي (3 تحليلات). قم بالترقية إلى برو للتحليل غير المحدود.');
      return;
    }
    if (!mealDescription.trim() && !imageBase64) {
      setScanError('اكتب وصفاً للوجبة أو ارفع صورة لها أولاً.');
      return;
    }

    setIsAnalyzing(true);
    setScanError(null);
    setScanResult(null);
    setAddedToLog(false);

    try {
      const res = await fetch('/api/analyze-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: mealDescription,
          imageBase64,
          mimeType: imageMime,
          goal: profile.goal,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'تعذر تحليل الوجبة حالياً.');
      }

      setScanResult(payload as AnalyzedMealResult);
      onIncrementAiScan();
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'حدث خطأ أثناء الاتصال بالخادم.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddAnalyzedMeal = () => {
    if (!scanResult) return;
    onAddMeal({
      id: `ai-${Date.now()}`,
      name: scanResult.mealName,
      period: targetPeriod,
      calories: scanResult.calories,
      protein: scanResult.protein,
      carbs: scanResult.carbs,
      fat: scanResult.fat,
      fiber: scanResult.fiber,
      serving: scanResult.servingSize,
      source: 'ai',
      timestamp: new Date().toISOString(),
      dateKey: getTodayKey(),
    });
    setAddedToLog(true);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* BMR / TDEE Calculator */}
      <section
        aria-label="حاسبة السعرات الحرارية"
        className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 flex flex-col justify-between"
      >
        <form onSubmit={handleSaveCalculator} className="space-y-5">
          <div className="pb-4 border-b border-[#E2E8E4]">
            <div className="text-xs text-[#64748B] mb-1">معادلة Mifflin-St Jeor الدقيقة</div>
            <h1 className="font-display text-xl font-bold text-[#0F172A]">
              حاسبة السعرات والماكروز الشخصية
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#334155] mb-1.5">الجنس</label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg">
                {(
                  [
                    { id: 'male', label: 'ذكر' },
                    { id: 'female', label: 'أنثى' },
                  ] as { id: Gender; label: string }[]
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDraft({ ...draft, gender: g.id })}
                    className={`py-1.5 text-xs font-medium rounded-md cursor-pointer smooth-settle ${
                      draft.gender === g.id
                        ? 'bg-[#FFFFFF] text-[#0F766E] border border-[#E2E8E4]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="calc-age" className="block text-xs font-medium text-[#334155] mb-1.5">
                العمر (سنة)
              </label>
              <input
                id="calc-age"
                type="number"
                min={14}
                max={90}
                value={draft.age}
                onChange={(e) => setDraft({ ...draft, age: Math.max(14, Number(e.target.value) || 25) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="calc-weight" className="block text-xs font-medium text-[#334155] mb-1.5">
                الوزن الحالي (كغ)
              </label>
              <input
                id="calc-weight"
                type="number"
                min={35}
                max={250}
                step="0.5"
                value={draft.weightKg}
                onChange={(e) =>
                  setDraft({ ...draft, weightKg: Math.max(35, Number(e.target.value) || 70) })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label htmlFor="calc-height" className="block text-xs font-medium text-[#334155] mb-1.5">
                الطول (سم)
              </label>
              <input
                id="calc-height"
                type="number"
                min={120}
                max={230}
                value={draft.heightCm}
                onChange={(e) =>
                  setDraft({ ...draft, heightCm: Math.max(120, Number(e.target.value) || 170) })
                }
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="calc-activity" className="block text-xs font-medium text-[#334155] mb-1.5">
              مستوى النشاط البدني
            </label>
            <select
              id="calc-activity"
              value={draft.activityLevel}
              onChange={(e) =>
                setDraft({ ...draft, activityLevel: e.target.value as ActivityLevel })
              }
              className="w-full px-3 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
            >
              {(Object.keys(ACTIVITY_LABELS) as ActivityLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {ACTIVITY_LABELS[lvl]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#334155] mb-1.5">الهدف الصحي</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(GOAL_LABELS) as UserGoal[]).map((goalKey) => (
                <button
                  key={goalKey}
                  type="button"
                  onClick={() => setDraft({ ...draft, goal: goalKey, customCalorieTarget: null })}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border smooth-settle text-center cursor-pointer ${
                    draft.goal === goalKey
                      ? 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]'
                      : 'bg-[#F8FAF9] text-[#475569] border-[#E2E8E4] hover:text-[#0F172A]'
                  }`}
                >
                  {goalKey === 'lose' ? 'خسارة الوزن' : goalKey === 'maintain' ? 'ثبات الوزن' : 'بناء العضلات'}
                </button>
              ))}
            </div>
          </div>

          {/* Calculated Readout */}
          <div className="pt-4 border-t border-[#E2E8E4] grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-[#F8FAF9] rounded-lg">
              <div className="text-[11px] text-[#64748B]">الحرق الأساسي BMR</div>
              <div className="font-mono text-base font-semibold text-[#0F172A] tabular-nums mt-0.5">
                {targets.bmr}
              </div>
            </div>
            <div className="p-3 bg-[#F8FAF9] rounded-lg">
              <div className="text-[11px] text-[#64748B]">احتياج الثبات TDEE</div>
              <div className="font-mono text-base font-semibold text-[#0F172A] tabular-nums mt-0.5">
                {targets.tdee}
              </div>
            </div>
            <div className="p-3 bg-[#0F766E]/8 rounded-lg">
              <div className="text-[11px] text-[#0F766E]">الهدف المقترح</div>
              <div className="font-mono text-base font-bold text-[#0F766E] tabular-nums mt-0.5">
                {targets.calories}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-1">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>تم تحديث أهدافك اليومية وتوصيات المنتجات</span>
              </span>
            ) : (
              <span className="text-xs text-[#64748B] tabular-nums">
                بروتين {targets.proteinG}غ · كارب {targets.carbsG}غ · دهون {targets.fatG}غ
              </span>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg smooth-settle whitespace-nowrap cursor-pointer"
            >
              حفظ واعتماد الهدف
            </button>
          </div>
        </form>
      </section>

      {/* AI Meal Scanner */}
      <section
        aria-label="الماسح الذكي للوجبات"
        className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden flex flex-col"
      >
        {/* Editorial Hero Header Image */}
        <div className="relative h-44 bg-[#F1F5F3] overflow-hidden">
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="صورة الوجبة المرفوعة للتحليل"
              className="w-full h-full object-cover"
            />
          ) : !heroImgFailed ? (
            <img
              src="/src/assets/images/hero_nutrition_bowl_1797475878327.jpg"
              alt="طبق صحي متوازن عالي البروتين"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#64748B]">
              <Camera className="w-8 h-8" aria-hidden="true" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/30 to-transparent" />
          <div className="absolute bottom-3 right-5 left-5 flex items-end justify-between gap-4 text-white">
            <div>
              <div className="text-xs text-white/80">
                تحليل فوري بالنص أو الصورة
                <span aria-hidden="true"> · </span>
                {isPro ? 'تحليلات غير محدودة (برو)' : `${scansRemaining} / ${FREE_DAILY_AI_LIMIT} متبقية اليوم`}
              </div>
              <h2 className="font-display text-lg font-bold">الماسح الذكي للوجبات</h2>
            </div>
          </div>
        </div>

        <form onSubmit={handleAnalyzeMeal} className="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div>
              <label htmlFor="ai-meal-desc" className="block text-xs font-medium text-[#334155] mb-1.5">
                صف وجبتك بالعربية (المكونات والكمية التقريبية)
              </label>
              <textarea
                id="ai-meal-desc"
                rows={3}
                value={mealDescription}
                onChange={(e) => setMealDescription(e.target.value)}
                placeholder="مثال: صحن كبسة دجاج مع ربع دجاجة مشوية وسلطة خضراء وملعقة طحينة"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E] resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAF9] hover:bg-[#EFF4F2] border border-[#E2E8E4] rounded-lg cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{imagePreview ? 'تغيير صورة الوجبة' : 'إرفاق صورة للوجبة (اختياري)'}</span>
              </button>

              {imagePreview && (
                <button
                  type="button"
                  onClick={() => {
                    setImagePreview(null);
                    setImageBase64(null);
                  }}
                  className="text-xs text-[#64748B] hover:text-[#DC2626] cursor-pointer"
                >
                  إزالة الصورة
                </button>
              )}
            </div>

            {scanError && (
              <div className="p-3.5 rounded-lg bg-[#DC2626]/8 border border-[#DC2626]/20 text-xs text-[#DC2626] flex items-center justify-between gap-3">
                <span>{scanError}</span>
                {scanLimitReached && (
                  <button
                    type="button"
                    onClick={() => onNavigateTab('revenue')}
                    className="px-2.5 py-1 bg-[#DC2626] text-white rounded-md whitespace-nowrap cursor-pointer"
                  >
                    ترقية لبرو
                  </button>
                )}
              </div>
            )}

            {scanResult && (
              <div className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E2E8E4] space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                      {scanResult.mealName}
                    </h3>
                    <div className="text-xs text-[#64748B] mt-0.5">{scanResult.servingSize}</div>
                  </div>
                  <div className="font-mono text-lg font-bold text-[#0F766E] tabular-nums shrink-0">
                    {scanResult.calories} سعرة
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center pt-2 border-t border-[#E2E8E4] tabular-nums">
                  <div>
                    <div className="text-[11px] text-[#64748B]">بروتين</div>
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {scanResult.protein} غ
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">كارب</div>
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {scanResult.carbs} غ
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">دهون</div>
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {scanResult.fat} غ
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B]">ألياف</div>
                    <div className="font-mono text-xs font-semibold text-[#0F172A]">
                      {scanResult.fiber} غ
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#475569] pt-2 border-t border-[#E2E8E4]">
                  {scanResult.nutritionTip}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <select
                    aria-label="فترة الوجبة"
                    value={targetPeriod}
                    onChange={(e) => setTargetPeriod(e.target.value as MealPeriod)}
                    className="px-2.5 py-1.5 text-xs bg-[#FFFFFF] border border-[#E2E8E4] rounded-md"
                  >
                    <option value="breakfast">الفطور</option>
                    <option value="lunch">الغداء</option>
                    <option value="dinner">العشاء</option>
                    <option value="snack">سناك</option>
                  </select>

                  {addedToLog ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E]">
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>أضيفت إلى سجل اليوم</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleAddAnalyzedMeal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>إضافة إلى سجل اليوم</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || scanLimitReached}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-medium text-white bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-50 rounded-lg smooth-settle cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>جاري تحليل المكونات والسعرات...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>احسب السعرات بالذكاء الاصطناعي</span>
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
};
