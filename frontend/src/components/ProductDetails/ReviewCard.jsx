// components/ProductDetails/ReviewCard.jsx
// Renders a single customer review: rating, author, text, optional images.
// Shows Edit/Delete controls when the review belongs to the logged-in user.

import React from "react";
import { Star, BadgeCheck, Pencil, Trash2 } from "lucide-react";

export default function ReviewCard({ review, isOwn, onEdit, onDelete }) {
  return (
    <div style={{ borderBottom: "1px solid #6C6D6E", padding: "20px 0" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC" }}>
            {isOwn ? "You" : review.author}
          </span>
          {review.verified && (
            <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 10, color: "#5B8C5A", fontFamily: "'Alegreya SC', serif" }}>
              <BadgeCheck size={12} /> Verified Purchase
            </span>
          )}
        </div>
        <span style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
          {new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </div>

      <div style={{ display: "flex", gap: 2, marginBottom: 8 }}>
        {[1, 2, 3, 4, 5].map(i => (
          <Star key={i} size={13} fill={i <= review.rating ? "#FCFFFC" : "none"} stroke={i <= review.rating ? "#FCFFFC" : "#6C6D6E"} />
        ))}
      </div>

      {review.title && (
        <p style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", margin: "0 0 4px" }}>{review.title}</p>
      )}
      <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: 0 }}>{review.text}</p>

      {review.images?.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          {review.images.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`Review photo ${i + 1}`}
              style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 4, border: "1px solid #6C6D6E" }}
            />
          ))}
        </div>
      )}

      {isOwn && (
        <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
          <button
            onClick={onEdit}
            style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "#6C6D6E", fontSize: 11, fontFamily: "'Alegreya SC', serif", cursor: "pointer", padding: 0 }}
          >
            <Pencil size={12} /> Edit
          </button>
          <button
            onClick={onDelete}
            style={{ display: "flex", alignItems: "center", gap: 5, background: "none", border: "none", color: "#C0202A", fontSize: 11, fontFamily: "'Alegreya SC', serif", cursor: "pointer", padding: 0 }}
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}