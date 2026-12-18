import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, EyeOff, RotateCcw } from 'lucide-react';
import { SMART_AD_PRODUCTS } from '../data/smartAds';
import { AdCategory, AdTelemetry, SmartAdProduct, UserGoal } from '../types';
import { GOAL_LABELS } from '../utils/nutrition';
import { ProductVisual } from './ProductVisual';

interface SmartMarketplaceViewProps {
  userGoal: UserGoal;
  telemetry: AdTelemetry;
  onInspectProduct: (product: SmartAdProduct) => void;
  onOutboundClick: (product: SmartAdProduct) => void;
  onToggleMuteCategory: (category: AdCategory) => void;
  onRestoreDismissed: () => void;
}

const CATEGORY_FILTERS: { id: 'all' | AdCategory; label: string }[] = [
  { id: 'all', label: 'جميع التوصيات' },
  { id: 'supplements', label: 'مكملات غذائية' },
  { id: 'tools', label: 'أدوات التغذية' },
  { id: 'equipment', label: 'معدات رياضية' },
];

export const SmartMarketplaceView: React.FC<SmartMarketplaceViewProps> = ({
  userGoal,
  telemetry,
  onInspectProduct,
  onOutboundClick,
  onToggleMuteCategory,
  onRestoreDismissed,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AdCategory>('all');
  const [goalFilter, setGoalFilter] = useState<'current' | 'all'>('current');

  const products = useMemo(() => {
    return SMART_AD_PRODUCTS.filter((item) => {
      const catOk = selectedCategory === 'all' || item.category === selectedCategory;
      const goalOk = goalFilter === 'all' || item.targetGoals[0] === userGoal || item.targetGoals.includes(userGoal);
      return catOk && goalOk;
    }).sort((a, b) => {
      const aPrimary = a.targetGoals[0] === userGoal ? 1 : 0;
      const bPrimary = b.targetGoals[0] === userGoal ? 1 : 0;
      return bPrimary - aPrimary;
    });
  }, [selectedCategory, goalFilter, userGoal]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="text-xs text-[#64748B]">
              نظام الإعلانات والتوصيات الذكي
              <span aria-hidden="true"> · </span>
              متوافق مع هدفك: {GOAL_LABELS[userGoal]}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
              مكملات ومعدات مختارة لهدفك الصحي
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              تظهر هذه التوصيات المدعومة بهدوء ودون نوافذ منبثقة بناءً على هدفك اليومي ونقص الماكروز الفعلي، مع خصومات حصرية من شركائنا.
            </p>
          </div>

          {telemetry.dismissedIds.length > 0 && (
            <button
              type="button"
              onClick={onRestoreDismissed}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8E4] rounded-lg cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>إعادة إظهار الإعلانات المخفية ({telemetry.dismissedIds.length})</span>
            </button>
          )}
        </div>

        {/* Interactive Filter Row */}
        <div className="pt-4 border-t border-[#E2E8E4] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg overflow-x-auto">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer smooth-settle ${
                  selectedCategory === cat.id
                    ? 'bg-[#FFFFFF] text-[#0F766E] border border-[#E2E8E4]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg">
            <button
              type="button"
              onClick={() => setGoalFilter('current')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                goalFilter === 'current'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              الأنسب لهدفي
            </button>
            <button
              type="button"
              onClick={() => setGoalFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap cursor-pointer ${
                goalFilter === 'all'
                  ? 'bg-[#0F766E] text-white'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              كل المنتجات
            </button>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => {
          const isMuted = telemetry.mutedCategories.includes(product.category);
          const isBestMatch = product.targetGoals[0] === userGoal;

          return (
            <article
              key={product.id}
              className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <ProductVisual product={product} className="aspect-[4/3] w-full" />

                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span className="truncate">
                      {product.brand}
                      <span aria-hidden="true"> · </span>
                      {product.categoryLabel}
                    </span>
                    {isBestMatch && (
                      <span className="text-[#0F766E] font-medium shrink-0">تطابق عالٍ</span>
                    )}
                  </div>

                  <h2 className="font-display text-base font-semibold text-[#0F172A] leading-snug">
                    {product.title}
                  </h2>

                  <p className="text-xs text-[#475569] leading-relaxed">
                    {product.matchSummary[userGoal]}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-[#E2E8E4] space-y-3">
                <div className="flex items-center justify-between gap-2 tabular-nums">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-lg font-bold text-[#0F172A]">
                      {product.priceSar} ر.س
                    </span>
                    {product.originalPriceSar && (
                      <span className="font-mono text-xs text-[#94A3B8] line-through">
                        {product.originalPriceSar}
                      </span>
                    )}
                  </div>

                  <span className="font-mono text-xs text-[#0F766E]">
                    كود {product.discountCode} (-{product.discountPercent}%)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onInspectProduct(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg smooth-settle cursor-pointer whitespace-nowrap"
                  >
                    <span>التفاصيل ورابط المتجر</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <a
                    href={product.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => onOutboundClick(product)}
                    aria-label={`فتح صفحة ${product.title} عند ${product.partnerName}`}
                    title={`فتح في ${product.partnerName}`}
                    className="px-3 py-2 rounded-lg border border-[#E2E8E4] bg-[#F8FAF9] hover:bg-[#EFF4F2] text-xs font-medium text-[#0F172A] whitespace-nowrap smooth-settle"
                  >
                    {product.partnerName}
                  </a>

                  <button
                    type="button"
                    onClick={() => onToggleMuteCategory(product.category)}
                    title={isMuted ? 'إلغاء كتم هذه الفئة' : 'كتم هذه الفئة من اللوحة'}
                    className={`p-2 rounded-lg border text-xs cursor-pointer smooth-settle ${
                      isMuted
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8FAF9] text-[#64748B] border-[#E2E8E4] hover:text-[#0F172A]'
                    }`}
                  >
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
