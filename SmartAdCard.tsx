import React, { useState } from 'react';
import { ArrowUpLeft, Check, Copy, X } from 'lucide-react';
import { SmartAdProduct, UserGoal } from '../types';
import { ProductVisual } from './ProductVisual';

interface SmartAdCardProps {
  product: SmartAdProduct;
  userGoal: UserGoal;
  reasonContext: string;
  onInspect: (product: SmartAdProduct) => void;
  onDismiss: (productId: string) => void;
}

export const SmartAdCard: React.FC<SmartAdCardProps> = ({
  product,
  userGoal,
  reasonContext,
  onInspect,
  onDismiss,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(product.discountCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <aside
      aria-label="توصية متوافقة مع هدفك"
      className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden"
    >
      {/* Top quiet unboxed metadata row */}
      <div className="px-4 py-2.5 border-b border-[#E2E8E4] flex items-center justify-between gap-2 text-xs text-[#64748B]">
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          <span>اختيار ذكي</span>
          <span aria-hidden="true">·</span>
          <span>إعلان ملائم لهدفك</span>
        </div>
        <button
          type="button"
          onClick={() => onDismiss(product.id)}
          aria-label="إخفاء هذا الإعلان"
          title="غير مهتم"
          className="p-1 text-[#64748B] hover:text-[#0F172A] rounded-md smooth-settle cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Product image */}
      <ProductVisual product={product} className="aspect-[16/10] w-full" />

      {/* Content */}
      <div className="p-4 space-y-3">
        <div>
          <div className="text-xs text-[#64748B] mb-1">
            {product.brand}
            <span aria-hidden="true"> · </span>
            {product.categoryLabel}
          </div>
          <h3 className="font-display text-sm font-semibold text-[#0F172A] leading-snug">
            {product.title}
          </h3>
        </div>

        <p className="text-xs text-[#475569] leading-relaxed">
          {reasonContext || product.matchSummary[userGoal]}
        </p>

        {/* Price and Discount code */}
        <div className="pt-2.5 border-t border-[#E2E8E4] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="font-mono text-base font-semibold text-[#0F172A]">
              {product.priceSar} ر.س
            </span>
            {product.originalPriceSar && (
              <span className="font-mono text-xs text-[#94A3B8] line-through">
                {product.originalPriceSar}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[#0F766E] hover:text-[#0D655E] py-1 px-2 rounded-md border border-[#E2E8E4] bg-[#F8FAF9] cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3" aria-hidden="true" />
                <span>تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" aria-hidden="true" />
                <span>{product.discountCode}</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-medium text-[#0F172A] bg-[#F8FAF9] hover:bg-[#EFF4F2] border border-[#E2E8E4] rounded-lg smooth-settle cursor-pointer whitespace-nowrap"
        >
          <span>عرض التفاصيل والخصم</span>
          <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};
