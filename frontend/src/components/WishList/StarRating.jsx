import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ rating }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={11}
          fill={i <= Math.round(rating) ? "#FCFFFC" : "none"}
          stroke={i <= Math.round(rating) ? "#FCFFFC" : "#6C6D6E"}
        />
      ))}
    </div>
  );
}
