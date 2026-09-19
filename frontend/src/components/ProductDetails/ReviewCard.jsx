// components/ProductDetails/ReviewCard.jsx
// Renders a single customer review: rating, author, text, optional images.
// Shows Edit/Delete controls when the review belongs to the logged-in user.

import React, { useState } from "react";
import { Star, BadgeCheck, Pencil, Trash2, X } from "lucide-react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";

export default function ReviewCard({ review, isOwn, onEdit, onDelete }) {
  // Full-size lightbox for review photos — clicking a thumbnail opens the
  // original image instead of doing nothing.
  const [lightboxImg, setLightboxImg] = useState(null);

  return (
    <div className="border-b border-brand-border py-5">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-brand-gold">
            {isOwn ? "You" : review.author}
          </span>
          {review.verified && (
            <span className="flex items-center gap-[3px] text-[10px] text-brand-success font-display">
              <BadgeCheck size={12} /> Verified Purchase
            </span>
          )}
        </div>
        <span className="text-[11px] text-brand-muted font-display">
          {new Date(review.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </span>
      </div>

      <div className="flex gap-0.5 mb-2">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            size={13}
            fill={i <= review.rating ? "#FCFFFC" : "none"}
            stroke={i <= review.rating ? "#FCFFFC" : "#6C6D6E"}
          />
        ))}
      </div>

      {review.title && (
        <p className="text-[13px] font-semibold text-brand-gold mb-1 mt-0">{review.title}</p>
      )}
      <p className="text-[13px] text-brand-muted leading-relaxed m-0">{review.text}</p>

      {review.images?.length > 0 && (
        <div className="flex gap-2 mt-3">
          {review.images.map((img, i) => (
            <img
              key={i}
              src={getOptimizedImage(img, 150)}
              alt={`Review photo ${i + 1}`}
              onClick={() => setLightboxImg(img)}
              className="w-16 h-16 object-cover rounded border border-brand-border cursor-pointer hover:opacity-80 transition-opacity"
            />
          ))}
        </div>
      )}

      {lightboxImg && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightboxImg(null)}
        >
          <button
            onClick={() => setLightboxImg(null)}
            className="absolute top-4 right-4 text-brand-cream bg-transparent border-none cursor-pointer p-2"
            aria-label="Close"
          >
            <X size={24} />
          </button>
          <img
            src={getOptimizedImage(lightboxImg, 1200)}
            alt="Review photo full size"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full object-contain rounded"
          />
        </div>
      )}

      {isOwn && (
        <div className="flex gap-3.5 mt-3">
          <button
            onClick={onEdit}
            className="flex items-center gap-[5px] bg-transparent border-none text-brand-muted text-[11px] font-display cursor-pointer p-0"
          >
            <Pencil size={12} /> Edit
          </button>
          <button
            onClick={onDelete}
            className="flex items-center gap-[5px] bg-transparent border-none text-brand-btn text-[11px] font-display cursor-pointer p-0"
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}