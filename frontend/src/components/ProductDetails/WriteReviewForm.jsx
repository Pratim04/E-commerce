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
        className="px-5 py-2.5 rounded border border-brand-gold bg-transparent text-brand-gold text-xs font-semibold font-body tracking-wide cursor-pointer"
      >
        Write a Review
      </button>
    );
  }

  return (
    <div className="bg-brand-dark border border-brand-border rounded-md p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] font-semibold text-brand-heading font-display">
          {isEditing ? "Edit Your Review" : "Write a Review"}
        </span>
        <button
          onClick={() => (isEditing ? onCancelEdit() : resetForm())}
          className="bg-transparent border-none text-brand-description cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Star rating selector */}
      <div className="mb-3.5">
        <p className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase mb-2">
          Your Rating
        </p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(i => (
            <button
              key={i}
              onClick={() => setRating(i)}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(0)}
              className="bg-transparent border-none cursor-pointer p-0.5"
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
      <div className="mb-3.5">
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Review title (optional)"
          className="w-full bg-brand-dark border border-brand-border rounded text-[13px] text-brand-gold outline-none box-border px-3 py-2.5 font-body"
        />
      </div>

      {/* Text */}
      <div className="mb-3.5">
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Share your experience with this product..."
          rows={4}
          className="w-full bg-brand-dark border border-brand-border rounded text-[13px] text-brand-gold outline-none resize-y font-body box-border px-3 py-2.5"
        />
      </div>

      {/* Image upload */}
      <div className="mb-3.5">
        <label
          className={`inline-flex items-center gap-1.5 text-xs text-brand-description border border-dashed border-brand-border rounded px-3.5 py-2 font-body ${
            uploading ? "cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          <ImageIcon size={14} /> {uploading ? "Uploading..." : "Add Photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={handleImageSelect}
            className="hidden"
          />
        </label>

        {images.length > 0 && (
          <div className="flex gap-2 mt-2.5 flex-wrap">
            {images.map((img, i) => (
              <div key={i} className="relative">
                <img src={img} alt={`Upload ${i + 1}`} className="w-14 h-14 object-cover rounded" />
                <button
                  onClick={() => removeImage(i)}
                  className="absolute -top-1.5 -right-1.5 bg-brand-btn text-brand-gold rounded-full w-[18px] h-[18px] border-none cursor-pointer flex items-center justify-center"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-brand-btn mb-3">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={submitting || uploading}
        className={`px-5 py-2.5 rounded border-none text-brand-gold text-xs font-bold font-body tracking-wide ${
          submitting ? "bg-[#7A1620]" : "bg-brand-btn"
        } ${submitting || uploading ? "cursor-not-allowed" : "cursor-pointer"}`}
      >
        {submitting ? "Submitting..." : isEditing ? "Save Changes" : "Submit Review"}
      </button>
    </div>
  );
}