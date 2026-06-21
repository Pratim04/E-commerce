// components/ProductDetails/WriteReviewForm.jsx
// Form to submit a new review — frontend-only for now (no backend wired).
// Includes rating selector, title, text, and an image upload preview.

import React, { useState } from "react";
import { Star, Image as ImageIcon, X } from "lucide-react";

export default function WriteReviewForm({ onSubmit }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const urls = files.map(f => URL.createObjectURL(f));
    setImages(prev => [...prev, ...urls].slice(0, 4)); // cap at 4 images
  };

  const removeImage = (idx) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = () => {
    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }
    if (!text.trim()) {
      setError("Please write a few words about the product.");
      return;
    }
    setError("");

    onSubmit({
      id: `r-${Date.now()}`,
      author: "You",
      rating,
      date: new Date().toISOString(),
      title: title.trim(),
      text: text.trim(),
      images,
      verified: false,
    });

    // reset
    setRating(0);
    setTitle("");
    setText("");
    setImages([]);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          padding: "10px 20px", borderRadius: 4, border: "1px solid #C9A84C",
          background: "transparent", color: "#C9A84C", fontSize: 12, fontWeight: 600,
          fontFamily: "monospace", letterSpacing: "0.05em", cursor: "pointer",
        }}
      >
        Write a Review
      </button>
    );
  }

  return (
    <div style={{ background: "#1A1910", border: "1px solid #2A2820", borderRadius: 6, padding: 20, marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "#F0EBE0" }}>Write a Review</span>
        <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#6B6550", cursor: "pointer" }}>
          <X size={16} />
        </button>
      </div>

      {/* Star rating selector */}
      <div style={{ marginBottom: 14 }}>
        <p style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>
          Your Rating
        </p>
        <div style={{ display: "flex", gap: 4 }}>
          {[1, 2, 3, 4, 5].map(i => (
            <button
              key={i}
              onClick={() => setRating(i)}
              onMouseEnter={() => setHoverRating(i)}
              onMouseLeave={() => setHoverRating(0)}
              style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}
            >
              <Star
                size={24}
                fill={i <= (hoverRating || rating) ? "#C9A84C" : "none"}
                stroke={i <= (hoverRating || rating) ? "#C9A84C" : "#3A3528"}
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
            width: "100%", background: "#181713", border: "1px solid #2A2820", borderRadius: 4,
            padding: "10px 12px", fontSize: 13, color: "#F0EBE0", outline: "none",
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
            width: "100%", background: "#181713", border: "1px solid #2A2820", borderRadius: 4,
            padding: "10px 12px", fontSize: 13, color: "#F0EBE0", outline: "none", resize: "vertical", fontFamily: "inherit",
          }}
        />
      </div>

      {/* Image upload */}
      <div style={{ marginBottom: 14 }}>
        <label
          style={{
            display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9A9070",
            border: "1px dashed #2A2820", borderRadius: 4, padding: "8px 14px", cursor: "pointer",
          }}
        >
          <ImageIcon size={14} /> Add Photos
          <input type="file" accept="image/*" multiple onChange={handleImageSelect} style={{ display: "none" }} />
        </label>

        {images.length > 0 && (
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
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
        style={{
          padding: "10px 20px", borderRadius: 4, border: "none",
          background: "#C0202A", color: "#fff", fontSize: 12, fontWeight: 700,
          fontFamily: "monospace", letterSpacing: "0.05em", cursor: "pointer",
        }}
      >
        Submit Review
      </button>
    </div>
  );
}
