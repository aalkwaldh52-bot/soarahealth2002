import React, { useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { AdTelemetry, SubscriptionState, SubscriptionTier } from '../types';

interface MonetizationViewProps {
  subscription: SubscriptionState;
  telemetry: AdTelemetry;
  onSelectTier: (tier: SubscriptionTier) => void;
  onToggleShowAdsInPro: (show: boolean) => void;
}

const PLANS: {
  id: SubscriptionTier;
  audience: string;
  title: string;
  priceSar: number;
  cadence: string;
  limits: string[];
}[] = [
  {
    id: 'free',
    audience: 'للبداية اليومية',
    title: 'الباقة المجانية',
    priceSar: 0,
    cadence: 'مجاناً للأبد · مدعومة بالإعلانات الذكية',
    limits: [
      'حاسبة السعرات والماكروز الكاملة',
      '3 تحليلات وجبات بالذكاء الاصطناعي يومياً',
      'توصيات منتجات ذكية متوافقة مع هدفك',
      'تتبع شرب الماء وسجل الوجبات',
    ],
  },
  {
    id: 'pro_monthly',
    audience: 'للنتائج السريعة والالتزام',
    title: 'سُعرة برو — شهري',
    priceSar: 29,
    cadence: '29 ر.س / شهرياً',
    limits: [
      'تحليل وجبات غير محدود بالنص والصور',
      'خيار تصفح خالٍ تماماً من الإعلانات',
      'تخصيص نسب البروتين والكارب بدقة',
      'أولوية في خصومات الشركاء حتى 20%',
    ],
  },
  {
    id: 'pro_annual',
    audience: 'للمحترفين وأفضل قيمة',
    title: 'سُعرة برو — سنوي',
    priceSar: 249,
    cadence: '249 ر.س / سنوياً (توفير 28%)',
    limits: [
      'جميع مزايا باقة برو الشهرية',
      'تحليل وجبات بالذكاء الاصطناعي بلا حدود',
      'تصدير التقارير الأسبوعية والوزن',
      'تحكم كامل في إظهار أو إخفاء التوصيات',
    ],
  },
];

export const MonetizationView: React.FC<MonetizationViewProps> = ({
  subscription,
  telemetry,
  onSelectTier,
  onToggleShowAdsInPro,
}) => {
  // Interactive Business Profit Simulator Inputs
  const [monthlyUsers, setMonthlyUsers] = useState(15000);
  const [proConversionPct, setProConversionPct] = useState(4.5);
  const [adCtrPct, setAdCtrPct] = useState(3.2);
  const [affiliateConvPct, setAffiliateConvPct] = useState(4.0);

  const isPro = subscription.tier !== 'free';

  // Live session revenue calculation
  const liveSubscriptionRevenue =
    subscription.tier === 'pro_monthly' ? 29 : subscription.tier === 'pro_annual' ? 249 : 0;
  const totalLiveRevenue = Number(
    (telemetry.estimatedAdRevenueSar + liveSubscriptionRevenue).toFixed(2)
  );
  const liveCtr =
    telemetry.impressions > 0
      ? ((telemetry.clicks / telemetry.impressions) * 100).toFixed(1)
      : '0.0';

  // Projection model calculations
  const proSubscribers = Math.round(monthlyUsers * (proConversionPct / 100));
  const freeUsers = Math.max(0, monthlyUsers - proSubscribers);
  const projectedSubscriptionMrr = proSubscribers * 29;
  const monthlyImpressions = freeUsers * 18; // ~18 unobtrusive contextual impressions per free user/month
  const monthlyAdClicks = Math.round(monthlyImpressions * (adCtrPct / 100));
  const projectedCpcRevenue = Math.round(monthlyAdClicks * 1.45);
  const projectedAffiliateOrders = Math.round(monthlyAdClicks * (affiliateConvPct / 100));
  const projectedAffiliateRevenue = Math.round(projectedAffiliateOrders * 26); // avg ~26 SAR commission per order
  const totalMonthlyProjected =
    projectedSubscriptionMrr + projectedCpcRevenue + projectedAffiliateRevenue;
  const totalAnnualProjected = totalMonthlyProjected * 12;

  return (
    <div className="space-y-8">
      {/* Subscription Tiers */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs text-[#64748B] mb-1">نموذج الربح المزدوج: اشتراكات + توصيات ذكية</div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
              الباقات والاشتراكات
            </h1>
          </div>

          {isPro && (
            <label className="inline-flex items-center gap-2.5 px-3.5 py-2 bg-[#FFFFFF] border border-[#E2E8E4] rounded-lg text-xs font-medium text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={!telemetry.showAdsInPro}
                onChange={(e) => onToggleShowAdsInPro(!e.target.checked)}
                className="accent-[#0F766E] w-4 h-4"
              />
              <span>إخفاء الإعلانات الذكية (ميزة برو)</span>
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map((plan) => {
            const isCurrent = subscription.tier === plan.id;
            const isFeatured = plan.id === 'pro_monthly';

            return (
              <div
                key={plan.id}
                className={`bg-[#FFFFFF] rounded-xl p-6 flex flex-col justify-between border ${
                  isCurrent
                    ? 'border-[#0F766E] ring-1 ring-[#0F766E]/20'
                    : isFeatured
                    ? 'border-[#0F172A]'
                    : 'border-[#E2E8E4]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
                    <span>{plan.audience}</span>
                    {isCurrent && (
                      <span className="font-medium text-[#0F766E]">الباقة الحالية</span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-[#0F172A]">
                      {plan.title}
                    </h2>
                    <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                      <span className="font-mono text-3xl font-bold text-[#0F172A]">
                        {plan.priceSar}
                      </span>
                      <span className="text-xs text-[#64748B]">ر.س</span>
                    </div>
                    <div className="text-xs text-[#64748B] mt-1">{plan.cadence}</div>
                  </div>

                  <ul className="pt-4 border-t border-[#E2E8E4] space-y-2.5">
                    {plan.limits.map((limit) => (
                      <li key={limit} className="flex items-start gap-2 text-xs text-[#334155]">
                        <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{limit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTier(plan.id)}
                  disabled={isCurrent}
                  className={`mt-6 w-full py-2.5 px-4 text-xs font-medium rounded-lg smooth-settle whitespace-nowrap cursor-pointer ${
                    isCurrent
                      ? 'bg-[#F8FAF9] text-[#64748B] border border-[#E2E8E4] cursor-default'
                      : plan.id === 'free'
                      ? 'bg-[#F8FAF9] text-[#0F172A] border border-[#E2E8E4] hover:bg-[#EFF4F2]'
                      : 'bg-[#0F766E] text-white hover:bg-[#0D655E]'
                  }`}
                >
                  {isCurrent
                    ? 'مفعلة حالياً'
                    : plan.id === 'free'
                    ? 'العودة للباقة المجانية'
                    : 'تفعيل الباقة الآن'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Revenue Telemetry + Owner Financial Simulator */}
      <section className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 space-y-6">
        <div className="pb-4 border-b border-[#E2E8E4] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs text-[#64748B] mb-1">مؤشرات الأداء المالي الحية</div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              عوائد التطبيق من الإعلانات الذكية والاشتراكات
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#0F766E] font-medium">
            <Crown className="w-4 h-4" aria-hidden="true" />
            <span>محرك ربحي ثنائي المسار</span>
          </div>
        </div>

        {/* Live Telemetry Metrics Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="p-4 bg-[#F8FAF9] rounded-lg border border-[#E2E8E4]">
            <div className="text-xs text-[#64748B]">ظهور الإعلان الذكي</div>
            <div className="font-mono text-xl font-bold text-[#0F172A] mt-1">
              {telemetry.impressions}
            </div>
          </div>
          <div className="p-4 bg-[#F8FAF9] rounded-lg border border-[#E2E8E4]">
            <div className="text-xs text-[#64748B]">النقرات الصادرة للشركاء</div>
            <div className="font-mono text-xl font-bold text-[#0F172A] mt-1">
              {telemetry.clicks}
            </div>
          </div>
          <div className="p-4 bg-[#F8FAF9] rounded-lg border border-[#E2E8E4]">
            <div className="text-xs text-[#64748B]">نسبة النقر (CTR)</div>
            <div className="font-mono text-xl font-bold text-[#0F172A] mt-1">
              {liveCtr}%
            </div>
          </div>
          <div className="p-4 bg-[#0F766E]/8 rounded-lg border border-[#0F766E]/25">
            <div className="text-xs text-[#0F766E]">العائد المسجل (اشتراكات + نقرات)</div>
            <div className="font-mono text-xl font-bold text-[#0F766E] mt-1">
              {totalLiveRevenue} ر.س
            </div>
          </div>
        </div>

        {/* Interactive Business Projection Calculator */}
        <div className="pt-4 border-t border-[#E2E8E4] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <h3 className="font-display text-sm font-semibold text-[#0F172A]">
              حاسبة تقدير الأرباح عند التوسع
            </h3>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#475569]">المستخدمون النشطون شهرياً (MAU)</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {monthlyUsers.toLocaleString('en-US')} مستخدم
                  </span>
                </div>
                <input
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={monthlyUsers}
                  onChange={(e) => setMonthlyUsers(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#475569]">نسبة التحويل إلى باقة برو</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {proConversionPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={15}
                  step={0.5}
                  value={proConversionPct}
                  onChange={(e) => setProConversionPct(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#475569]">نسبة النقر على التوصيات الذكية (CTR)</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {adCtrPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={8}
                  step={0.2}
                  value={adCtrPct}
                  onChange={(e) => setAdCtrPct(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#475569]">نسبة الشراء الفعلي من النقرات (Affiliate)</span>
                  <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                    {affiliateConvPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={affiliateConvPct}
                  onChange={(e) => setAffiliateConvPct(Number(e.target.value))}
                  className="w-full accent-[#0F766E]"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-[#F8FAF9] border border-[#E2E8E4] rounded-xl p-5 space-y-4 tabular-nums">
            <div className="text-xs text-[#64748B]">ملخص الدخل التقديري للمشروع</div>

            <div className="divide-y divide-[#E2E8E4] text-sm">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">
                  عائد الاشتراكات ({proSubscribers.toLocaleString('en-US')} مشترك برو)
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {projectedSubscriptionMrr.toLocaleString('en-US')} ر.س / شهر
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">
                  عائد نقرات الإعلان الذكي ({monthlyAdClicks.toLocaleString('en-US')} نقرة)
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {projectedCpcRevenue.toLocaleString('en-US')} ر.س / شهر
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-[#475569]">
                  عمولات المبيعات ({projectedAffiliateOrders.toLocaleString('en-US')} طلب)
                </span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {projectedAffiliateRevenue.toLocaleString('en-US')} ر.س / شهر
                </span>
              </div>
              <div className="pt-3 flex items-center justify-between">
                <span className="font-semibold text-[#0F172A]">إجمالي الدخل الشهري المتوقع</span>
                <span className="font-mono text-xl font-bold text-[#0F766E]">
                  {totalMonthlyProjected.toLocaleString('en-US')} ر.س
                </span>
              </div>
              <div className="pt-2.5 flex items-center justify-between text-xs text-[#475569]">
                <span>الإيراد السنوي الإجمالي (ARR)</span>
                <span className="font-mono font-semibold text-[#0F172A]">
                  {totalAnnualProjected.toLocaleString('en-US')} ر.س / سنة
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
