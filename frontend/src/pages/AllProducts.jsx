import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "../components/CustomProductCard/ProductCard";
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

  const searchedProducts = useSearch(products, searchQuery, ["name", "category", "description"]);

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
    <div style={{ display: "flex", gap: 8, marginBottom: 16, borderBottom: "1px solid #6C6D6E", paddingBottom: 16 }}>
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

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>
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
          {searchQuery && (
            <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 8, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4, padding: "6px 10px 6px 14px", fontSize: 12, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>
              Results for "<strong style={{ color: "#FCFFFC" }}>{searchQuery}</strong>"
              <button onClick={clearSearch} style={{ background: "none", border: "none", color: "#6C6D6E", cursor: "pointer", padding: 2, display: "flex" }} aria-label="Clear search">✕</button>
            </div>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>

        {error && (
          <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "80px 0", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
            Loading products...
          </div>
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
              <div style={{ textAlign: "center", padding: "80px 20px", color: "#6C6D6E" }}>
                <p style={{ fontSize: 16, margin: "0 0 12px" }}>
                  {searchQuery ? `No products match "${searchQuery}".` : "No products match your filters."}
                </p>
                <button onClick={() => { setSelectedType("All"); setSelectedCategory("All"); handleClearAll(); clearSearch(); }} style={{ color: "#FCFFFC", background: "none", border: "none", cursor: "pointer", fontSize: 13 }}>
                  Clear all filters
                </button>
              </div>
            ) : (
              <div className="product-grid" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
                {filteredProducts.map(product => (
                  <ProductCard key={product._id} product={{ ...product, id: product._id }} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        @media (min-width: 640px)  { .product-grid { grid-template-columns: repeat(3, 1fr) !important; gap: 16px !important; } }
        @media (min-width: 1024px) { .product-grid { grid-template-columns: repeat(4, 1fr) !important; gap: 20px !important; } }
      `}</style>
    </div>
  );
}