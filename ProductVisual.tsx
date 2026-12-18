import React, { useState } from 'react';
import { Droplets, Zap, Package } from 'lucide-react';
import { SmartAdProduct } from '../types';

interface ProductVisualProps {
  product: SmartAdProduct;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  product,
  className = 'aspect-[4/3] w-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.visualType === 'image' && product.imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F1F5F3] ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (product.visualType === 'hydration_vector') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#EEF6F5] to-[#E0ECE9] flex flex-col items-center justify-center p-6 ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#CBE0DC] flex items-center justify-center text-[#0F766E] mb-3">
          <Droplets className="w-8 h-8" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <span className="font-mono text-xs text-[#0F766E] tabular-nums tracking-wide">
          1000 ML · THERMAL
        </span>
      </div>
    );
  }

  if (product.visualType === 'fiber_vector') {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] flex flex-col items-center justify-center p-6 ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#D1D5DB] flex items-center justify-center text-[#0F172A] mb-3">
          <Zap className="w-8 h-8" strokeWidth={1.6} aria-hidden="true" />
        </div>
        <span className="font-mono text-xs text-[#334155] tabular-nums tracking-wide">
          5G PURE · 60 SERVINGS
        </span>
      </div>
    );
  }

  // Fallback container if image fails
  return (
    <div
      className={`relative overflow-hidden bg-[#F1F5F3] flex flex-col items-center justify-center p-6 text-[#64748B] ${className}`}
    >
      <Package className="w-8 h-8 mb-2" strokeWidth={1.5} aria-hidden="true" />
      <span className="text-xs font-medium text-center">{product.brand}</span>
    </div>
  );
};
