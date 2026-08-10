// components/ProductDetails/ProductDetailsSkeleton.jsx
// Mirrors ProductDetailsPage's grid/spacing so the layout doesn't jump when
// the real product pops in. Pure presentational — no props needed.

import React from "react";

export default function ProductDetailsSkeleton() {
  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body animate-pulse">
      {/* Back link */}
      <div className="max-w-[1200px] mx-auto px-4 pt-5">
        <div className="h-3 w-28 rounded bg-brand-muted/[18%]" />
      </div>

      <div className="product-details-grid max-w-[1200px] mx-auto px-4 pt-5 grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Images */}
        <div>
          <div className="relative aspect-[5/6] bg-brand-muted/[13%] rounded-lg overflow-hidden border border-brand-border mb-2" />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="w-[60px] h-[60px] rounded border-2 border-brand-border bg-brand-muted/[13%] flex-shrink-0"
              />
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <div className="h-[11px] w-1/3 rounded bg-brand-muted/[18%] mb-2.5" />
          <div className="h-7 w-4/5 rounded bg-brand-muted/[18%] mb-2.5" />
          <div className="h-5 w-3/5 rounded bg-brand-muted/[13%] mb-4" />

          {/* Rating */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="w-3.5 h-3.5 rounded-full bg-brand-muted/[18%]" />
              ))}
            </div>
            <div className="h-3 w-20 rounded bg-brand-muted/[13%]" />
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2.5 mb-[18px]">
            <div className="h-7 w-24 rounded bg-brand-muted/[18%]" />
            <div className="h-4 w-16 rounded bg-brand-muted/[13%]" />
            <div className="h-4 w-14 rounded bg-brand-muted/[13%]" />
          </div>

          {/* Colors */}
          <div className="mb-5">
            <div className="h-[11px] w-14 rounded bg-brand-muted/[18%] mb-2" />
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-6 h-6 rounded-full border-2 border-brand-border bg-brand-muted/[13%]" />
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="mb-5">
            <div className="h-[11px] w-16 rounded bg-brand-muted/[18%] mb-2" />
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="w-10 h-10 rounded border border-brand-border bg-brand-muted/[13%]" />
              ))}
            </div>
          </div>

          {/* Stock status */}
          <div className="h-3 w-24 rounded bg-brand-muted/[13%] mb-4" />

          {/* Delivery check */}
          <div className="h-11 w-full rounded border border-brand-border bg-brand-muted/[13%] mb-4" />

          {/* Action buttons */}
          <div className="flex gap-2.5 mb-3.5 flex-wrap">
            <div className="flex-1 min-w-[180px] h-[46px] rounded bg-brand-muted/[18%]" />
            <div className="w-12 h-12 rounded border border-brand-border bg-brand-muted/[13%]" />
            <div className="w-12 h-12 rounded border border-brand-border bg-brand-muted/[13%]" />
          </div>

          {/* Description */}
          <div className="mt-5 flex flex-col gap-2">
            <div className="h-10 w-full rounded border border-brand-border bg-brand-muted/[13%]" />
            <div className="h-10 w-full rounded border border-brand-border bg-brand-muted/[13%]" />
          </div>
        </div>
      </div>
    </div>
  );
}
