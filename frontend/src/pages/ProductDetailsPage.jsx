// pages/ProductDetailsPage.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router-dom";
import { Heart, ShoppingBag, Star, ChevronLeft } from "lucide-react";
import api from "../services/api";

import SizeSelector from "../components/ProductDetails/SizeSelector";
import ShareButton from "../components/ProductDetails/ShareButton";
import ReviewsSection from "../components/ProductDetails/ReviewsSection";
import DeliveryCheck from "../components/ProductDetails/DeliveryCheck";
import NotifyMeButton from "../components/ProductDetails/NotifyMeButton";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";

export default function ProductDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id }   = useParams();

  const { addToCart, toggleWishlist, isWishlisted } = useCartWishlist();
  const { locked } = useLaunchLock();

  const [product, setProduct]       = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [selectedSize, setSelectedSize] = useState(null);
  const [sizeError, setSizeError]       = useState("");
  const [cartFlash, setCartFlash]       = useState(false);
  const [activeImage, setActiveImage]   = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/admin/public/products/${id}`);
        setProduct(res.data.product);
      } catch (err) {
        setError("Product not found.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  // Deep-link support: /product/:id#reviews scrolls straight to the reviews
  // section (used by the "Write Review" button on delivered orders).
  useEffect(() => {
    if (!loading && product && location.hash === "#reviews") {
      const el = document.getElementById("reviews");
      if (el) {
        // slight delay so the reviews section has actually rendered
        setTimeout(() => el.scrollIntoView({ behavior: "smooth" }), 100);
      }
    }
  }, [loading, product, location.hash]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", paddingTop: "120px", textAlign: "center", background: "#181713", color: "#6B6550", fontFamily: "monospace" }}>
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div style={{ minHeight: "100vh", paddingTop: "120px", textAlign: "center", background: "#181713", color: "#F0EBE0" }}>
        <p style={{ fontSize: 16, marginBottom: 16 }}>Product not found.</p>
        <Link to="/ShopAll" style={{ color: "#C9A84C", fontSize: 13 }}>← Back to all products</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product._id);
  const discount   = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleAddToCart = async () => {
    if (!selectedSize) { setSizeError("Please select a size before adding to cart."); return; }
    setSizeError("");
    const result = await addToCart({ ...product, id: product._id, image: product.images?.[0] || "" }, selectedSize);
    if (!result.success) {
      setSizeError(result.message);
      return;
    }
    setCartFlash(true);
    setTimeout(() => setCartFlash(false), 1500);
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

      <div className="product-details-grid" style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px 0", display: "grid", gridTemplateColumns: "1fr", gap: 32 }}>

        {/* Images */}
        <div>
          {/* Main image */}
          <div style={{ position: "relative", aspectRatio: "5/6", background: "#0F0E0A", borderRadius: 8, overflow: "hidden", border: "1px solid #2A2820", marginBottom: 8 }}>
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#3A3528" }}>No image</div>
            )}
            {product.badge && (
              <span style={{ position: "absolute", top: 12, left: 12, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", padding: "4px 8px", borderRadius: 3, background: "#181410", border: "1px solid #3A3528", color: "#C9A84C", fontFamily: "monospace" }}>
                {product.badge.toUpperCase()}
              </span>
            )}
            <div style={{ position: "absolute", top: 12, right: 12, background: "#C0202A", color: "#fff", fontSize: 11, fontWeight: 700, padding: "4px 8px", borderRadius: 3, fontFamily: "monospace" }}>
              -{discount}%
            </div>
          </div>

          {/* Thumbnail strip */}
          {product.images?.length > 1 && (
            <div style={{ display: "flex", gap: 8 }}>
              {product.images.map((img, i) => (
                <div
                  key={i}
                  onClick={() => setActiveImage(i)}
                  style={{ width: 60, height: 60, borderRadius: 4, overflow: "hidden", border: `2px solid ${activeImage === i ? "#C9A84C" : "#2A2820"}`, cursor: "pointer", flexShrink: 0 }}
                >
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
              ))}
            </div>
          )}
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
          {product.colors?.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8 }}>Color</p>
              <div style={{ display: "flex", gap: 8 }}>
                {product.colors.map((c, i) => (
                  <div key={i} style={{ width: 24, height: 24, borderRadius: "50%", background: c, border: "2px solid #2A2820" }} />
                ))}
              </div>
            </div>
          )}

          {/* Size selector */}
          <SizeSelector
            sizes={product.sizes}
            selectedSize={selectedSize}
            onSelectSize={(s) => { setSelectedSize(s); setSizeError(""); }}
          />
          {sizeError && <p style={{ fontSize: 12, color: "#C0202A", marginTop: -14, marginBottom: 18 }}>{sizeError}</p>}

          {/* Stock status */}
          <div style={{ marginBottom: 16 }}>
            {product.inStock ? (
              <span style={{ fontSize: 12, color: "#2ECC71", fontFamily: "monospace" }}>● In Stock {product.stock > 0 ? `(${product.stock} left)` : ""}</span>
            ) : (
              <span style={{ fontSize: 12, color: "#C0202A", fontFamily: "monospace" }}>● Out of Stock</span>
            )}
          </div>

          {/* Delivery check */}
          <DeliveryCheck />

          {/* Cart flash */}
          {cartFlash && (
            <div style={{ marginBottom: 12, padding: "8px 14px", background: "#1A3A1A", border: "1px solid #2A5A2A", borderRadius: 4, fontSize: 12, color: "#5B8C5A", fontFamily: "monospace" }}>
              ✓ Added to cart!
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            {locked ? (
              <button
                disabled
                title="Orders open soon"
                style={{ flex: 1, minWidth: 180, padding: "13px 20px", borderRadius: 4, border: "1px solid #2A2820", background: "#1A1910", color: "#6B6550", fontSize: 13, fontWeight: 700, fontFamily: "monospace", cursor: "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                Launching Soon
              </button>
            ) : product.inStock ? (
              <button
                onClick={handleAddToCart}
                style={{ flex: 1, minWidth: 180, padding: "13px 20px", borderRadius: 4, border: "none", background: "#C0202A", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "monospace", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
              >
                <ShoppingBag size={16} /> Add to Cart
              </button>
            ) : (
              <NotifyMeButton productId={product._id} />
            )}

            <button
              onClick={() => toggleWishlist({ ...product, id: product._id })}
              style={{ width: 48, height: 48, borderRadius: 4, border: "1px solid #2A2820", background: "#1A1910", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
            >
              <Heart size={18} fill={wishlisted ? "#C0202A" : "none"} stroke={wishlisted ? "#C0202A" : "#6B6550"} />
            </button>

            <ShareButton title={product.name} />
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div style={{ borderTop: "1px solid #2A2820", marginTop: 48 }} id="reviews">
        <ReviewsSection productId={product._id} />
      </div>

      <style>{`
        @media (min-width: 768px) {
          .product-details-grid { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}