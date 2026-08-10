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
      {/* <div className="flex gap-2 overflow-x-auto pb-2 mb-5 [scrollbar-width:none]">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => onCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded border text-xs font-semibold cursor-pointer whitespace-nowrap font-body capitalize tracking-wide transition-all duration-150 ${
              selectedCategory === cat
                ? "bg-brand-gold border-brand-gold text-brand-dark"
                : "bg-transparent border-brand-muted text-brand-muted"
            }`}
          >
            {cat === "All" ? "All Pieces" : cat}
          </button>
        ))}
      </div> */}

      {/* ── Toolbar: Filter toggle + result count + sort ─────────────── */}
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <button
            onClick={onToggleFilter}
            className={`flex items-center gap-1.5 px-3.5 py-[7px] rounded border border-brand-muted text-brand-muted text-[13px] cursor-pointer ${
              filterOpen ? "bg-[#2A2A2A]" : "bg-transparent"
            }`}
          >
            <SlidersHorizontal size={15} />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-brand-btn text-white text-[10px] w-[18px] h-[18px] rounded-full flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
            {filterOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          <span className="text-xs text-brand-muted">{resultCount} pieces</span>
        </div>

        <select
          value={sortBy}
          onChange={e => onSortChange(e.target.value)}
          className="bg-brand-dark border border-brand-muted text-brand-muted px-3 py-[7px] rounded text-xs cursor-pointer outline-none"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      {/* ── Collapsible Filter Panel ──────────────────────────────────── */}
      <div
        className={`overflow-hidden transition-[max-height] duration-300 ease-in-out ${
          filterOpen ? "max-h-[300px] mb-5" : "max-h-0 mb-0"
        }`}
      >
        <div className="bg-brand-dark border border-brand-muted rounded-md px-6 py-5 grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(160px,1fr))]">
          {/* Size filter */}
          <div>
            <p className="text-[11px] text-brand-gold tracking-[0.2em] uppercase font-body m-0 mb-2.5">
              Size
            </p>
            <div className="flex gap-1.5 flex-wrap">
              {sizeOptions.map(s => (
                <button
                  key={s}
                  onClick={() => onToggleSize(s)}
                  className={`w-9 h-9 rounded border text-xs font-semibold cursor-pointer font-body ${
                    selectedSizes.includes(s)
                      ? "border-brand-gold bg-brand-muted/[13%] text-brand-gold"
                      : "border-brand-muted bg-transparent text-brand-muted"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Color filter */}
          {/* <div>
            <p className="text-[11px] text-brand-gold tracking-[0.2em] uppercase font-body m-0 mb-2.5">
              Color
            </p>
            <div className="flex gap-2 flex-wrap">
              {colorOptions.map(c => (
                <button
                  key={c.value}
                  onClick={() => onToggleColor(c.value)}
                  title={c.label}
                  className={`w-[26px] h-[26px] rounded-full border-2 cursor-pointer outline-none ${
                    selectedColors.includes(c.value) ? "border-brand-gold" : "border-transparent"
                  }`}
                  style={{
                    background: c.hex,
                    boxShadow: selectedColors.includes(c.value) ? `0 0 0 1px ${c.hex}` : "none",
                  }}
                />
              ))}
            </div>
          </div> */}

          {/* Price range filter */}
          <div>
            <p className="text-[11px] text-brand-gold tracking-[0.2em] uppercase font-body m-0 mb-2.5">
              Price — ₹0 to ₹{priceRange[1].toLocaleString()}
            </p>
            <input
              type="range" min={0} max={8000} step={100}
              value={priceRange[1]}
              onChange={e => onPriceChange([0, Number(e.target.value)])}
              className="w-full accent-brand-gold"
            />
            <div className="flex justify-between text-[10px] text-brand-muted mt-1 font-body">
              <span>₹0</span><span>₹8,000</span>
            </div>
          </div>

          {/* Clear all */}
          <div className="flex items-end">
            <button
              onClick={onClearAll}
              className="flex items-center gap-[5px] px-3.5 py-[7px] border border-brand-muted rounded bg-transparent text-brand-muted text-xs cursor-pointer"
            >
              <X size={13} /> Clear all
            </button>
          </div>
        </div>
      </div>
    </>
  );
}