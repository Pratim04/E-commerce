// components/ProductCard/ProductImage.jsx
// Renders the SVG garment illustration for a given product image type.
// No styling changes — pixel-identical to original.

import React from "react";

const patterns = {
  kurta:    { bg: "#1C1208", lines: "#C9A84C" },
  sherwani: { bg: "#0C1208", lines: "#8B6914" },
  shirt:    { bg: "#08100C", lines: "#C0202A" },
  anarkali: { bg: "#120810", lines: "#9B59B6" },
  jacket:   { bg: "#0C0C08", lines: "#C9A84C" },
  palazzo:  { bg: "#100C08", lines: "#E67E22" },
  suit:     { bg: "#100810", lines: "#C0202A" },
  coord:    { bg: "#081010", lines: "#2ECC71" },
};

export default function ProductImage({ type }) {
  const p = patterns[type] || patterns.kurta;

  return (
    <svg viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg" style={{ width: "100%", height: "100%" }}>
      <rect width="200" height="240" fill={p.bg} />

      {/* Grid lines */}
      {[...Array(8)].map((_, i) => <line key={`h${i}`} x1="0" y1={i * 34} x2="200" y2={i * 34} stroke={p.lines} strokeWidth="0.3" opacity="0.2" />)}
      {[...Array(6)].map((_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="240" stroke={p.lines} strokeWidth="0.3" opacity="0.2" />)}

      {/* Garment silhouettes */}
      {type === "kurta" && (
        <g fill="none" stroke={p.lines} strokeWidth="1.5" opacity="0.85">
          <path d="M70 50 L60 70 L50 90 L65 95 L65 200 L135 200 L135 95 L150 90 L140 70 L130 50 Q100 40 70 50Z" />
          <path d="M100 50 L100 80" /><path d="M80 80 Q100 90 120 80" />
          <circle cx="100" cy="110" r="2" fill={p.lines} />
          <circle cx="100" cy="130" r="2" fill={p.lines} />
          <circle cx="100" cy="150" r="2" fill={p.lines} />
        </g>
      )}

      {type === "sherwani" && (
        <g fill="none" stroke={p.lines} strokeWidth="1.5" opacity="0.85">
          <path d="M65 45 L55 75 L45 100 L62 108 L62 210 L138 210 L138 108 L155 100 L145 75 L135 45 Q100 35 65 45Z" />
          <path d="M100 45 L100 85" /><path d="M78 88 Q100 100 122 88" />
          <path d="M62 108 L50 140 L50 210 L62 210" />
          <path d="M138 108 L150 140 L150 210 L138 210" />
          {[120, 140, 160, 180].map(y => <line key={y} x1="85" y1={y} x2="115" y2={y} stroke={p.lines} strokeWidth="0.8" opacity="0.6" />)}
        </g>
      )}

      {(type === "shirt" || type === "jacket") && (
        <g fill="none" stroke={p.lines} strokeWidth="1.5" opacity="0.85">
          <path d="M70 50 L55 70 L45 90 L65 98 L65 190 L135 190 L135 98 L155 90 L145 70 L130 50 Q100 42 70 50Z" />
          <path d="M100 50 L100 78" /><path d="M78 82 L122 82" />
          <path d="M65 98 L50 130 L50 190 L65 190" />
          <path d="M135 98 L150 130 L150 190 L135 190" />
        </g>
      )}

      {(type === "anarkali" || type === "palazzo" || type === "suit") && (
        <g fill="none" stroke={p.lines} strokeWidth="1.5" opacity="0.85">
          <path d="M75 50 L65 70 L58 90 L70 95 L60 230 L140 230 L130 95 L142 90 L135 70 L125 50 Q100 40 75 50Z" />
          <path d="M100 50 L100 80" /><path d="M80 82 Q100 94 120 82" />
          {type === "anarkali" && (
            <path d="M70 140 Q100 160 130 140 Q140 200 100 230 Q60 200 70 140Z" opacity="0.4" fill={p.lines} />
          )}
          {[110, 150, 190].map(y => (
            <path key={y} d={`M${85 - (y - 95) * 0.3} ${y} Q100 ${y + 10} ${115 + (y - 95) * 0.3} ${y}`} strokeDasharray="3,3" opacity="0.45" />
          ))}
        </g>
      )}

      {type === "coord" && (
        <g fill="none" stroke={p.lines} strokeWidth="1.5" opacity="0.85">
          <rect x="70" y="45" width="60" height="75" rx="4" />
          <path d="M70 55 L60 65 L60 105 L70 105" />
          <path d="M130 55 L140 65 L140 105 L130 105" />
          <rect x="68" y="130" width="64" height="95" rx="4" />
          <line x1="100" y1="130" x2="100" y2="225" />
        </g>
      )}

      {/* Corner brackets */}
      <g stroke={p.lines} strokeWidth="0.8" opacity="0.35" fill="none">
        <path d="M10 10 L25 10 L25 25" /><path d="M175 10 L190 10 L190 25" />
        <path d="M10 215 L10 230 L25 230" /><path d="M175 230 L190 230 L190 215" />
      </g>
    </svg>
  );
}
