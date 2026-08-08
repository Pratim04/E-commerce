// components/ProductCard/ProductGridSkeleton.jsx
// Drop-in replacement for the product grid while products are loading.
// Usage: <ProductGridSkeleton count={8} /> in place of the "Loading products..." text.

import React from "react";
import ProductCardSkeleton from "./ProductCardSkeleton";

export default function ProductGridSkeleton({ count = 8, className = "" }) {
    return (
        <div
            className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5 ${className}`}
        >
            {Array.from({ length: count }).map((_, i) => (
                <ProductCardSkeleton key={i} />
            ))}
        </div>
    );
}