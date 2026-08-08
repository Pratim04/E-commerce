// components/ProductCard/ProductCardSkeleton.jsx
// Mirrors ProductCard's structure/spacing so the grid doesn't jump when real
// products pop in. Pure presentational — no props needed.

import React from "react";

export default function ProductCardSkeleton() {
    return (
        <div className="bg-brand-dark border border-brand-muted rounded-md overflow-hidden flex flex-col animate-pulse">
            {/* Image */}
            <div className="relative aspect-[5/6] bg-brand-muted/[13%]" />

            {/* Info */}
            <div className="px-3 py-2.5 flex flex-col gap-1.5 flex-1">
                <div className="flex flex-col gap-1.5">
                    <div className="h-[9px] w-1/3 rounded bg-brand-muted/[18%]" />
                    <div className="h-[13px] w-4/5 rounded bg-brand-muted/[18%]" />
                </div>

                <div className="h-[10px] w-1/4 rounded bg-brand-muted/[13%]" />

                <div className="flex gap-[3px]">
                    <div className="h-[18px] w-[26px] rounded border border-brand-muted/[33%] bg-brand-muted/[13%]" />
                    <div className="h-[18px] w-[26px] rounded border border-brand-muted/[33%] bg-brand-muted/[13%]" />
                    <div className="h-[18px] w-[26px] rounded border border-brand-muted/[33%] bg-brand-muted/[13%]" />
                </div>

                <div className="flex items-center justify-between mt-auto pt-1">
                    <div className="h-[15px] w-16 rounded bg-brand-muted/[18%]" />
                    <div className="h-[26px] w-16 rounded bg-brand-muted/[13%]" />
                </div>
            </div>
        </div>
    );
}