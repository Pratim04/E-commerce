import React, { useState, useEffect } from "react";
import ProductCard from "../components/CustomProductCard/ProductCard";
import ProductFilters from "../components/Filter/ProductFilters";
import api from "../services/api";

export default function ReadyToWear() {
  const [products, setProducts]                 = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSizes, setSelectedSizes]       = useState([]);
  const [priceRange, setPriceRange]             = useState([0, 8000]);
  const [sortBy, setSortBy]                     = useState("featured");
  const [filterOpen, setFilterOpen]             = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/admin/public/products");
        // Filter only Non-Customized products
        setProducts(res.data.products.filter(p => p.type === "Non-Customized"));
      } catch (err) {
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleToggleSize = s => setSelectedSizes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  const handleClearAll   = () => { setSelectedSizes([]); setPriceRange([0, 8000]); };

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
      <div className="border-b border-brand-border pt-12 px-6 pb-7 bg-brand-dark">
        <div className="max-w-[1200px] mx-auto">
          {/* <p className="text-[11px] text-brand-muted tracking-[0.3em] uppercase font-mono mb-2">
            Ready to Wear · Everyday Essentials
          </p> */}
          {/* <h1 className="text-[clamp(26px,5vw,46px)] font-display font-extrabold mb-2.5 tracking-[-0.02em] text-brand-heading">
            Chic & Casuals
          </h1> */}
          {/* <p className="text-sm text-brand-description font-body m-0 max-w-[480px] leading-relaxed">
            Everyday staples built for comfort and style — quality fabrics, clean cuts, ready to wear.
          </p> */}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 py-6">
        {error && (
          // NOTE: using bg-brand-errorBg — assumes brand.errorBg (#2A0A0A) gets added to config.
          <div className="bg-brand-errorBg border border-brand-btn rounded mb-4 px-3.5 py-2.5 text-[13px] text-brand-btn">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 text-brand-muted font-body">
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

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 px-5 text-brand-muted">
                <p className="text-base mb-3 font-body">No items match your filters.</p>
                <button onClick={() => { setSelectedCategory("All"); handleClearAll(); }} className="text-brand-gold bg-transparent border-none cursor-pointer text-[13px] font-body">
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