import React, { useState } from "react";
import { Heart, Trash2, ArrowLeft, X, ShoppingBag } from "lucide-react";
import UndoSnackbar from "../components/WishList/UndoSnackbar";
import { useCartWishlist } from "../context/CartWishlistContext";
import { useLaunchLock } from "../context/LaunchLockcontext";
import { useNavigate } from "react-router-dom";
import { getOptimizedImage } from "../utils/cloudinaryImage";
import SubName from "../components/Common/SubName";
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
    // NOTE: previously used JS onMouseEnter/onMouseLeave to mutate border-color inline —
    // replaced with a plain Tailwind hover: class. Since the hover target color was just
    // a faded version of the same border token and your rule says no opacity variants,
    // this now simply keeps the border steady (no color hover). Flag if you want a real
    // hover treatment — I'd want a dedicated token for it rather than an alpha hack.
    <div className="bg-brand-dark border border-brand-border rounded-md overflow-hidden flex flex-col relative">
      {/* Remove button */}
      <button
        onClick={() => removeFromWishlist(product.id)}
        // TODO: bg-[#0F0E0Acc] is a hardcoded hex+alpha with no config token.
        className="absolute top-2 right-2 z-[2] bg-[#0F0E0Acc] border border-brand-border rounded-full w-7 h-7 flex items-center justify-center cursor-pointer"
      >
        <X size={13} className="text-brand-btn" stroke="currentColor" />
      </button>

      {/* Image */}
      <div onClick={() => navigate(`/product/${product.id}`)} className="relative aspect-[5/6] bg-brand-dark cursor-pointer">
        {product.images?.[0] ? (
          <img
            src={getOptimizedImage(product.images[0], 400)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-muted text-[11px] font-body">
            No image
          </div>
        )}
        <div className="absolute top-2 left-2">
          {product.badge && <BadgePill text={product.badge} />}
        </div>
        <div className="absolute bottom-2 right-2 bg-brand-btn text-white text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] font-body">
          -{discount}%
        </div>
        <div className="absolute bottom-2 left-2">
          <Heart size={16} className="text-brand-btn" fill="currentColor" stroke="currentColor" />
        </div>
      </div>

      {/* Info */}
      <div className="px-3 py-2.5 flex flex-col gap-2 flex-1">
        <div>
          <p className="text-[10px] text-brand-muted uppercase tracking-[0.15em] font-body m-0">{product.category}</p>
          <p onClick={() => navigate(`/product/${product.id}`)} className="text-[13px] font-semibold text-brand-gold mt-[3px] leading-tight cursor-pointer font-body">{product.name}<SubName text={product.subName} /></p>
        </div>

        {product.showRating !== false && (
          <div className="flex items-center gap-1.5">
            <StarRating rating={product.rating} />
            <span className="text-[10px] text-brand-muted font-body">({product.reviews})</span>
          </div>
        )}

        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base font-bold text-brand-gold font-body">₹{product.price.toLocaleString()}</span>
          <span className="text-[11px] text-brand-muted line-through font-body">₹{product.originalPrice.toLocaleString()}</span>
          <span className="text-[11px] text-brand-success font-body">Save ₹{(product.originalPrice - product.price).toLocaleString()}</span>
        </div>

        {/* Size selector */}
        <div>
          <p className="text-[10px] text-brand-muted font-body tracking-[0.1em] mb-[5px]">SELECT SIZE</p>
          <div className="flex gap-1.5">
            {product.sizes.map(s => (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                // TODO: bg-[#6C6D6E22] is a hardcoded alpha tint with no config token.
                className={`w-[34px] h-[34px] rounded border text-[11px] font-semibold cursor-pointer font-body ${
                  selectedSize === s
                    ? "border-brand-gold bg-[#6C6D6E22] text-brand-gold"
                    : "border-brand-border bg-transparent text-brand-muted"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1">
          {product.colors.map((c, i) => (
            // NOTE: dynamic per-product color from API — stays inline, not a design token.
            <div key={i} className="w-3 h-3 rounded-full border-[1.5px] border-brand-border" style={{ background: c }} />
          ))}
        </div>

        <button
          onClick={handleMoveToCart}
          disabled={!selectedSize || locked}
          // TODO: justAdded text color "#111" has no matching token (close to but not brand-dark).
          className={`flex items-center justify-center gap-1.5 w-full py-2.5 rounded border-none text-xs font-bold tracking-[0.05em] font-body ${
            selectedSize && !locked ? "cursor-pointer" : "cursor-not-allowed"
          } ${
            locked
              ? "bg-brand-dark border border-brand-border text-brand-muted"
              : justAdded
              ? "bg-brand-success text-[#111]"
              : selectedSize
              ? "bg-brand-btn text-white"
              : "bg-brand-muted text-brand-muted"
          }`}
        >
          {locked ? "Launching Soon" : justAdded ? <>✓ Added to Cart</> : <><ShoppingBag size={14} />{selectedSize ? "Move to Cart" : "Select a Size"}</>}
        </button>
        {cartError && (
          <p className="text-[11px] text-brand-btn mt-1.5 text-center font-body">{cartError}</p>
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
    <div className="min-h-screen bg-brand-dark text-brand-gold font-body pt-20">

      <div className="border-b border-brand-border px-6 pt-7 pb-6 bg-brand-dark">
        <div className="max-w-[1200px] mx-auto">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-brand-muted text-xs mb-4 tracking-[0.05em] bg-transparent border-none cursor-pointer font-body">
            <ArrowLeft size={14} /> Back to Shop
          </button>

          <div className="flex items-end justify-between flex-wrap gap-3">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <Heart size={22} className="text-brand-btn" fill="currentColor" stroke="currentColor" />
                <h1 className="text-[clamp(24px,4vw,40px)] font-extralight tracking-[-0.02em] m-0 text-brand-heading font-display">My Wishlist</h1>
              </div>
              <p className="text-[13px] text-brand-muted m-0 font-body">
                {wishlistItems.length === 0
                  ? "Your wishlist is empty"
                  : `${wishlistItems.length} ${wishlistItems.length === 1 ? "piece" : "pieces"} saved · You save ₹${totalSavings.toLocaleString()} in total`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {wishlistItems.length === 0 ? (
          <div className="text-center py-20 px-5">
            <Heart size={48} className="mx-auto mb-4 block text-brand-muted" stroke="currentColor" />
            <p className="text-lg font-semibold text-brand-muted mb-2 font-body">Nothing saved yet</p>
            <p className="text-[13px] text-brand-muted mb-6 font-body">Tap the heart on any product to save it here</p>
            <a href="/ShopAll" className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded bg-brand-btn text-white text-[13px] font-semibold no-underline font-body">
              Browse Collection
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {wishlistItems.map(product => (
              <WishlistCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}