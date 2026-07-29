import React, { useState } from "react";
import { Heart, Trash2, ArrowLeft, X, ShoppingBag } from "lucide-react";
import UndoSnackbar from "../components/WishList/UndoSnackbar";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";
import { useNavigate } from "react-router-dom";
import StarRating from "../components/WishList/StarRating";
import BadgePill from "../components/WishList/BadgePill";

// Inline wishlist card that uses context directly
function WishlistCard({ product }) {
  const { addToCart, removeFromWishlist } = useCartWishlist();
  const { locked } = useLaunchLock();
  const [selectedSize, setSelectedSize] = useState("");
  const [justAdded, setJustAdded]       = useState(false);
  const [cartError, setCartError]       = useState("");
  const navigate = useNavigate();

  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleMoveToCart = async () => {
    if (!selectedSize) return;
    setCartError("");
    const result = await addToCart(product, selectedSize);
    if (!result.success) {
      setCartError(result.message);
      return;
    }
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  return (
    <div
      style={{ background: "#1A1910", border: "1px solid #2A2820", borderRadius: 6, overflow: "hidden", display: "flex", flexDirection: "column", position: "relative", transition: "border-color 0.2s" }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "#C9A84C55")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = "#2A2820")}
    >
      {/* Remove button */}
      <button
        onClick={() => removeFromWishlist(product.id)}
        style={{ position: "absolute", top: 8, right: 8, zIndex: 2, background: "#0F0E0Acc", border: "1px solid #2A2820", borderRadius: "50%", width: 28, height: 28, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
      >
        <X size={13} stroke="#C0202A" />
      </button>

      {/* Image */}
      <div onClick={() => navigate(`/product/${product.id}`)} style={{ position: "relative", aspectRatio: "5/6", background: "#0F0E0A", cursor: "pointer" }}>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#3A3528", fontSize: 11, fontFamily: "monospace" }}>
            No image
          </div>
        )}
        <div style={{ position: "absolute", top: 8, left: 8 }}>
          {product.badge && <BadgePill text={product.badge} />}
        </div>
        <div style={{ position: "absolute", bottom: 8, right: 8, background: "#C0202A", color: "#fff", fontSize: 10, fontWeight: 700, padding: "2px 6px", borderRadius: 3, fontFamily: "monospace" }}>
          -{discount}%
        </div>
        <div style={{ position: "absolute", bottom: 8, left: 8 }}>
          <Heart size={16} fill="#C0202A" stroke="#C0202A" />
        </div>
      </div>

      {/* Info */}
      <div style={{ padding: "10px 12px", display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
        <div>
          <p style={{ fontSize: 10, color: "#6B6550", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "monospace", margin: 0 }}>{product.category}</p>
          <p onClick={() => navigate(`/product/${product.id}`)} style={{ fontSize: 13, fontWeight: 600, color: "#F0EBE0", margin: "3px 0 0", lineHeight: 1.3, cursor: "pointer" }}>{product.name}</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <StarRating rating={product.rating} />
          <span style={{ fontSize: 10, color: "#6B6550" }}>({product.reviews})</span>
        </div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: "#F0EBE0" }}>₹{product.price.toLocaleString()}</span>
          <span style={{ fontSize: 11, color: "#4A4535", textDecoration: "line-through" }}>₹{product.originalPrice.toLocaleString()}</span>
          <span style={{ fontSize: 11, color: "#2ECC71", fontFamily: "monospace" }}>Save ₹{(product.originalPrice - product.price).toLocaleString()}</span>
        </div>

        {/* Size selector */}
        <div>
          <p style={{ fontSize: 10, color: "#6B6550", margin: "0 0 5px", fontFamily: "monospace", letterSpacing: "0.1em" }}>SELECT SIZE</p>
          <div style={{ display: "flex", gap: 5 }}>
            {product.sizes.map(s => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                style={{ width: 34, height: 34, borderRadius: 4, border: "1px solid", borderColor: selectedSize === s ? "#C9A84C" : "#2A2820", background: selectedSize === s ? "#C9A84C22" : "transparent", color: selectedSize === s ? "#C9A84C" : "#6B6550", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "monospace" }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {product.colors.map((c, i) => (
            <div key={i} style={{ width: 12, height: 12, borderRadius: "50%", background: c, border: "1.5px solid #2A2820" }} />
          ))}
        </div>

        <button
          onClick={handleMoveToCart}
          disabled={!selectedSize || locked}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", padding: "9px 0", borderRadius: 4, border: "none", fontSize: 12, fontWeight: 700, letterSpacing: "0.05em", cursor: (selectedSize && !locked) ? "pointer" : "not-allowed", transition: "background 0.2s", background: locked ? "#2A2820" : justAdded ? "#2ECC71" : selectedSize ? "#C0202A" : "#2A2820", color: locked ? "#6B6550" : justAdded ? "#111" : selectedSize ? "#fff" : "#4A4535" }}
        >
          {locked ? "Launching Soon" : justAdded ? <>✓ Added to Cart</> : <><ShoppingBag size={14} />{selectedSize ? "Move to Cart" : "Select a Size"}</>}
        </button>
        {cartError && (
          <p style={{ fontSize: 11, color: "#C0202A", margin: "6px 0 0", textAlign: "center" }}>{cartError}</p>
        )}
      </div>
    </div>
  );
}

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist, totalSavings } = useCartWishlist();
  const [lastRemoved, setLastRemoved] = useState(null);

  const handleRemove = (id) => {
    const item = wishlistItems.find(p => p.id === id);
    setLastRemoved(item);
    removeFromWishlist(id);
    setTimeout(() => setLastRemoved(null), 4000);
  };

  const handleUndo = () => {
    // Re-add via context — we need toggleWishlist
    // We'll import it properly
  };

  return (
    <div style={{ minHeight: "100vh", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif", paddingTop: "80px" }}>

      <div style={{ borderBottom: "1px solid #2A2820", padding: "28px 24px 24px", background: "#111008" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <button onClick={() => navigate(-1)} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6B6550", fontSize: 12, marginBottom: 16, fontFamily: "monospace", letterSpacing: "0.05em", background: "none", border: "none", cursor: "pointer" }}>
            <ArrowLeft size={14} /> Back to Shop
          </button>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <Heart size={22} fill="#C0202A" stroke="#C0202A" />
                <h1 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>My Wishlist</h1>
              </div>
              <p style={{ fontSize: 13, color: "#6B6550", margin: 0 }}>
                {wishlistItems.length === 0
                  ? "Your wishlist is empty"
                  : `${wishlistItems.length} ${wishlistItems.length === 1 ? "piece" : "pieces"} saved · You save ₹${totalSavings.toLocaleString()} in total`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
        {wishlistItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <Heart size={48} stroke="#2A2820" style={{ margin: "0 auto 16px", display: "block" }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: "#4A4535", margin: "0 0 8px" }}>Nothing saved yet</p>
            <p style={{ fontSize: 13, color: "#3A3528", margin: "0 0 24px" }}>Tap the heart on any product to save it here</p>
            <a href="/ShopAll" style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 24px", borderRadius: 4, background: "#C0202A", color: "#fff", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
              Browse Collection
            </a>
          </div>
        ) : (
          <div className="wishlist-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            {wishlistItems.map(product => (
              <WishlistCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        @media (min-width: 640px)  { .wishlist-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 16px !important; } }
        @media (min-width: 1024px) { .wishlist-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; } }
      `}</style>
    </div>
  );
}