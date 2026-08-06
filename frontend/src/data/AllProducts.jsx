// pages/AllProducts.jsx
// Combined catalogue page — shows both Customized and Non-Customized products
// in one place, with a Customized / Non-Customized / All toggle on top of the
// existing filter system. Reuses ProductCard + ProductFilters as-is.

import React, { useState } from "react";
import ProductCard from "../components/ProductCard/ProductCard";
import ProductFilters from "../components/Filters/ProductFilters";
import { allProducts, allCategories, productTypes } from "../data/allProducts";

export default function AllProducts() {
  // ── Type toggle (Customized / Non-Customized / All) ────────────────────
  const [selectedType, setSelectedType] = useState("All");

  // ── Filter & sort state ─────────────────────────────────────────────────
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSizes,    setSelectedSizes]    = useState([]);
  const [priceRange,       setPriceRange]       = useState([0, 8000]);
  const [sortBy,           setSortBy]           = useState("featured");
  const [filterOpen,       setFilterOpen]       = useState(false);

  // ── Wishlist state ──────────────────────────────────────────────────────
  const [wishlist, setWishlist] = useState([]);

  // ── Handlers ─────────────────────────────────────────────────────────
  const handleToggleSize     = s  => setSelectedSizes(prev => prev.includes(s)  ? prev.filter(x => x !== s)  : [...prev, s]);
  const handleToggleWishlist = id => setWishlist(prev      => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const handleClearAll = () => {
    setSelectedSizes([]);
    setPriceRange([0, 8000]);
  };

  // ── Filter + sort logic ─────────────────────────────────────────────────
  const filteredProducts = allProducts
    .filter(p => selectedType === "All" || p.type === selectedType)
    .filter(p => selectedCategory === "All" || p.category === selectedCategory)
    .filter(p => selectedSizes.length === 0 || p.sizes.some(s => selectedSizes.includes(s)))
    .filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    .sort((a, b) => {
      if (sortBy === "price-asc")  return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating")     return b.rating - a.rating;
      return 0;
    });

  // ── Type toggle pills (Customized / Non-Customized / All) ───────────────
  const typeToggle = (
    <div
      style={{
        display: "flex", gap: 8, marginBottom: 16,
        borderBottom: "1px solid #6C6D6E", paddingBottom: 16,
      }}
    >
      {productTypes.map(type => (
        <button
          key={type}
          onClick={() => setSelectedType(type)}
          style={{
            padding: "8px 18px", borderRadius: 4, border: "1px solid",
            fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap",
            fontFamily: "'Alegreya SC', serif", textTransform: "uppercase", letterSpacing: "0.08em",
            transition: "all 0.15s",
            background:  selectedType === type ? "#C0202A" : "transparent",
            borderColor: selectedType === type ? "#C0202A" : "#6C6D6E",
            color:       selectedType === type ? "#fff" : "#6C6D6E",
          }}
        >
          {type}
        </button>
      ))}
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

      {/* Page Header */}
      <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <p style={{ fontSize: 11, color: "#FCFFFC", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
            The Full Range · Customized & Everyday
          </p>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 46px)", fontWeight: 800, margin: "0 0 10px", letterSpacing: "-0.02em", color: "#FCFFFC" }}>
            All Products
          </h1>
          <p style={{ fontSize: 14, color: "#6C6D6E", margin: 0, maxWidth: 480, lineHeight: 1.6 }}>
            Browse our complete collection — brand-crafted exclusives and everyday essentials, all in one place.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

        {/* Filters — type toggle + category pills + toolbar + panel, all reused */}
        <ProductFilters
          categories={allCategories}
          extraFilters={typeToggle}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          selectedSizes={selectedSizes}
          onToggleSize={handleToggleSize}
          selectedColors={[]}
          onToggleColor={() => {}}
          priceRange={priceRange}
          onPriceChange={setPriceRange}
          sortBy={sortBy}
          onSortChange={setSortBy}
          filterOpen={filterOpen}
          onToggleFilter={() => setFilterOpen(prev => !prev)}
          onClearAll={handleClearAll}
          resultCount={filteredProducts.length}
        />

        {/* Product Grid — same ProductCard component, combined data */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 20px", color: "#6C6D6E" }}>
            <p style={{ fontSize: 16, margin: "0 0 12px" }}>No products match your filters.</p>
            <button
              onClick={() => { setSelectedType("All"); setSelectedCategory("All"); handleClearAll(); }}
              style={{ color: "#FCFFFC", background: "none", border: "none", cursor: "pointer", fontSize: 13 }}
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
                key={`${product.type}-${product.id}`}
                product={product}
                wishlist={wishlist}
                onWishlist={handleToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>

      {/* Responsive grid breakpoints — same as other product pages */}
      <style>{`
        @media (min-width: 640px)  { .product-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 16px !important; } }
        @media (min-width: 1024px) { .product-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; } }
      `}</style>
    </div>
  );
}
