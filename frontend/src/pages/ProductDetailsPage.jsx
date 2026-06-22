// pages/ProductDetailsPage.jsx
import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Star, ChevronLeft } from "lucide-react";

import ProductImage from "../components/CustomProductCard/ProductImage";
import StockStatus from "../components/ProductDetails/StockStatus";
import SizeSelector from "../components/ProductDetails/SizeSelector";
import ShareButton from "../components/ProductDetails/ShareButton";
import ReviewsSection from "../components/ProductDetails/ReviewsSection";

import { allProducts } from "../data/allProducts";
import { getStockStatus } from "../data/stockStatus";
import { getReviewsForProduct } from "../data/productReviews";
import { useCartWishlist } from "../context/CartWishlistContext";

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const product = allProducts.find(p => String(p.id) === String(id));

  const { addToCart, toggleWishlist, isWishlisted } = useCartWishlist();

  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError,    setSizeError]    = useState("");
  const [cartFlash,    setCartFlash]    = useState(false);

  if (!product) {
    return (
      <div style={{ minHeight: "100vh", paddingTop: "120px", textAlign: "center", background: "#181713", color: "#F0EBE0" }}>
        <p style={{ fontSize: 16, marginBottom: 16 }}>Product not found.</p>
        <Link to="/ShopAll" style={{ color: "#C9A84C", fontSize: 13 }}>← Back to all products</Link>
      </div>
    );
  }

  const wishlisted   = isWishlisted(product.id);
  const stockStatus  = getStockStatus(product);
  const reviews      = getReviewsForProduct(product.id);
  const discount     = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError("Please select a size before adding to cart.");
      return;
    }
    setSizeError("");
    addToCart(product, selectedSize);
    setCartFlash(true);
    setTimeout(() => setCartFlash(false), 1500);
  };

  const handlePreOrder = () => {
    if (!selectedSize) {
      setSizeError("Please select a size before pre-ordering.");
      return;
    }
    setSizeError("");
    addToCart(product, selectedSize);
    setCartFlash(true);
    setTimeout(() => setCartFlash(false), 1500);
  };

  const handleNotifyMe = (email) => {
    console.log("Notify", email, "for product", product.id);
  };

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif" }}>

      {/* Back link */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px 0" }}>
        <button
          onClick={() => navigate(-1)}
          style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#6B6550", fontSize: 12, fontFamily: "monospace", background: "none", border: "none", cursor: "pointer" }}
        >
          <ChevronLeft size={14} /> Back to products
        </button>
      </div>

      {/* Main content */}
      <div
        className="product-details-grid"
        style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px 0", display: "grid", gridTemplateColumns: "1fr", gap: 32 }}
      >
        {/* Image */}
        <div style={{ position: "relative", aspectRatio: "5/6", background: "#0F0E0A", borderRadius: 8, overflow: "hidden", border: "1px solid #2A2820" }}>
          <ProductImage type={product.image} />
          {product.badge && (
            <span style={{ position: "absolute", top: 12, left: 12, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", padding: "4px 8px", borderRadius: 3, background: "#181410", border: "1px solid #3A3528", color: "#C9A84C", fontFamily: "monospace" }}>
              {product.badge.toUpperCase()}
            </span>
          )}
          <div style={{ position: "absolute", top: 12, right: 12, background: "#C0202A", color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 3, fontFamily: "monospace" }}>
            -{discount}%
          </div>
        </div>

        {/* Info */}
        <div>
          <p style={{ fontSize: 11, color: "#6B6550", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "monospace", margin: "0 0 6px" }}>
            {product.category} {product.type ? `· ${product.type}` : ""}
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#F0EBE0", margin: "0 0 10px", lineHeight: 1.2 }}>
            {product.name}
          </h1>

          {/* Rating */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
            <div style={{ display: "flex", gap: 2 }}>
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} size={14} fill={i <= Math.round(product.rating) ? "#C9A84C" : "none"} stroke={i <= Math.round(product.rating) ? "#C9A84C" : "#3A3528"} />
              ))}
            </div>
            <span style={{ fontSize: 12, color: "#6B6550" }}>{product.rating} ({product.reviews} reviews)</span>
          </div>

          {/* Price */}
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 18 }}>
            <span style={{ fontSize: 26, fontWeight: 800, color: "#F0EBE0" }}>₹{product.price.toLocaleString()}</span>
            <span style={{ fontSize: 14, color: "#4A4535", textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString()}</span>
            <span style={{ fontSize: 13, color: "#5B8C5A", fontWeight: 600 }}>{discount}% off</span>
          </div>

          {/* Description */}
          <p style={{ fontSize: 14, color: "#9A9070", lineHeight: 1.7, marginBottom: 20 }}>
            {product.description || "A premium piece crafted with attention to detail, made for everyday comfort and standout style."}
          </p>

          {/* Colors */}
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Color</p>
            <div style={{ display: "flex", gap: 8 }}>
              {product.colors.map((c, i) => (
                <div key={i} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: "2px solid #2A2820" }} />
              ))}
            </div>
          </div>

          {/* Size selector */}
          <SizeSelector
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelectSize={(s) => { setSelectedSize(s); setSizeError(""); }}
          />
          {sizeError && <p style={{ fontSize: 12, color: "#C0202A", marginTop: -14, marginBottom: 18 }}>{sizeError}</p>}

          {/* Stock status */}
          <StockStatus status={stockStatus} onNotifyMe={handleNotifyMe} />

          {/* Cart flash confirmation */}
          {cartFlash && (
            <div style={{ marginBottom: 12, padding: "8px 14px", background: "#1A3A1A", border: "1px solid #2A5A2A", borderRadius: 4, fontSize: 12, color: "#5B8C5A", fontFamily: "monospace" }}>
              ✓ Added to cart!
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            {stockStatus === "out-of-stock" ? (
              <button
                disabled
                style={{ flex: 1, minWidth: 180, padding: "13px 20px", borderRadius: 4, border: "none", background: "#2A2820", color: "#6B6550", fontSize: 13, fontWeight: 700, fontFamily: "monospace", cursor: "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                <ShoppingBag size={16} /> Out of Stock
              </button>
            ) : stockStatus === "pre-order" ? (
              <button
                onClick={handlePreOrder}
                style={{ flex: 1, minWidth: 180, padding: "13px 20px", borderRadius: 4, border: "none", background: "#1A6B8B", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "monospace", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                <ShoppingBag size={16} /> Pre-Order Now
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                style={{ flex: 1, minWidth: 180, padding: "13px 20px", borderRadius: 4, border: "none", background: "#C0202A", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "monospace", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                <ShoppingBag size={16} /> Add to Cart
              </button>
            )}

            {/* Wishlist button */}
            <button
              onClick={() => toggleWishlist(product)}
              style={{ width: 48, height: 48, borderRadius: 4, border: "1px solid #2A2820", background: "#1A1910", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            >
              <Heart size={18} fill={wishlisted ? "#C0202A" : "none"} stroke={wishlisted ? "#C0202A" : "#6B6550"} />
            </button>

            <ShareButton title={product.name} />
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div style={{ borderTop: "1px solid #2A2820", marginTop: 48 }}>
        <ReviewsSection initialReviews={reviews} />
      </div>

      <style>{`
        @media (min-width: 768px) {
          .product-details-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}
