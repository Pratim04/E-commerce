// components/Filters/ProductFilters.jsx
// Encapsulates all filter UI: category pills, toolbar (filter button + sort),
// and the collapsible filter panel (size, color, price, clear).
// Receives all state and handlers as props — no internal state.

import React from "react";
import { SlidersHorizontal, X, ChevronUp, ChevronDown } from "lucide-react";
import { categories as defaultCategories, colorOptions, sizeOptions } from "../../data/customizedProducts";

export default function ProductFilters({
  categories = defaultCategories, // optional override — defaults to customized categories for backward compatibility
  selectedCategory,
  onCategoryChange,
  selectedSizes,
  onToggleSize,
  selectedColors,
  onToggleColor,
  priceRange,
  onPriceChange,
  sortBy,
  onSortChange,
  filterOpen,
  onToggleFilter,
  onClearAll,
  resultCount,
  // Optional extra filter row rendered above the category pills (e.g. type toggle)
  extraFilters = null,
}) {
  const activeFilterCount =
    selectedSizes.length + selectedColors.length + (priceRange[1] < 8000 ? 1 : 0);

  return (
    <>
      {/* ── Extra Filters (e.g. type toggle) — only renders if provided ── */}
      {extraFilters}

      {/* ── Category Pills ───────────────────────────────────────────── */}
      <div
        style={{
          display: "flex", gap: 8, overflowX: "auto",
          paddingBottom: 8, marginBottom: 20, scrollbarWidth: "none",
        }}
      >
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            style={{
              padding: "6px 14px", borderRadius: 4, border: "1px solid",
              fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap",
              fontFamily: "monospace", textTransform: "capitalize", letterSpacing: "0.05em",
              transition: "all 0.15s",
              background:  selectedCategory === cat ? "#C9A84C" : "transparent",
              borderColor: selectedCategory === cat ? "#C9A84C" : "#2A2820",
              color:       selectedCategory === cat ? "#181713" : "#9A9070",
            }}
          >
            {cat === "All" ? "All Pieces" : cat}
          </button>
        ))}
      </div>

      {/* ── Toolbar: Filter toggle + result count + sort ─────────────── */}
      <div
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: 16, gap: 12, flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={onToggleFilter}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "7px 14px", borderRadius: 4,
              border: "1px solid #2A2820",
              background: filterOpen ? "#2A2820" : "transparent",
              color: "#C8C4BC", fontSize: 13, cursor: "pointer",
            }}
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeFilterCount > 0 && (
              <span
                style={{
                  background: "#C0202A", color: "#fff", fontSize: 10,
                  width: 18, height: 18, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 700,
                }}
              >
                {activeFilterCount}
              </span>
            )}
            {filterOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <span style={{ fontSize: 12, color: "#4A4535" }}>{resultCount} pieces</span>
        </div>

        <select
          value={sortBy}
          onChange={e => onSortChange(e.target.value)}
          style={{
            background: "#1A1910", border: "1px solid #2A2820",
            color: "#C8C4BC", padding: "7px 12px", borderRadius: 4,
            fontSize: 12, cursor: "pointer", outline: "none",
          }}
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* ── Collapsible Filter Panel ──────────────────────────────────── */}
      <div
        style={{
          overflow: "hidden",
          maxHeight: filterOpen ? 300 : 0,
          transition: "max-height 0.3s ease",
          marginBottom: filterOpen ? 20 : 0,
        }}
      >
        <div
          style={{
            background: "#111008", border: "1px solid #2A2820", borderRadius: 6,
            padding: "20px 24px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 24,
          }}
        >
          {/* Size filter */}
          <div>
            <p style={{ fontSize: 11, color: "#C9A84C", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 10px" }}>
              Size
            </p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {sizeOptions.map(s => (
                <button
                  key={s}
                  onClick={() => onToggleSize(s)}
                  style={{
                    width: 36, height: 36, borderRadius: 4, border: "1px solid",
                    borderColor: selectedSizes.includes(s) ? "#C9A84C" : "#2A2820",
                    background:  selectedSizes.includes(s) ? "#C9A84C22" : "transparent",
                    color:       selectedSizes.includes(s) ? "#C9A84C" : "#6B6550",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "monospace",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color filter */}
          {/* <div>
            <p style={{ fontSize: 11, color: "#C9A84C", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 10px" }}>
              Color
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {colorOptions.map(c => (
                <button
                  key={c.value}
                  onClick={() => onToggleColor(c.value)}
                  title={c.label}
                  style={{
                    width: 26, height: 26, borderRadius: "50%", background: c.hex,
                    border: "2px solid",
                    borderColor: selectedColors.includes(c.value) ? "#F0EBE0" : "transparent",
                    cursor: "pointer", outline: "none",
                    boxShadow: selectedColors.includes(c.value) ? `0 0 0 1px ${c.hex}` : "none",
                  }}
                />
              ))}
            </div>
          </div> */}

          {/* Price range filter */}
          <div>
            <p style={{ fontSize: 11, color: "#C9A84C", letterSpacing: "0.2em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 10px" }}>
              Price — ₹0 to ₹{priceRange[1].toLocaleString()}
            </p>
            <input
              type="range" min={0} max={8000} step={100}
              value={priceRange[1]}
              onChange={e => onPriceChange([0, Number(e.target.value)])}
              style={{ width: "100%", accentColor: "#C9A84C" }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#4A4535", marginTop: 4, fontFamily: "monospace" }}>
              <span>₹0</span><span>₹8,000</span>
            </div>
          </div>

          {/* Clear all */}
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <button
              onClick={onClearAll}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "7px 14px", border: "1px solid #2A2820", borderRadius: 4,
                background: "transparent", color: "#6B6550", fontSize: 12, cursor: "pointer",
              }}
            >
              <X size={13} /> Clear all
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
