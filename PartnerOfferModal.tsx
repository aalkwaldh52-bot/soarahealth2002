import React, { useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { SmartAdProduct, UserGoal } from '../types';
import { ProductVisual } from './ProductVisual';

interface PartnerOfferModalProps {
  product: SmartAdProduct | null;
  userGoal: UserGoal;
  onClose: () => void;
  onOutboundClick: (product: SmartAdProduct) => void;
}

export const PartnerOfferModal: React.FC<PartnerOfferModalProps> = ({
  product,
  userGoal,
  onClose,
  onOutboundClick,
}) => {
  const [copied, setCopied] = useState(false);

  if (!product) return null;

  const handleCopy = () => {
    navigator.clipboard?.writeText(product.discountCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-offer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[#E2E8E4] flex items-center justify-between gap-4">
          <div className="text-xs text-[#64748B]">
            <span>متجر الشريك</span>
            <span aria-hidden="true"> · </span>
            <span>{product.partnerName}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 text-[#64748B] hover:text-[#0F172A] rounded-md cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ProductVisual product={product} className="aspect-[16/9] w-full" />

        <div className="p-5 space-y-4">
          <div>
            <div className="text-xs text-[#64748B] mb-1">
              {product.brand}
              <span aria-hidden="true"> · </span>
              تقييم {product.rating} / 5
            </div>
            <h2
              id="partner-offer-title"
              className="font-display text-lg font-semibold text-[#0F172A]"
            >
              {product.title}
            </h2>
          </div>

          <p className="text-sm text-[#475569] leading-relaxed">
            {product.matchSummary[userGoal]}
          </p>

          <ul className="space-y-1.5 border-t border-[#E2E8E4] pt-3">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-xs text-[#334155]">
                <Check className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>

          <div className="border-t border-[#E2E8E4] pt-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#64748B]">السعر التقديري (خصم {product.discountPercent}%)</div>
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="font-mono text-xl font-semibold text-[#0F172A]">
                  {product.priceSar} ر.س
                </span>
                {product.originalPriceSar && (
                  <span className="font-mono text-xs text-[#94A3B8] line-through">
                    {product.originalPriceSar} ر.س
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-3 py-2 text-xs font-mono border border-[#E2E8E4] rounded-lg bg-[#F8FAF9] hover:bg-[#EFF4F2] text-[#0F766E] cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>تم نسخ الكود</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>كود الخصم: {product.discountCode}</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8E4] rounded-lg cursor-pointer whitespace-nowrap"
            >
              إغلاق
            </button>
            <a
              href={product.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onOutboundClick(product)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] rounded-lg smooth-settle whitespace-nowrap"
            >
              <span>الانتقال لصفحة المنتج عند {product.partnerName}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
