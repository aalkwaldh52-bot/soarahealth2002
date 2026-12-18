import React, { useMemo, useState } from 'react';
import { ArrowUpLeft, EyeOff, RotateCcw } from 'lucide-react';
import { SMART_AD_PRODUCTS } from './smartAds';
import { AdCategory, AdTelemetry, SmartAdProduct, UserGoal } from './types';
import { GOAL_LABELS } from './nutrition';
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
  const [goalFilter, setGoalFilter] = useState<'all' | 'current'>('current');

  const dismissedIds = Array.isArray(telemetry?.dismissedIds) ? telemetry.dismissedIds : [];
  const mutedCategories = Array.isArray(telemetry?.mutedCategories) ? telemetry.mutedCategories : [];

  const products = useMemo(() => {
    const list = Array.isArray(SMART_AD_PRODUCTS) ? SMART_AD_PRODUCTS : [];
    return list
      .filter((item) => {
        if (!item || dismissedIds.includes(item.id)) return false;
        const catOk = selectedCategory === 'all' || item.category === selectedCategory;
        const targetGoals = Array.isArray(item.targetGoals) ? item.targetGoals : [];
        const goalOk =
          goalFilter === 'all' ||
          targetGoals[0] === userGoal ||
          targetGoals.includes(userGoal);
        return catOk && goalOk;
      })
      .sort((a, b) => {
        const aPrimary = a.targetGoals?.[0] === userGoal ? 1 : 0;
        const bPrimary = b.targetGoals?.[0] === userGoal ? 1 : 0;
        return bPrimary - aPrimary;
      });
  }, [selectedCategory, goalFilter, userGoal, dismissedIds]);

  return (
    <div className="space-y-6">
      <section className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-
