import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/CustomProductCard/ProductCard";
import ProductGridSkeleton from "../components/CustomProductCard/ProductGridSkeleton";
import ProductFilters from "../components/Filter/ProductFilters";
import { useSearch } from "../hooks/useSearch";
import api from "../services/api";

const productTypes = ["All", "Customized", "Non-Customized"];

export default function AllProducts() {
  const [products, setProducts]         = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSizes, setSelectedSizes]       = useState([]);
  const [priceRange, setPriceRange]             = useState([0, 8000]);
  const [sortBy, setSortBy]                     = useState("featured");
  const [filterOpen, setFilterOpen]             = useState(false);
  const [searchParams, setSearchParams]         = useSearchParams();
  const searchQuery = searchParams.get("q") || "";

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get("/admin/public/products");
        setProducts(res.data.products);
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
  const clearSearch = () => setSearchParams(prev => { const p = new URLSearchParams(prev); p.delete("q"); return p; });

  // Get unique categories from real products
  const allCategories = ["All", ...new Set(products.map(p => p.category).filter(Boolean))];

  const searchedProducts = useSearch(products, searchQuery, ["name", "subName", "category", "description"]);

  const filteredProducts = searchedProducts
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

  const typeToggle = (
    <div className="flex gap-2 mb-4 border-b border-brand-border pb-4">
      {productTypes.map(type => (
        <button
          key={type}
          onClick={() => setSelectedType(type)}
          className={`px-[18px] py-2 rounded border text-xs font-bold whitespace-nowrap font-display uppercase tracking-[0.08em] transition-all duration-150 ${
            selectedType === type
              ? "bg-brand-btn border-brand-btn text-brand-gold"
              : "bg-transparent border-brand-border text-brand-muted"
          }`}
        >
          {type}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">
      <div className="border-b border-brand-border px-6 pt-12 pb-7 bg-brand-dark">
        <div className="max-w-[1200px] mx-auto">
          {/* <h1 className="text-[clamp(26px,5vw,46px)] font-extrabold mb-2.5 tracking-[-0.02em] text-brand-gold font-display">
            All Products
          </h1> */}
          {searchQuery && (
            <div className="mt-3.5 inline-flex items-center gap-2 bg-brand-dark border border-brand-border rounded pl-3.5 pr-2.5 py-1.5 text-xs text-brand-gold font-body">
              Results for "<strong className="text-brand-gold font-display">{searchQuery}</strong>"
              <button onClick={clearSearch} className="bg-transparent border-none text-brand-muted cursor-pointer p-0.5 flex" aria-label="Clear search">✕</button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 py-6">

        {error && (
          <div className="bg-[#2A0A0A] border border-brand-btn rounded px-3.5 py-2.5 mb-4 text-[13px] text-brand-btn font-body">
            {error}
          </div>
        )}

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <>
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

            {filteredProducts.length === 0 ? (
              <div className="text-center py-20 px-5 text-brand-muted font-body">
                <p className="text-base mb-3">
                  {searchQuery ? `No products match "${searchQuery}".` : "No products match your filters."}
                </p>
                <button onClick={() => { setSelectedType("All"); setSelectedCategory("All"); handleClearAll(); clearSearch(); }} className="text-brand-gold bg-transparent border-none cursor-pointer text-[13px] font-body">
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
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