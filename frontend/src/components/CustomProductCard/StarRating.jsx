// components/ProductCard/StarRating.jsx
// Renders a row of 5 gold/empty stars based on a numeric rating.

import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-[3px]">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={11}
          fill={i <= Math.round(rating) ? "#FCFFFC" : "none"}
          className={i <= Math.round(rating) ? "stroke-brand-gold" : "stroke-brand-muted"}
        />
      ))}
    </div>
  );
}