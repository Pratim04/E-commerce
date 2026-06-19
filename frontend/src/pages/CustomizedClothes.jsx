// pages/CustomizedClothes.jsx
// Page-level orchestrator: owns all state, filter logic, sorting logic,
// and renders the product grid. No inline UI primitives — delegates to
// ProductCard and ProductFilters components.

import React, { useState } from "react";
import ProductCard from "../components/CustomProductCard/ProductCard";
import ProductFilters from "../components/Filter/ProductFilters";
import { dummyProducts } from "../data/customizedProducts";

export default function CustomizedClothes() {
  // ── Filter & sort state ───────────────────────────────────────────────
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSizes,    setSelectedSizes]    = useState([]);
  const [selectedColors,   setSelectedColors]   = useState([]);
  const [priceRange,       setPriceRange]       = useState([0, 8000]);
  const [sortBy,           setSortBy]           = useState("featured");
  const [filterOpen,       setFilterOpen]       = useState(false);

  // ── Wishlist state ────────────────────────────────────────────────────
  const [wishlist, setWishlist] = useState([]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleToggleSize    = s  => setSelectedSizes(prev  => prev.includes(s)  ? prev.filter(x => x !== s)  : [...prev, s]);
  const handleToggleColor   = c  => setSelectedColors(prev => prev.includes(c)  ? prev.filter(x => x !== c)  : [...prev, c]);
  const handleToggleWishlist = id => setWishlist(prev      => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleClearAll = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange([0, 8000]);
  };

  // ── Filter + sort logic ───────────────────────────────────────────────
  const filteredProducts = dummyProducts
    .filter(p => selectedCategory === "All" || p.category === selectedCategory)
    .filter(p => selectedSizes.length === 0 || p.sizes.some(s => selectedSizes.includes(s)))
    .filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    .sort((a, b) => {
      if (sortBy === "price-asc")  return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating")     return b.rating - a.rating;
      return 0; // "featured" — original order
    });

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif" }}>

      {/* Page Header */}
      <div style={{ borderBottom: "1px solid #2A2820", padding: "48px 24px 28px", background: "#111008" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p style={{ fontSize: 11, color: "#C9A84C", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 8px" }}>
            Brand Crafted · Made to Order
          </p>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 46px)", fontWeight: 800, margin: "0 0 10px", letterSpacing: "-0.02em", color: "#F0EBE0" }}>
            Customized Collection
          </h1>
          <p style={{ fontSize: 14, color: "#6B6550", margin: 0, maxWidth: 480, lineHeight: 1.6 }}>
            Each piece is exclusively crafted by RetroRiwaaz — heritage techniques, modern silhouettes.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

        {/* Filters: categories, toolbar, collapsible panel */}
        <ProductFilters
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedSizes={selectedSizes}
          onToggleSize={handleToggleSize}
          selectedColors={selectedColors}
          onToggleColor={handleToggleColor}
          priceRange={priceRange}
          onPriceChange={setPriceRange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterOpen={filterOpen}
          onToggleFilter={() => setFilterOpen(prev => !prev)}
          onClearAll={handleClearAll}
          resultCount={filteredProducts.length}
        />

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 20px", color: "#4A4535" }}>
            <p style={{ fontSize: 16, margin: "0 0 12px" }}>No pieces match your filters.</p>
            <button
              onClick={() => { setSelectedCategory("All"); handleClearAll(); }}
              style={{ color: "#C9A84C", background: "none", border: "none", cursor: "pointer", fontSize: 13 }}
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div
            className="product-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}
          >
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                wishlist={wishlist}
                onWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>

      {/* Responsive grid breakpoints */}
      <style>{`
        @media (min-width: 640px)  { .product-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 16px !important; } }
        @media (min-width: 1024px) { .product-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; } }
      `}</style>
    </div>
  );
}
