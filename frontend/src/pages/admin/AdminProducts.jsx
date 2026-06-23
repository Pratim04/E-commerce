// pages/admin/AdminProducts.jsx
// Lists all products with edit/delete/stock toggle actions

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, ChevronLeft, ToggleLeft, ToggleRight, Search } from "lucide-react";
import api from "../../services/api";

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState("");
  const [search, setSearch]       = useState("");
  const [deleting, setDeleting]   = useState(null);
  const [toggling, setToggling]   = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/products");
      setProducts(res.data.products);
    } catch (err) {
      setError("Failed to load products.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch {
      alert("Failed to delete product.");
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleStock = async (product) => {
    setToggling(product._id);
    try {
      const res = await api.put(`/admin/products/${product._id}`, {
        ...product,
        inStock: !product.inStock,
      });
      setProducts(prev => prev.map(p => p._id === product._id ? res.data.product : p));
    } catch {
      alert("Failed to update stock.");
    } finally {
      setToggling(null);
    }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#181713", color: "#F0EBE0", fontFamily: "sans-serif" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #2A2820", padding: "48px 24px 28px", background: "#111008" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <button
            onClick={() => navigate("/admin")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6B6550", fontSize: 12, fontFamily: "monospace", background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}
          >
            <ChevronLeft size={14} /> Back to Admin
          </button>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "monospace", margin: "0 0 8px" }}>
                Admin · Product Management
              </p>
              <h1 style={{ fontSize: "clamp(24px, 4vw, 38px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                Products ({products.length})
              </h1>
            </div>
            <button
              onClick={() => navigate("/admin/products/new")}
              style={{ display: "flex", alignItems: "center", gap: 8, background: "#C0202A", color: "#fff", border: "none", borderRadius: 4, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "monospace" }}
            >
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>

        {/* Search */}
        <div style={{ position: "relative", marginBottom: 24 }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6B6550" }} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ width: "100%", background: "#1A1910", border: "1px solid #2A2820", borderRadius: 4, padding: "10px 12px 10px 38px", fontSize: 13, color: "#F0EBE0", outline: "none", boxSizing: "border-box" }}
          />
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#6B6550", fontFamily: "monospace" }}>
            Loading products...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <p style={{ color: "#4A4535", fontSize: 15, marginBottom: 16 }}>
              {search ? "No products match your search." : "No products yet."}
            </p>
            {!search && (
              <button
                onClick={() => navigate("/admin/products/new")}
                style={{ background: "#C0202A", color: "#fff", border: "none", borderRadius: 4, padding: "10px 24px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
              >
                Add First Product
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {filtered.map(product => (
              <div
                key={product._id}
                style={{ background: "#1A1910", border: "1px solid #2A2820", borderRadius: 8, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}
              >
                {/* Image */}
                <div style={{ width: 56, height: 56, borderRadius: 6, overflow: "hidden", background: "#0F0E0A", flexShrink: 0, border: "1px solid #2A2820" }}>
                  {product.images?.[0] ? (
                    <img src={product.images[0]} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#3A3528", fontSize: 10 }}>
                      No img
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 160 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "#F0EBE0", margin: "0 0 3px" }}>{product.name}</p>
                  <p style={{ fontSize: 11, color: "#6B6550", margin: 0, fontFamily: "monospace" }}>
                    {product.category} · ₹{product.price?.toLocaleString()} · Stock: {product.stock ?? "—"}
                  </p>
                </div>

                {/* Badge */}
                {product.badge && (
                  <span style={{ fontSize: 10, padding: "3px 8px", borderRadius: 3, background: "#C9A84C22", color: "#C9A84C", fontFamily: "monospace", border: "1px solid #C9A84C44" }}>
                    {product.badge}
                  </span>
                )}

                {/* Stock toggle */}
                <button
                  onClick={() => handleToggleStock(product)}
                  disabled={toggling === product._id}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 12, fontFamily: "monospace", color: product.inStock ? "#2ECC71" : "#C0202A" }}
                >
                  {product.inStock
                    ? <><ToggleRight size={20} stroke="#2ECC71" /> In Stock</>
                    : <><ToggleLeft size={20} stroke="#C0202A" /> Out of Stock</>
                  }
                </button>

                {/* Actions */}
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                    style={{ display: "flex", alignItems: "center", gap: 6, background: "#1A1910", border: "1px solid #2A2820", borderRadius: 4, padding: "7px 14px", fontSize: 12, color: "#C9A84C", cursor: "pointer", fontFamily: "monospace" }}
                  >
                    <Edit2 size={13} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    disabled={deleting === product._id}
                    style={{ display: "flex", alignItems: "center", gap: 6, background: "#2A0A0A", border: "1px solid #C0202A33", borderRadius: 4, padding: "7px 14px", fontSize: 12, color: "#C0202A", cursor: "pointer", fontFamily: "monospace" }}
                  >
                    <Trash2 size={13} /> {deleting === product._id ? "..." : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
