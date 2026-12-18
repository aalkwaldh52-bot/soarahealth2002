import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { FOOD_LIBRARY } from '../data/foods';
import { FoodItem, MealEntry, MealPeriod } from '../types';
import { getTodayKey } from '../utils/nutrition';

interface AddMealModalProps {
  isOpen: boolean;
  defaultPeriod: MealPeriod;
  onClose: () => void;
  onAddMeal: (meal: MealEntry) => void;
}

const PERIOD_OPTIONS: { id: MealPeriod; label: string }[] = [
  { id: 'breakfast', label: 'الفطور' },
  { id: 'lunch', label: 'الغداء' },
  { id: 'dinner', label: 'العشاء' },
  { id: 'snack', label: 'سناك' },
];

export const AddMealModal: React.FC<AddMealModalProps> = ({
  isOpen,
  defaultPeriod,
  onClose,
  onAddMeal,
}) => {
  const [mode, setMode] = useState<'library' | 'custom'>('library');
  const [period, setPeriod] = useState<MealPeriod>(defaultPeriod);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');

  // Custom meal state
  const [customName, setCustomName] = useState('');
  const [customServing, setCustomServing] = useState('حصة واحدة');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(
    () => ['الكل', 'أطباق عربية', 'فطور', 'بروتينات', 'كربوهيدرات صحية', 'سناك ومشروبات'],
    []
  );

  const filteredFoods = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FOOD_LIBRARY.filter((item) => {
      const catOk = selectedCategory === 'الكل' || item.category === selectedCategory;
      const queryOk = !q || item.name.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [query, selectedCategory]);

  if (!isOpen) return null;

  const handleSelectFood = (food: FoodItem) => {
    onAddMeal({
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: food.name,
      period,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      fiber: food.fiber,
      serving: food.serving,
      source: 'library',
      timestamp: new Date().toISOString(),
      dateKey: getTodayKey(),
    });
    onClose();
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cal = Number(customCalories);
    if (!customName.trim() || !Number.isFinite(cal) || cal <= 0) {
      setFormError('يرجى إدخال اسم الوجبة والسعرات الحرارية بشكل صحيح.');
      return;
    }

    onAddMeal({
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: customName.trim(),
      period,
      calories: Math.round(cal),
      protein: Math.max(0, Math.round(Number(customProtein) || 0)),
      carbs: Math.max(0, Math.round(Number(customCarbs) || 0)),
      fat: Math.max(0, Math.round(Number(customFat) || 0)),
      serving: customServing.trim() || 'حصة قياسية',
      source: 'custom',
      timestamp: new Date().toISOString(),
      dateKey: getTodayKey(),
    });

    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setFormError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-meal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden shadow-lg flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#E2E8E4] flex items-center justify-between gap-4">
          <h2 id="add-meal-title" className="font-display text-base font-semibold text-[#0F172A]">
            تسجيل وجبة جديدة
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Period + Mode Bar */}
        <div className="px-5 py-3 bg-[#F8FAF9] border-b border-[#E2E8E4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#FFFFFF] border border-[#E2E8E4] rounded-lg">
            {PERIOD_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriod(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md smooth-settle whitespace-nowrap cursor-pointer ${
                  period === p.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#FFFFFF] border border-[#E2E8E4] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('library')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md smooth-settle whitespace-nowrap cursor-pointer ${
                mode === 'library'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              قائمة الأطعمة
            </button>
            <button
              type="button"
              onClick={() => setMode('custom')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md smooth-settle whitespace-nowrap cursor-pointer ${
                mode === 'custom'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              إدخال مخصص
            </button>
          </div>
        </div>

        {mode === 'library' ? (
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-4 border-b border-[#E2E8E4] space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[#64748B] absolute right-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث عن وجبة (مثلاً: كبسة، بيض، شوفان، دجاج...)"
                  className="w-full pr-10 pl-4 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer smooth-settle ${
                      selectedCategory === cat
                        ? 'bg-[#0F766E]/10 text-[#0F766E] border border-[#0F766E]/30'
                        : 'bg-[#F8FAF9] text-[#475569] border border-[#E2E8E4] hover:text-[#0F172A]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8E4]">
              {filteredFoods.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#64748B]">
                  لا توجد نتائج مطابقة. يمكنك الانتقال إلى تبويب «إدخال مخصص» لإضافة أي وجبة.
                </div>
              ) : (
                filteredFoods.map((food) => (
                  <div
                    key={food.id}
                    className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-[#F8FAF9] smooth-settle"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#0F172A] truncate">
                        {food.name}
                      </div>
                      <div className="text-xs text-[#64748B] mt-0.5 tabular-nums">
                        {food.serving}
                        <span aria-hidden="true"> · </span>
                        بروتين {food.protein}غ
                        <span aria-hidden="true"> · </span>
                        كارب {food.carbs}غ
                        <span aria-hidden="true"> · </span>
                        دهون {food.fat}غ
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                        {food.calories} سعرة
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectFood(food)}
                        aria-label={`إضافة ${food.name}`}
                        className="p-2 text-[#0F766E] hover:bg-[#0F766E]/10 rounded-lg border border-[#E2E8E4] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleCustomSubmit} className="p-5 space-y-4 overflow-y-auto">
            {formError && (
              <div className="p-3 text-xs text-[#DC2626] bg-[#DC2626]/8 border border-[#DC2626]/20 rounded-lg">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  اسم الوجبة
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="مثال: ساندويتش تونة بالخبز الأسمر"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  حجم الحصة
                </label>
                <input
                  type="text"
                  value={customServing}
                  onChange={(e) => setCustomServing(e.target.value)}
                  placeholder="مثال: 250 غرام"
                  className="w-full px-3 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  السعرات (kcal)
                </label>
                <input
                  type="number"
                  min={1}
                  value={customCalories}
                  onChange={(e) => setCustomCalories(e.target.value)}
                  placeholder="320"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  بروتين (غ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customProtein}
                  onChange={(e) => setCustomProtein(e.target.value)}
                  placeholder="24"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  كارب (غ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customCarbs}
                  onChange={(e) => setCustomCarbs(e.target.value)}
                  placeholder="32"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#334155] mb-1.5">
                  دهون (غ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={customFat}
                  onChange={(e) => setCustomFat(e.target.value)}
                  placeholder="9"
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#475569] border border-[#E2E8E4] rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg cursor-pointer"
              >
                حفظ في سجل اليوم
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
