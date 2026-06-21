// components/ProductDetails/ReviewCard.jsx
// Renders a single customer review: rating, author, text, and optional images.

import React from "react";
import { Star, BadgeCheck } from "lucide-react";

export default function ReviewCard({ review }) {
  return (
    <div style={{ borderBottom: "1px solid #2A2820", padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#F0EBE0" }}>{review.author}</span>
          {review.verified && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "#5B8C5A", fontFamily: "monospace" }}>
              <BadgeCheck size={12} /> Verified
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, color: "#4A4535", fontFamily: "monospace" }}>
          {new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </div>

      <div style={{ display: "flex", gap: 2, marginBottom: 8 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <Star key={i} size={13} fill={i <= review.rating ? "#C9A84C" : "none"} stroke={i <= review.rating ? "#C9A84C" : "#3A3528"} />
        ))}
      </div>

      {review.title && (
        <p style={{ fontSize: 13, fontWeight: 600, color: "#F0EBE0", margin: "0 0 4px" }}>{review.title}</p>
      )}
      <p style={{ fontSize: 13, color: "#9A9070", lineHeight: 1.6, margin: 0 }}>{review.text}</p>

      {review.images?.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          {review.images.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`Review photo ${i + 1}`}
              style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 4, border: "1px solid #2A2820" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
