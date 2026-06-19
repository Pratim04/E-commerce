// components/ProductCard/StarRating.jsx
// Renders a row of 5 gold/empty stars based on a numeric rating.

import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ rating }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={11}
          fill={i <= Math.round(rating) ? "#C9A84C" : "none"}
          stroke={i <= Math.round(rating) ? "#C9A84C" : "#4A4535"}
        />
      ))}
    </div>
  );
}
