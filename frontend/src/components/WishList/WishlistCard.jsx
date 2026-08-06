import React, { useState } from "react";
import { X, ShoppingBag, Heart } from "lucide-react";
import ProductImage from "./ProductImage";
import StarRating from "./StarRating";
import BadgePill from "./BadgePill";
import { useNavigate } from "react-router-dom";

export default function WishlistCard({ product, onRemove, onMoveToCart, isAddedToCart }) {
  const [selectedSize, setSelectedSize] = useState("");

  const navigate = useNavigate();

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  return (
    <div
      style={{
        background: "#1D1D1D",
        border: "1px solid #6C6D6E",
        borderRadius: 6,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        transition: "border-color 0.2s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#6C6D6E55")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#6C6D6E")}
    >
      {/* Remove button */}
      <button
        onClick={() => onRemove(product.id)}
        style={{
          position: "absolute", top: 8, right: 8, zIndex: 2,
          background: "#0F0E0Acc", border: "1px solid #6C6D6E",
          borderRadius: "50%", width: 28, height: 28,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <X size={13} stroke="#C0202A" />
      </button>

      {/* Image */}
      <div
        onClick={() => navigate(`/product/${product.id}`)}
        style={{ position: "relative", aspectRatio: "5/6", background: "#1D1D1D" }}>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#6C6D6E", fontSize: 11, fontFamily: "'Alegreya SC', serif" }}>
            No image
          </div>
        )}

        {/* Badge */}
        <div style={{ position: "absolute", top: 8, left: 8 }}>
          {product.badge && <BadgePill text={product.badge} />}
        </div>

        {/* Discount */}
        <div style={{
          position: "absolute", bottom: 8, right: 8,
          background: "#C0202A", color: "#fff",
          fontSize: 10, fontWeight: 700, padding: "2px 6px",
          borderRadius: 3, fontFamily: "'Alegreya SC', serif",
        }}>
          -{discount}%
        </div>

        {/* Wishlisted heart */}
        <div style={{ position: "absolute", bottom: 8, left: 8 }}>
          <Heart size={16} fill="#C0202A" stroke="#C0202A" />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>

        {/* Category + Name */}
        <div>
          <p style={{ fontSize: 10, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "'Alegreya SC', serif", margin: 0 }}>
            {product.category}
          </p>
          <p
            onClick={() => navigate(`/product/${product.id}`)}
            style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", margin: "3px 0 0", lineHeight: 1.3 }}>
            {product.name}
          </p>
        </div>

        {/* Rating */}
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: 10, color: "#6C6D6E" }}>({product.reviews})</span>
        </div>

        {/* Price */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#FCFFFC" }}>
            ₹{product.price.toLocaleString()}
          </span>
          <span style={{ fontSize: 11, color: "#6C6D6E", textDecoration: "line-through" }}>
            ₹{product.originalPrice.toLocaleString()}
          </span>
          <span style={{ fontSize: 11, color: "#2ECC71", fontFamily: "'Alegreya SC', serif" }}>
            Save ₹{(product.originalPrice - product.price).toLocaleString()}
          </span>
        </div>

        {/* Size selector */}
        <div>
          <p style={{ fontSize: 10, color: "#6C6D6E", margin: "0 0 5px", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em" }}>
            SELECT SIZE
          </p>
          <div style={{ display: "flex", gap: 5 }}>
            {product.sizes.map((s) => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                style={{
                  width: 34, height: 34, borderRadius: 4, border: "1px solid",
                  borderColor: selectedSize === s ? "#FCFFFC" : "#6C6D6E",
                  background: selectedSize === s ? "#6C6D6E22" : "transparent",
                  color: selectedSize === s ? "#FCFFFC" : "#6C6D6E",
                  fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "'Alegreya SC', serif",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Color dots */}
        <div style={{ display: "flex", gap: 4 }}>
          {product.colors.map((c, i) => (
            <div
              key={i}
              style={{ width: 12, height: 12, borderRadius: "50%", background: c, border: "1.5px solid #6C6D6E" }}
            />
          ))}
        </div>

        {/* CTA Button */}
        <button
          onClick={() => onMoveToCart(product.id)}
          disabled={!selectedSize}
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            width: "100%", padding: "9px 0", borderRadius: 4, border: "none",
            fontSize: 12, fontWeight: 700, letterSpacing: "0.05em",
            cursor: selectedSize ? "pointer" : "not-allowed",
            transition: "background 0.2s",
            background: isAddedToCart
              ? "#2ECC71"
              : selectedSize
                ? "#C0202A"
                : "#6C6D6E",
            color: isAddedToCart ? "#111" : selectedSize ? "#fff" : "#6C6D6E",
          }}
        >
          {isAddedToCart ? (
            <>✓ Added to Cart</>
          ) : (
            <>
              <ShoppingBag size={14} />
              {selectedSize ? "Move to Cart" : "Select a Size"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
