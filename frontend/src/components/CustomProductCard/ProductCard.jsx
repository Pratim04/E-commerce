// components/ProductCard/ProductCard.jsx
// Uses global CartWishlistContext — no wishlist/cart props needed.
// Clicking heart toggles wishlist; clicking Add puts item in cart (uses first size by default).

import React, { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCartWishlist } from "../../context/CartWishlistContext";
import { useLaunchLock } from "../../context/LaunchLockcontext";
import ProductImage from "./ProductImage";
import StarRating from "./StarRating";
import BadgePill from "./BadgePill";
import NotifyMeButton from "../ProductDetails/NotifyMeButton";

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useCartWishlist();
  const { locked } = useLaunchLock();
  const navigate = useNavigate();
  const [cartError, setCartError] = useState("");

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  const wishlisted = isWishlisted(product.id);

  const goToDetails = () => navigate(`/product/${product.id}`);
  const stopPropagation = (e) => e.stopPropagation();

  const handleAddToCart = async (e) => {
    stopPropagation(e);
    // Use the first available size as default from product listing page
    const defaultSize = product.sizes?.[0] || "M";
    const result = await addToCart({ ...product, image: product.images?.[0] || "" }, defaultSize);
    if (!result.success) {
      setCartError(result.message);
      setTimeout(() => setCartError(""), 2500);
    }
  };

  const handleWishlist = (e) => {
    stopPropagation(e);
    toggleWishlist(product);
  };

  return (
    <div
      onClick={goToDetails}
      style={{
        background: "#1D1D1D",
        border: "1px solid #6C6D6E",
        borderRadius: 6,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        transition: "border-color 0.2s",
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "#6C6D6E55")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = "#6C6D6E")}
    >
      {/* Image */}
      <div style={{ position: "relative", aspectRatio: "5/6", background: "#1D1D1D" }}>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", background: "#1D1D1D", display: "flex", alignItems: "center", justifyContent: "center", color: "#6C6D6E", fontSize: 11, fontFamily: "'Alegreya SC', serif" }}>
            No image
          </div>
        )}

        {/* Top-left: badge + exclusive */}
        <div style={{ position: "absolute", top: 8, left: 8, display: "flex", gap: 4, flexWrap: "wrap" }}>
          {product.badge && <BadgePill text={product.badge} />}
          <span
            style={{
              fontSize: 9, fontWeight: 700, letterSpacing: "0.08em",
              padding: "2px 6px", borderRadius: 3,
              background: "#1D1D1D", border: "1px solid #6C6D6E",
              color: "#FCFFFC", fontFamily: "'Alegreya SC', serif",
            }}
          >
            EXCLUSIVE
          </span>
        </div>

        {/* Top-right: discount */}
        <div
          style={{
            position: "absolute", top: 8, right: 8,
            background: "#C0202A", color: "#fff",
            fontSize: 10, fontWeight: 700,
            padding: "2px 6px", borderRadius: 3, fontFamily: "'Alegreya SC', serif",
          }}
        >
          -{discount}%
        </div>

        {/* Bottom-right: wishlist button */}
        <button
          onClick={handleWishlist}
          title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          style={{
            position: "absolute", bottom: 8, right: 8,
            background: "#1D1D1D", border: "1px solid #6C6D6E",
            borderRadius: "50%", width: 30, height: 30,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <Heart
            size={14}
            fill={wishlisted ? "#C0202A" : "none"}
            stroke={wishlisted ? "#C0202A" : "#6C6D6E"}
          />
        </button>

        {/* Bottom-left: color swatches */}
        <div style={{ position: "absolute", bottom: 8, left: 8, display: "flex", gap: 3 }}>
          {product.colors.map((c, i) => (
            <div
              key={i}
              style={{
                width: 11, height: 11, borderRadius: "50%",
                background: c, border: "1.5px solid #6C6D6E",
              }}
            />
          ))}
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
        <div>
          <p style={{ fontSize: 10, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "'Alegreya SC', serif", margin: 0 }}>
            {product.category}
          </p>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", margin: "2px 0 0", lineHeight: 1.3 }}>
            {product.name}
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: 10, color: "#6C6D6E" }}>({product.reviews})</span>
        </div>

        <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
          {product.sizes.map(s => (
            <span
              key={s}
              style={{
                fontSize: 10, padding: "1px 5px",
                border: "1px solid #6C6D6E", borderRadius: 3,
                color: "#6C6D6E", fontFamily: "'Alegreya SC', serif",
              }}
            >
              {s}
            </span>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "auto", paddingTop: 4 }}>
          <div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#FCFFFC" }}>
              ₹{product.price.toLocaleString()}
            </span>
            <span style={{ fontSize: 11, color: "#6C6D6E", textDecoration: "line-through", marginLeft: 5 }}>
              ₹{product.originalPrice.toLocaleString()}
            </span>
          </div>
          {locked ? (
            <button
              disabled
              title="Orders open soon"
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "#6C6D6E", color: "#6C6D6E",
                border: "1px solid #6C6D6E", borderRadius: 4,
                padding: "6px 10px", fontSize: 10, fontWeight: 600,
                cursor: "not-allowed", fontFamily: "'Alegreya SC', serif",
              }}
            >
              Coming Soon
            </button>
          ) : product.inStock ? (
            <button
              onClick={handleAddToCart}
              style={{
                display: "flex", alignItems: "center", gap: 4,
                background: "#C0202A", color: "#fff",
                border: "none", borderRadius: 4,
                padding: "6px 10px", fontSize: 11, fontWeight: 600, cursor: "pointer",
              }}
            >
              <ShoppingBag size={12} /> Add
            </button>
          ) : (
            <NotifyMeButton productId={product.id} compact />
          )}
        </div>
        {cartError && (
          <p style={{ fontSize: 10, color: "#C0202A", margin: "-2px 0 0", textAlign: "right" }}>
            {cartError}
          </p>
        )}
      </div>
    </div>
  );
}