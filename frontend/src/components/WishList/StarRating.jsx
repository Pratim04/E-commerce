import React from "react";
import { Star } from "lucide-react";

export default function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-[3px]">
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