import React from "react";
import { Heart, Trash2, ArrowLeft } from "lucide-react";
import WishlistCard from "../components/WishList/WishlistCard";
import UndoSnackbar from "../components/WishList/UndoSnackbar";
import { useWishlistPage } from "../hooks/useWishlist";
import { useNavigate } from "react-router-dom";
export default function WishlistPage() {
  const navigate = useNavigate();
  const {
    items,
    removed,
    totalSavings,
    removeItem,
    undoRemove,
    moveToCart,
    clearAll,
    isAddedToCart,
  } = useWishlistPage();

  return (
    <div style={{ minHeight: "100vh", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif", paddingTop: "80px" }}>

      {/* Page Header */}
      <div style={{ borderBottom: "1px solid #2A2820", padding: "28px 24px 24px", background: "#111008" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>

          {/* Back link */}
          <button
            onClick={() => navigate(-1)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6B6550", fontSize: 12, textDecoration: "none", marginBottom: 16, fontFamily: "monospace", letterSpacing: "0.05em" }}
          >
            <ArrowLeft size={14} /> Back to Shop
          </button>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <Heart size={22} fill="#C0202A" stroke="#C0202A" />
                <h1 style={{ fontSize: "clamp(24px, 4vw, 40px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                  My Wishlist
                </h1>
              </div>
              <p style={{ fontSize: 13, color: "#6B6550", margin: 0 }}>
                {items.length === 0
                  ? "Your wishlist is empty"
                  : `${items.length} ${items.length === 1 ? "piece" : "pieces"} saved · You save ₹${totalSavings.toLocaleString()} in total`}
              </p>
            </div>

            {items.length > 0 && (
              <button
                onClick={clearAll}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", border: "1px solid #2A2820", borderRadius: 4, background: "transparent", color: "#6B6550", fontSize: 12, cursor: "pointer" }}
              >
                <Trash2 size={13} /> Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

        {/* Empty state */}
        {items.length === 0 && !removed && (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <Heart size={48} stroke="#2A2820" style={{ margin: "0 auto 16px", display: "block" }} />
            <p style={{ fontSize: 18, fontWeight: 600, color: "#4A4535", margin: "0 0 8px" }}>
              Nothing saved yet
            </p>
            <p style={{ fontSize: 13, color: "#3A3528", margin: "0 0 24px" }}>
              Tap the heart on any product to save it here
            </p>
            <a
              href="/ShopAll"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 24px", borderRadius: 4, background: "#C0202A", color: "#fff", fontSize: 13, fontWeight: 600, textDecoration: "none", letterSpacing: "0.05em" }}
            >
              Browse Collection
            </a>
          </div>
        )}

        {/* Product Grid */}
        {items.length > 0 && (
          <div
            className="wishlist-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}
          >
            {items.map((product) => (
              <WishlistCard
                key={product.id}
                product={product}
                onRemove={removeItem}
                onMoveToCart={moveToCart}
                isAddedToCart={isAddedToCart(product.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Undo snackbar */}
      <UndoSnackbar removed={removed} onUndo={undoRemove} />

      {/* Responsive grid */}
      <style>{`
        @media (min-width: 640px)  { .wishlist-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 16px !important; } }
        @media (min-width: 1024px) { .wishlist-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; } }
      `}</style>
    </div>
  );
}
