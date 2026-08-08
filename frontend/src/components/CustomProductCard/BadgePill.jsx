// components/ProductCard/BadgePill.jsx
// Renders a small colored badge (Bestseller, New, Limited, Trending).

import React from "react";

const BADGE_COLORS = {
  Bestseller: "bg-brand-muted/[13%] border-brand-muted/[33%] text-brand-gold",
  New:        "bg-brand-btn/[13%] border-brand-btn/[33%] text-brand-btn",
  // NOTE: #9B59B6 (purple) has no matching token in tailwind.config.js — add one
  // (e.g. brand.limited) to fully move this off an arbitrary value.
  Limited:    "bg-[#9B59B6]/[13%] border-[#9B59B6]/[33%] text-[#9B59B6]",
  Trending:   "bg-brand-success/[13%] border-brand-success/[33%] text-brand-success",
};

export default function BadgePill({ text }) {
  const c = BADGE_COLORS[text] || BADGE_COLORS.New;

  return (
    <span
      className={`text-[9px] font-bold tracking-[0.1em] px-[7px] py-0.5 rounded border uppercase font-body ${c}`}
    >
      {text}
    </span>
  );
}