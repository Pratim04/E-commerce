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
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import SubName from "../Common/SubName";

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
    // Prefer the first in-stock size; fall back to the first size at all
    // (server still validates and will reject if it's actually depleted).
    const inStockSizes = product.sizeAvailability?.length
      ? product.sizes?.filter(s => product.sizeAvailability.find(a => a.size === s)?.inStock)
      : product.sizes;
    const defaultSize = inStockSizes?.[0] || product.sizes?.[0] || "M";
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
      className="bg-brand-dark border border-brand-muted hover:border-brand-muted/[33%] rounded-md overflow-hidden flex flex-col cursor-pointer transition-colors duration-200"
    >
      {/* Image */}
      <div className="relative w-full aspect-[5/6] overflow-hidden bg-brand-dark">
        {product.images?.[0] ? (
          <img
            src={getOptimizedImage(product.images[0], 400)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-brand-dark flex items-center justify-center text-brand-muted text-[11px] font-body">
            No image
          </div>
        )}

        {/* Top-left: badge + exclusive */}
        <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
          {product.badge && <BadgePill text={product.badge} />}
          {/* <span className="text-[9px] font-bold tracking-[0.08em] px-1.5 py-0.5 rounded bg-brand-dark border border-brand-muted text-brand-gold font-body">
            EXCLUSIVE
          </span> */}
        </div>

        {/* Top-right: discount */}
        <div className="absolute top-2 right-2 bg-brand-btn text-white text-[10px] font-bold px-1.5 py-0.5 rounded font-body">
          -{discount}%
        </div>

        {/* Bottom-right: wishlist button */}
        <button
          onClick={handleWishlist}
          title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute bottom-2 right-2 bg-brand-dark border border-brand-muted rounded-full w-[30px] h-[30px] flex items-center justify-center cursor-pointer"
        >
          <Heart
            size={14}
            fill={wishlisted ? "#C0202A" : "none"}
            className={wishlisted ? "stroke-brand-btn" : "stroke-brand-muted"}
          />
        </button>

        {/* Bottom-left: color swatches */}
        <div className="absolute bottom-2 left-2 flex gap-[3px]">
          {product.colors.map((c, i) => (
            <div
              key={i}
              className="w-[11px] h-[11px] rounded-full border-[1.5px] border-brand-muted"
              style={{ background: c }}
            />
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="px-3 py-2.5 flex flex-col gap-1.5 flex-1">
        <div>
          <p className="text-[10px] text-brand-muted uppercase tracking-[0.15em] font-body m-0">
            {product.category}
          </p>
          <p className="text-[13px] font-semibold text-brand-gold mt-0.5 mb-0 leading-tight">
            {product.name}<SubName text={product.subName} />
          </p>
        </div>

        {product.showRating !== false && (
          <div className="flex items-center gap-[5px]">
            <StarRating rating={product.rating} />
            <span className="text-[10px] text-brand-muted">({product.reviews})</span>
          </div>
        )}

        <div className="flex gap-[3px] flex-wrap">
          {product.sizes.map(s => {
            const inStock = product.sizeAvailability?.length
              ? product.sizeAvailability.find(a => a.size === s)?.inStock !== false
              : true;
            return (
              <span
                key={s}
                className={`text-[10px] px-[5px] py-px border rounded font-body ${
                  inStock
                    ? "border-brand-muted text-brand-muted"
                    : "border-brand-muted/40 text-brand-muted/40 line-through"
                }`}
              >
                {s}
              </span>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-auto pt-1">
          <div>
            <span className="text-[15px] font-bold text-brand-gold">
              ₹{product.price.toLocaleString()}
            </span>
            <span className="text-[11px] text-brand-muted line-through ml-[5px]">
              ₹{product.originalPrice.toLocaleString()}
            </span>
          </div>
          {locked ? (
            <button
              disabled
              title="Orders open soon"
              className="flex items-center gap-1 bg-brand-dark text-brand-muted border border-brand-border rounded px-2.5 py-1.5 text-[10px] font-semibold cursor-not-allowed font-body"
            >
              Coming Soon
            </button>
          ) : product.inStock ? (
            <button
              onClick={handleAddToCart}
              className="flex items-center gap-1 bg-brand-btn text-white border-none rounded px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer"
            >
              <ShoppingBag size={12} /> Add
            </button>
          ) : (
            <NotifyMeButton productId={product.id} compact />
          )}
        </div>
        {cartError && (
          <p className="text-[10px] text-brand-btn mt-[-2px] mb-0 text-right">
            {cartError}
          </p>
        )}
      </div>
    </div>
  );
}