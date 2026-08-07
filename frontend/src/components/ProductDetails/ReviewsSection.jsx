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
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 16px" }}>
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#FCFFFC", marginBottom: 24 }}>
        Customer Reviews
      </h2>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 280px) 1fr", gap: 40, marginBottom: 32 }} className="reviews-summary-grid">

        {/* Left: average rating + breakdown */}
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 40, fontWeight: 800, color: "#FCFFFC" }}>{average.toFixed(1)}</span>
            <span style={{ fontSize: 13, color: "#6C6D6E" }}>out of 5</span>
          </div>
          <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>
            {[1, 2, 3, 4, 5].map(i => (
              <Star key={i} size={16} fill={i <= Math.round(average) ? "#FCFFFC" : "none"} stroke={i <= Math.round(average) ? "#FCFFFC" : "#6C6D6E"} />
            ))}
          </div>
          <p style={{ fontSize: 12, color: "#6C6D6E", marginBottom: 20 }}>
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
              style={{
                padding: "10px 20px", borderRadius: 4, border: "1px solid #FCFFFC",
                background: "transparent", color: "#FCFFFC", fontSize: 12, fontWeight: 600,
                fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em", cursor: "pointer", marginBottom: 20,
              }}
            >
              Log In to Write a Review
            </button>
          ) : myReview && !editing ? (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 12, color: "#6C6D6E", marginBottom: 8 }}>
                You've already reviewed this product.
              </p>
              <button
                onClick={() => setEditing(true)}
                style={{
                  padding: "8px 16px", borderRadius: 4, border: "1px solid #6C6D6E",
                  background: "#1D1D1D", color: "#FCFFFC", fontSize: 12, fontWeight: 600,
                  fontFamily: "'Alegreya SC', serif", cursor: "pointer",
                }}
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
              <p style={{ fontSize: 13, color: "#6C6D6E" }}>Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p style={{ fontSize: 13, color: "#6C6D6E" }}>No reviews yet. Be the first to share your thoughts.</p>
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