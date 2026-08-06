// components/ProductDetails/WriteReviewForm.jsx
// Form to submit a new review or edit an existing one — fully wired to the
// backend (POST /api/reviews/:productId, PUT /api/reviews/:id).

import React, { useState } from "react";
import { Star, Image as ImageIcon, X } from "lucide-react";
import api from "../../services/api";

export default function WriteReviewForm({ productId, existingReview, onSubmitted, onCancelEdit }) {
  const isEditing = !!existingReview;

  const [open, setOpen]           = useState(isEditing);
  const [rating, setRating]       = useState(existingReview?.rating || 0);
  const [hoverRating, setHover]   = useState(0);
  const [title, setTitle]         = useState(existingReview?.title || "");
  const [text, setText]           = useState(existingReview?.text || "");
  const [images, setImages]       = useState(existingReview?.images || []); // uploaded Cloudinary URLs
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState("");

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (images.length + files.length > 4) {
      setError("You can add up to 4 photos.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const uploadedUrls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append("image", file);
        const res = await api.post("/reviews/upload-image", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        uploadedUrls.push(res.data.url);
      }
      setImages((prev) => [...prev, ...uploadedUrls]);
    } catch (err) {
      setError("Failed to upload photo. Please try again.");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow re-selecting the same file
    }
  };

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const resetForm = () => {
    setRating(0);
    setTitle("");
    setText("");
    setImages([]);
    setError("");
    setOpen(false);
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (!text.trim()) {
      setError("Please write a few words about the product.");
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      if (isEditing) {
        await api.put(`/reviews/${existingReview.id}`, {
          rating, title: title.trim(), text: text.trim(), images,
        });
        onSubmitted({ ...existingReview, rating, title: title.trim(), text: text.trim(), images });
      } else {
        const res = await api.post(`/reviews/${productId}`, {
          rating, title: title.trim(), text: text.trim(), images,
        });
        onSubmitted(res.data.review);
        resetForm();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          padding: "10px 20px", borderRadius: 4, border: "1px solid #FCFFFC",
          background: "transparent", color: "#FCFFFC", fontSize: 12, fontWeight: 600,
          fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em", cursor: "pointer",
        }}
      >
        Write a Review
      </button>
    );
  }

  return (
    <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 6, padding: 20, marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC" }}>
          {isEditing ? "Edit Your Review" : "Write a Review"}
        </span>
        <button
          onClick={() => (isEditing ? onCancelEdit() : resetForm())}
          style={{ background: "none", border: "none", color: "#6C6D6E", cursor: "pointer" }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Star rating selector */}
      <div style={{ marginBottom: 14 }}>
        <p style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
          Your Rating
        </p>
        <div style={{ display: "flex", gap: 4 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <button
              key={i}
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
            >
              <Star
                size={24}
                fill={i <= (hoverRating || rating) ? "#FCFFFC" : "none"}
                stroke={i <= (hoverRating || rating) ? "#FCFFFC" : "#6C6D6E"}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div style={{ marginBottom: 14 }}>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Review title (optional)"
          style={{
            width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4,
            padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", boxSizing: "border-box",
          }}
        />
      </div>

      {/* Text */}
      <div style={{ marginBottom: 14 }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Share your experience with this product..."
          rows={4}
          style={{
            width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4,
            padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", resize: "vertical",
            fontFamily: "inherit", boxSizing: "border-box",
          }}
        />
      </div>

      {/* Image upload */}
      <div style={{ marginBottom: 14 }}>
        <label
          style={{
            display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12,
            color: uploading ? "#6C6D6E" : "#6C6D6E",
            border: "1px dashed #6C6D6E", borderRadius: 4, padding: "8px 14px",
            cursor: uploading ? "not-allowed" : "pointer",
          }}
        >
          <ImageIcon size={14} /> {uploading ? "Uploading..." : "Add Photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={handleImageSelect}
            style={{ display: "none" }}
          />
        </label>

        {images.length > 0 && (
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            {images.map((img, i) => (
              <div key={i} style={{ position: "relative" }}>
                <img src={img} alt={`Upload ${i + 1}`} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 4 }} />
                <button
                  onClick={() => removeImage(i)}
                  style={{
                    position: "absolute", top: -6, right: -6, background: "#C0202A", color: "#fff",
                    borderRadius: "50%", width: 18, height: 18, border: "none", cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p style={{ fontSize: 12, color: "#C0202A", marginBottom: 12 }}>{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting || uploading}
        style={{
          padding: "10px 20px", borderRadius: 4, border: "none",
          background: submitting ? "#7A1620" : "#C0202A", color: "#fff", fontSize: 12, fontWeight: 700,
          fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em",
          cursor: submitting || uploading ? "not-allowed" : "pointer",
        }}
      >
        {submitting ? "Submitting..." : isEditing ? "Save Changes" : "Submit Review"}
      </button>
    </div>
  );
}