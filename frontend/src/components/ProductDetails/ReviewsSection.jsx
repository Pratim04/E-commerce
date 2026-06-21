// components/ProductDetails/ReviewsSection.jsx
// Full reviews block: average rating summary, list of ReviewCards,
// and the WriteReviewForm to submit a new one.

import React, { useState } from "react";
import { Star } from "lucide-react";
import ReviewCard from "./ReviewCard";
import WriteReviewForm from "./WriteReviewForm";
import { getAverageRating } from "../../data/productReviews";

export default function ReviewsSection({ initialReviews }) {
  const [reviews, setReviews] = useState(initialReviews);
  const average = getAverageRating(reviews);

  const handleNewReview = (review) => {
    setReviews(prev => [review, ...prev]);
  };

  // Count per star (5 → 1) for the breakdown bars
  const counts = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));
  const maxCount = Math.max(1, ...counts.map(c => c.count));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#F0EBE0", marginBottom: 24 }}>
        Customer Reviews
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 280px) 1fr", gap: 40, marginBottom: 32 }} className="reviews-summary-grid">

        {/* Left: average rating + breakdown */}
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: "#F0EBE0" }}>{average.toFixed(1)}</span>
            <span style={{ fontSize: 13, color: "#6B6550" }}>out of 5</span>
          </div>
          <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <Star key={i} size={16} fill={i <= Math.round(average) ? "#C9A84C" : "none"} stroke={i <= Math.round(average) ? "#C9A84C" : "#3A3528"} />
            ))}
          </div>
          <p style={{ fontSize: 12, color: "#6B6550", marginBottom: 20 }}>
            Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>

          {counts.map(({ star, count }) => (
            <div key={star} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: "#9A9070", width: 12, fontFamily: "monospace" }}>{star}</span>
              <Star size={11} fill="#C9A84C" stroke="#C9A84C" />
              <div style={{ flex: 1, height: 6, background: "#2A2820", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${(count / maxCount) * 100}%`, height: "100%", background: "#C9A84C" }} />
              </div>
              <span style={{ fontSize: 11, color: "#4A4535", width: 18, textAlign: "right", fontFamily: "monospace" }}>{count}</span>
            </div>
          ))}
        </div>

        {/* Right: write review form */}
        <div>
          <WriteReviewForm onSubmit={handleNewReview} />

          {/* Review list */}
          <div>
            {reviews.length === 0 ? (
              <p style={{ fontSize: 13, color: "#4A4535" }}>No reviews yet. Be the first to share your thoughts.</p>
            ) : (
              reviews.map(review => <ReviewCard key={review.id} review={review} />)
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .reviews-summary-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
