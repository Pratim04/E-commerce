import React, { useState } from "react";
import { X, ShoppingBag, Heart } from "lucide-react";
import ProductImage from "./ProductImage";
import StarRating from "./StarRating";
import BadgePill from "./BadgePill";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import SubName from "../Common/SubName";
import { useNavigate } from "react-router-dom";

export default function WishlistCard({ product, onRemove, onMoveToCart, isAddedToCart }) {
  const [selectedSize, setSelectedSize] = useState("");

  const navigate = useNavigate();

  const discount = Math.round(
    ((product.originalPrice - product.price) / product.originalPrice) * 100
  );

  return (
    <div className="bg-brand-dark border border-brand-border hover:border-brand-gold rounded-md overflow-hidden flex flex-col relative transition-colors duration-200">
      {/* Remove button */}
      <button
        onClick={() => onRemove(product.id)}
        className="absolute top-2 right-2 z-[2] border border-brand-border rounded-full w-7 h-7 flex items-center justify-center cursor-pointer"
        style={{ background: "#0F0E0Acc" }}
      >
        <X size={13} stroke="#C0202A" />
      </button>

      {/* Image */}
      <div
        onClick={() => navigate(`/product/${product.id}`)}
        className="relative bg-brand-dark"
        style={{ aspectRatio: "5/6" }}
      >
        {product.images?.[0] ? (
          <img
            src={getOptimizedImage(product.images[0], 400)}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-brand-description text-[11px] font-body">
            No image
          </div>
        )}

        {/* Badge */}
        <div className="absolute top-2 left-2">
          {product.badge && <BadgePill text={product.badge} />}
        </div>

        {/* Discount */}
        <div className="absolute bottom-2 right-2 bg-brand-btn text-brand-gold text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] font-body">
          -{discount}%
        </div>

        {/* Wishlisted heart */}
        <div className="absolute bottom-2 left-2">
          <Heart size={16} fill="#C0202A" stroke="#C0202A" />
        </div>
      </div>

      {/* Info */}
      <div className="px-3 py-2.5 flex flex-col gap-2 flex-1">

        {/* Category + Name */}
        <div>
          <p className="text-[10px] text-brand-description uppercase tracking-[0.15em] font-body m-0">
            {product.category}
          </p>
          <p
            onClick={() => navigate(`/product/${product.id}`)}
            className="text-[13px] font-semibold text-brand-heading font-display mt-[3px] mb-0 leading-[1.3] cursor-pointer"
          >
            {product.name}<SubName text={product.subName} />
          </p>
        </div>

        {/* Rating */}
        {product.showRating !== false && (
          <div className="flex items-center gap-[5px]">
            <StarRating rating={product.rating} />
            <span className="text-[10px] text-brand-description font-body">({product.reviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-base font-bold text-brand-gold font-body">
            ₹{product.price.toLocaleString()}
          </span>
          <span className="text-[11px] text-brand-description font-body line-through">
            ₹{product.originalPrice.toLocaleString()}
          </span>
          <span className="text-[11px] text-brand-success font-body">
            Save ₹{(product.originalPrice - product.price).toLocaleString()}
          </span>
        </div>

        {/* Size selector */}
        <div>
          <p className="text-[10px] text-brand-description font-body tracking-[0.1em] mb-[5px] mt-0">
            SELECT SIZE
          </p>
          <div className="flex gap-[5px]">
            {product.sizes.map((s) => {
              const inStock = product.sizeAvailability?.length
                ? product.sizeAvailability.find((a) => a.size === s)?.inStock !== false
                : true;
              return (
                <button
                  key={s}
                  disabled={!inStock}
                  onClick={() => inStock && setSelectedSize(s)}
                  title={inStock ? undefined : "Out of stock"}
                  className={`w-[34px] h-[34px] rounded border text-[11px] font-semibold font-body ${
                    !inStock
                      ? "border-brand-border bg-transparent text-brand-muted opacity-50 cursor-not-allowed line-through"
                      : selectedSize === s
                        ? "border-brand-gold bg-brand-muted text-brand-gold cursor-pointer"
                        : "border-brand-border bg-transparent text-brand-description cursor-pointer"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Color dots */}
        <div className="flex gap-1">
          {product.colors.map((c, i) => (
            <div
              key={i}
              className="w-3 h-3 rounded-full border-[1.5px] border-brand-border"
              style={{ background: c }}
            />
          ))}
        </div>

        {/* CTA Button */}
        <button
          onClick={() => onMoveToCart(product.id)}
          disabled={!selectedSize}
          className={`flex items-center justify-center gap-1.5 w-full py-2.5 rounded border-none text-xs font-bold tracking-wide font-body transition-colors duration-200 ${
            selectedSize ? "cursor-pointer" : "cursor-not-allowed"
          } ${
            isAddedToCart
              ? "bg-brand-success"
              : selectedSize
                ? "bg-brand-btn"
                : "bg-brand-muted"
          }`}
          style={{
            color: isAddedToCart ? "#111" : selectedSize ? "#FCFFFC" : undefined,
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