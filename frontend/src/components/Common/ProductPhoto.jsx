// components/common/ProductPhoto.jsx
//
// Single source of truth for how a product photo is framed on the
// storefront. Admin-uploaded images can be cropped to ANY aspect ratio
// (see components/Admin/ImageCropModal.jsx — free-form crop, no locked
// aspect), so every place that displays a product photo must force it into
// a fixed-size box itself rather than trusting the source image's shape.
//
// Two usage modes:
//
// 1. Standalone box (default) — this component owns the aspect ratio.
//    Use for grid cards, thumbnails, or any single fixed slot.
//      <ProductPhoto src={url} alt={name} aspect="card" fit="cover" />
//
// 2. `fill` mode — the *parent* already establishes the aspect-ratio box
//    (e.g. a Swiper slide inside an aspect-[5/6] wrapper). ProductPhoto
//    just fills whatever space it's given instead of applying its own
//    aspect class.
//      <div className="relative aspect-[5/6] ...">
//        <Swiper>
//          <SwiperSlide><ProductPhoto src={url} fit="contain" fill /></SwiperSlide>
//        </Swiper>
//      </div>
//
// Overlays (badges, wishlist button, discount pill, etc.) can be passed as
// children — they render absolutely-positioned on top of the image, same
// as before this component existed.

import React from "react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";

// Named presets so callers don't sprinkle raw aspect-ratio classes
// everywhere. Add more here if a new slot shape is needed — keep it
// centralized instead of hardcoding aspect-[..] inline at call sites.
const ASPECT_CLASSES = {
  square: "aspect-square",
  portrait: "aspect-[4/5]",
  card: "aspect-[5/6]", // matches existing ProductCard / WishlistCard sizing
};

export default function ProductPhoto({
  src,
  alt = "",
  aspect = "card", // "square" | "portrait" | "card" | any raw Tailwind aspect class
  fit = "cover", // "cover" | "contain"
  fill = false, // true = don't set an aspect class, just fill the parent
  width, // optional Cloudinary delivery width hint (passed to getOptimizedImage)
  className = "",
  imgClassName = "",
  emptyLabel = "No image",
  loading = "lazy",
  children,
}) {
  const aspectClass = fill ? "" : ASPECT_CLASSES[aspect] || aspect;
  const sizingClass = fill ? "relative w-full h-full" : "relative w-full";
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";

  return (
    <div
      className={`${sizingClass} ${aspectClass} overflow-hidden bg-brand-dark ${className}`.trim()}
    >
      {src ? (
        <img
          src={getOptimizedImage(src, width)}
          alt={alt}
          loading={loading}
          className={`w-full h-full ${fitClass} ${imgClassName}`.trim()}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-brand-muted text-[11px] font-body">
          {emptyLabel}
        </div>
      )}
      {children}
    </div>
  );
}
