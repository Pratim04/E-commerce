// components/Common/SubName.jsx
//
// Renders the admin-defined "sub name" right beside a product name, in
// brackets and a smaller size — e.g. "Midnight Sakura (Hand Embroidery)".
//
// Drop it directly after the name text, inside whatever element already holds
// the name; it inherits that element's font, colour and weight (weight is
// reset to normal) and just scales the size down via `em`, so it stays
// proportionally smaller no matter where the name is shown (cards, cart,
// wishlist, product page heading, search dropdown, admin lists).
//
//   <h1>{product.name}<SubName text={product.subName} /></h1>
//
// The admin types the text WITHOUT brackets; any brackets they do type are
// stripped so we never end up with "((Hand Embroidery))". Renders nothing
// when the field is empty.

import React from "react";

export const cleanSubName = (text) =>
  String(text || "")
    .trim()
    .replace(/^[\s(]+/, "")
    .replace(/[\s)]+$/, "");

export default function SubName({ text, className = "" }) {
  const clean = cleanSubName(text);
  if (!clean) return null;
  return (
    <span className={`text-[0.7em] font-normal opacity-80 ${className}`}>
      {" "}({clean})
    </span>
  );
}
