// pages/admin/AdminProducts.jsx
// Lists all products with edit/delete/stock toggle actions

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Edit2, Trash2, ChevronLeft, ToggleLeft, ToggleRight, Search } from "lucide-react";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import SubName from "../../components/Common/SubName";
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
    (p.subName || "").toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

      {/* Header */}
      <div className="border-b border-brand-border px-6 pt-12 pb-7 bg-brand-dark">
        <div className="max-w-[1100px] mx-auto">
          <button
            onClick={() => navigate("/admin")}
            className="inline-flex items-center gap-1.5 text-brand-muted text-xs font-body bg-transparent border-none cursor-pointer mb-4"
          >
            <ChevronLeft size={14} /> Back to Admin
          </button>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2">
                Admin · Product Management
              </p>
              <h1 className="text-[clamp(24px,4vw,38px)] font-extrabold tracking-[-0.02em] m-0 text-brand-heading font-display">
                Products ({products.length})
              </h1>
            </div>
            <button
              onClick={() => navigate("/admin/products/new")}
              className="flex items-center gap-2 bg-brand-btn text-white border-none rounded px-5 py-2.5 text-[13px] font-bold cursor-pointer font-body"
            >
              <Plus size={16} /> Add Product
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 py-6">

        {/* Search */}
        <div className="relative mb-6">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-muted" />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-brand-dark border border-brand-border rounded pl-[38px] pr-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 mb-4 text-[13px] text-brand-btn font-body">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="text-center py-16 text-brand-muted font-body">
            Loading products...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-brand-muted text-[15px] mb-4 font-body">
              {search ? "No products match your search." : "No products yet."}
            </p>
            {!search && (
              <button
                onClick={() => navigate("/admin/products/new")}
                className="bg-brand-btn text-white border-none rounded px-6 py-2.5 text-[13px] font-bold cursor-pointer font-body"
              >
                Add First Product
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map(product => (
              <div
                key={product._id}
                className="bg-brand-dark border border-brand-border rounded-lg px-5 py-4 flex items-center gap-4 flex-wrap"
              >
                {/* Image */}
                <div className="w-14 h-14 rounded-md overflow-hidden bg-brand-dark border border-brand-border flex-shrink-0">
                  {product.images?.[0] ? (
                    <img src={getOptimizedImage(product.images[0], 300)} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-brand-muted text-[10px] font-body">
                      No img
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-[160px]">
                  <p className="text-sm font-semibold text-brand-gold mb-[3px] font-body">{product.name}<SubName text={product.subName} /></p>
                  <p className="text-[11px] text-brand-muted m-0 font-body">
                    {product.category} · ₹{product.price?.toLocaleString()} · Stock: {product.stock ?? "—"}
                  </p>
                </div>

                {/* Badge */}
                {product.badge && (
                  <span className="text-[10px] px-2 py-[3px] rounded-[3px] bg-brand-border/[13%] text-brand-gold border border-brand-border/[27%] font-body">
                    {product.badge}
                  </span>
                )}

                {/* Stock toggle */}
                <button
                  onClick={() => handleToggleStock(product)}
                  disabled={toggling === product._id}
                  className={`flex items-center gap-1.5 bg-transparent border-none cursor-pointer text-xs font-body ${
                    product.inStock ? "text-brand-success" : "text-brand-btn"
                  }`}
                >
                  {product.inStock
                    ? <><ToggleRight size={20} className="text-brand-success" stroke="currentColor" /> In Stock</>
                    : <><ToggleLeft size={20} className="text-brand-btn" stroke="currentColor" /> Out of Stock</>
                  }
                </button>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                    className="flex items-center gap-1.5 bg-brand-dark border border-brand-border rounded px-3.5 py-[7px] text-xs text-brand-gold cursor-pointer font-body"
                  >
                    <Edit2 size={13} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(product._id)}
                    disabled={deleting === product._id}
                    className="flex items-center gap-1.5 bg-brand-errorBg border border-brand-btn/20 rounded px-3.5 py-[7px] text-xs text-brand-btn cursor-pointer font-body"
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