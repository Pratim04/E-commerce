// components/ProductDetails/ReviewsSection.jsx
// Full reviews block: average rating summary, list of ReviewCards,
// and the WriteReviewForm to submit/edit a review — all backed by the API.

import React, { useState, useEffect, useCallback } from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ReviewCard from "./ReviewCard";
import WriteReviewForm from "./WriteReviewForm";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function ReviewsSection({ productId }) {
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [reviews, setReviews]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [myReview, setMyReview]       = useState(null); // this user's own review, if any
  const [editing, setEditing]         = useState(false);

  const fetchReviews = useCallback(async () => {
    try {
      const res = await api.get(`/reviews/product/${productId}`);
      setReviews(res.data.reviews);
    } catch (err) {
      console.error("Failed to load reviews:", err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  const fetchMyReview = useCallback(async () => {
    if (!isLoggedIn) return;
    try {
      const res = await api.get(`/reviews/mine/${productId}`);
      if (res.data.review) {
        setMyReview({
          id: res.data.review._id,
          rating: res.data.review.rating,
          title: res.data.review.title,
          text: res.data.review.text,
          images: res.data.review.images,
        });
      }
    } catch (err) {
      console.error("Failed to check existing review:", err);
    }
  }, [productId, isLoggedIn]);

  useEffect(() => {
    fetchReviews();
    fetchMyReview();
  }, [fetchReviews, fetchMyReview]);

  const handleNewReview = (review) => {
    setReviews((prev) => [review, ...prev]);
    setMyReview({ id: review.id, rating: review.rating, title: review.title, text: review.text, images: review.images });
  };

  const handleEditSubmitted = (updated) => {
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
    setMyReview(updated);
    setEditing(false);
  };

  const handleDelete = async (reviewId) => {
    if (!window.confirm("Delete your review? This can't be undone.")) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      setMyReview(null);
    } catch (err) {
      alert("Failed to delete review. Please try again.");
    }
  };

  const average = reviews.length
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  // Count per star (5 → 1) for the breakdown bars
  // const counts = [5, 4, 3, 2, 1].map(star => ({
  //   star,
  //   count: reviews.filter(r => r.rating === star).length,
  // }));
  // const maxCount = Math.max(1, ...counts.map(c => c.count));

  return (
    <div className="max-w-[1200px] mx-auto px-4 py-12">
      <h2 className="text-[22px] font-extrabold text-brand-heading font-display mb-6">
        Customer Reviews
      </h2>

      <div className="grid gap-10 mb-8 reviews-summary-grid" style={{ gridTemplateColumns: "minmax(0, 280px) 1fr" }}>

        {/* Left: average rating + breakdown */}
        <div>
          <div className="flex items-baseline gap-2.5 mb-1.5">
            <span className="text-[40px] font-extrabold text-brand-heading font-display">{average.toFixed(1)}</span>
            <span className="text-[13px] text-brand-description font-body">out of 5</span>
          </div>
          <div className="flex gap-0.5 mb-1.5">
            {[1, 2, 3, 4, 5].map(i => (
              <Star key={i} size={16} fill={i <= Math.round(average) ? "#FCFFFC" : "none"} stroke={i <= Math.round(average) ? "#FCFFFC" : "#6C6D6E"} />
            ))}
          </div>
          <p className="text-xs text-brand-description font-body mb-5">
            Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>

          {/* {counts.map(({ star, count }) => (
            <div key={star} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: "#6C6D6E", width: 12, fontFamily: "'Alegreya SC', serif" }}>
                {star}
              </span>
              <Star size={11} fill="#FCFFFC" stroke="#FCFFFC" />
              <div style={{ flex: 1, height: 6, background: "#6C6D6E", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${(count / maxCount) * 100}%`, height: "100%", background: "#FCFFFC" }} />
              </div>
              <span style={{ fontSize: 11, color: "#6C6D6E", width: 18, textAlign: "right", fontFamily: "'Alegreya SC', serif" }}>
                {count}
              </span>
            </div>
          ))} */}
        </div>

        {/* Right: write/edit review form + review list */}
        <div>
          {!isLoggedIn ? (
            <button
              onClick={() => navigate("/login")}
              className="px-5 py-2.5 rounded border border-brand-gold bg-transparent text-brand-gold text-xs font-semibold font-body tracking-wide cursor-pointer mb-5"
            >
              Log In to Write a Review
            </button>
          ) : myReview && !editing ? (
            <div className="mb-5">
              <p className="text-xs text-brand-description font-body mb-2">
                You've already reviewed this product.
              </p>
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 rounded border border-brand-border bg-brand-dark text-brand-gold text-xs font-semibold font-body cursor-pointer"
              >
                Edit Your Review
              </button>
            </div>
          ) : myReview && editing ? (
            <WriteReviewForm
              productId={productId}
              existingReview={myReview}
              onSubmitted={handleEditSubmitted}
              onCancelEdit={() => setEditing(false)}
            />
          ) : (
            <WriteReviewForm productId={productId} onSubmitted={handleNewReview} />
          )}

          {/* Review list */}
          <div>
            {loading ? (
              <p className="text-[13px] text-brand-description font-body">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-[13px] text-brand-description font-body">No reviews yet. Be the first to share your thoughts.</p>
            ) : (
              reviews.map(review => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  isOwn={isLoggedIn && String(review.userId) === String(user?.id)}
                  onEdit={() => setEditing(true)}
                  onDelete={() => handleDelete(review.id)}
                />
              ))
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