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
      className="flex gap-2 mb-4 border-b border-b-brand-muted pb-4"
    >
      {productTypes.map(type => (
        <button
          key={type}
          onClick={() => setSelectedType(type)}
          className={`py-2 px-[18px] rounded border text-xs font-bold cursor-pointer whitespace-nowrap font-display uppercase tracking-[0.08em] [transition:all_0.15s] ${selectedType === type ? "bg-brand-btn" : "bg-transparent"} ${selectedType === type ? "border-brand-btn" : "border-brand-muted"} ${selectedType === type ? "text-[#fff]" : "text-brand-muted"}`}
        >
          {type}
        </button>
      ))}
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-display">
      {/* Page Header */}
      <div className="border-b border-b-brand-muted pt-12 px-6 pb-7 bg-brand-dark">
        <div className="max-w-[1200px] my-0 mx-auto">
          <p className="text-[11px] text-brand-gold tracking-[0.3em] uppercase font-display mt-0 mx-0 mb-2">
            The Full Range · Customized & Everyday
          </p>
          <h1 className="text-[clamp(26px, 5vw, 46px)] font-extrabold mt-0 mx-0 mb-2.5 tracking-[-0.02em] text-brand-gold">
            All Products
          </h1>
          <p className="text-sm text-brand-muted m-0 max-w-[480px] leading-[1.6]">
            Browse our complete collection — brand-crafted exclusives and everyday essentials, all in one place.
          </p>
        </div>
      </div>
      <div className="max-w-[1200px] my-0 mx-auto py-6 px-4">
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
          <div className="text-center py-20 px-5 text-brand-muted">
            <p className="text-base mt-0 mx-0 mb-3">No products match your filters.</p>
            <button
              onClick={() => { setSelectedType("All"); setSelectedCategory("All"); handleClearAll(); }}
              className="text-brand-gold border-0 cursor-pointer text-[13px]"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div
            className="product-grid grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5"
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
    </div>
  );
}
