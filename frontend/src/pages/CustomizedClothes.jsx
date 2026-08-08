import React, { useState, useEffect } from "react";
import ProductCard from "../components/CustomProductCard/ProductCard";
import ProductFilters from "../components/Filter/ProductFilters";
import api from "../services/api";

export default function CustomizedClothes() {
  const [products, setProducts]                 = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSizes, setSelectedSizes]       = useState([]);
  const [selectedColors, setSelectedColors]     = useState([]);
  const [priceRange, setPriceRange]             = useState([0, 8000]);
  const [sortBy, setSortBy]                     = useState("featured");
  const [filterOpen, setFilterOpen]             = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/admin/public/products");
        // Filter only Customized products
        setProducts(res.data.products.filter(p => p.type === "Customized"));
      } catch (err) {
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleToggleSize  = s => setSelectedSizes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const handleToggleColor = c => setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  const handleClearAll    = () => { setSelectedSizes([]); setSelectedColors([]); setPriceRange([0, 8000]); };

  const allCategories = ["All", ...new Set(products.map(p => p.category).filter(Boolean))];

  const filteredProducts = products
    .filter(p => selectedCategory === "All" || p.category === selectedCategory)
    .filter(p => selectedSizes.length === 0 || p.sizes.some(s => selectedSizes.includes(s)))
    .filter(p => p.price >= priceRange[0] && p.price <= priceRange[1])
    .sort((a, b) => {
      if (sortBy === "price-asc")  return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "rating")     return b.rating - a.rating;
      return 0;
    });

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-description font-body">
      <div className="border-b border-brand-border py-12 px-6 bg-brand-dark">
        <div className="max-w-[1200px] mx-auto">
          {/* <p style={{ fontSize: 11, color: "#FCFFFC", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
            Brand Crafted · Made to Order
          </p> */}
          {/* <h1 style={{ fontSize: "clamp(26px, 5vw, 46px)", fontWeight: 800, margin: "0 0 10px", letterSpacing: "-0.02em", color: "#FCFFFC" }}>
            Retroriwaaz Originals
          </h1> */}
          {/* <p style={{ fontSize: 14, color: "#6C6D6E", margin: 0, maxWidth: 480, lineHeight: 1.6 }}>
            Each piece is exclusively crafted by RetroRiwaaz — heritage techniques, modern silhouettes.
          </p> */}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {error && (
          // TODO: background "#2A0A0A" is hardcoded — no matching token in tailwind.config.js.
          // Add a token (e.g. colors.brand.errorBg) or tell me which existing token to reuse.
          <div className="rounded border border-brand-btn text-brand-btn text-[13px] px-3.5 py-2.5 mb-4" style={{ background: "#2A0A0A" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-brand-description font-body">
            Loading products...
          </div>
        ) : (
          <>
            <ProductFilters
              categories={allCategories}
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

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 px-5 text-brand-description">
                <p className="text-base mb-3 font-body">No pieces match your filters.</p>
                <button
                  onClick={() => { setSelectedCategory("All"); handleClearAll(); }}
                  className="text-brand-gold bg-transparent border-none cursor-pointer text-[13px] font-body"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {filteredProducts.map(product => (
                  <ProductCard key={product._id} product={{ ...product, id: product._id }} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}