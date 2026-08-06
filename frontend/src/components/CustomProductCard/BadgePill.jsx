// components/ProductCard/BadgePill.jsx
// Renders a small colored badge (Bestseller, New, Limited, Trending).

import React from "react";

const BADGE_COLORS = {
  Bestseller: { bg: "#6C6D6E22", border: "#6C6D6E55", color: "#FCFFFC" },
  New:        { bg: "#C0202A22", border: "#C0202A55", color: "#C0202A" },
  Limited:    { bg: "#9B59B622", border: "#9B59B655", color: "#9B59B6" },
  Trending:   { bg: "#2ECC7122", border: "#2ECC7155", color: "#2ECC71" },
};

export default function BadgePill({ text }) {
  const c = BADGE_COLORS[text] || BADGE_COLORS.New;

  return (
    <span
      style={{
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: "0.1em",
        padding: "2px 7px",
        borderRadius: 3,
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.color,
        textTransform: "uppercase",
        fontFamily: "'Alegreya SC', serif",
      }}
    >
      {text}
    </span>
  );
}
