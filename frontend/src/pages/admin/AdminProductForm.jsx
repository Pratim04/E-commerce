// pages/admin/AdminProductForm.jsx
// Used for both Add Product and Edit Product
// If :id param exists → edit mode (pre-fills form from API)
// If no :id → add mode (blank form)

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Plus, X, Upload, Loader } from "lucide-react";
import api from "../../services/api";

const SIZES      = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
const BADGES     = ["", "New", "Hot", "Sale", "Limited", "Exclusive", "Trending"];
const TYPES      = ["Customized", "Non-Customized"];
const CATEGORIES = ["T-Shirts", "Shirts", "Hoodies", "Sweatshirts", "Jackets", "Trousers", "Co-ords", "Accessories"];

const EMPTY_FORM = {
  name:          "",
  category:      "",
  type:          "Non-Customized",
  description:   "",
  price:         "",
  originalPrice: "",
  sizes:         [],
  colors:        [],
  images:        [],
  badge:         "",
  stock:         "",
  inStock:       true,
};

export default function AdminProductForm() {
  const navigate          = useNavigate();
  const { id }            = useParams();
  const isEdit            = Boolean(id);
  const fileInputRef      = useRef(null);

  const [form, setForm]           = useState(EMPTY_FORM);
  const [loading, setLoading]     = useState(false);
  const [fetching, setFetching]   = useState(isEdit);
  const [error, setError]         = useState("");
  const [success, setSuccess]     = useState("");
  const [newColor, setNewColor]   = useState("#C0202A");
  const [uploading, setUploading] = useState(false);

  // If edit mode — fetch existing product
  useEffect(() => {
    if (!isEdit) return;
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/admin/products/${id}`);
        const p   = res.data.product;
        setForm({
          name:          p.name          || "",
          category:      p.category      || "",
          type:          p.type          || "Non-Customized",
          description:   p.description   || "",
          price:         p.price         || "",
          originalPrice: p.originalPrice || "",
          sizes:         p.sizes         || [],
          colors:        p.colors        || [],
          images:        p.images        || [],
          badge:         p.badge         || "",
          stock:         p.stock         ?? "",
          inStock:       p.inStock       ?? true,
        });
      } catch {
        setError("Failed to load product.");
      } finally {
        setFetching(false);
      }
    };
    fetchProduct();
  }, [id, isEdit]);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  // ── Sizes ──────────────────────────────────────────────────────────
  const toggleSize = (size) => {
    setForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size],
    }));
  };

  // ── Colors ─────────────────────────────────────────────────────────
  const addColor = () => {
    if (!form.colors.includes(newColor)) {
      setForm(prev => ({ ...prev, colors: [...prev.colors, newColor] }));
    }
  };
  const removeColor = (c) => setForm(prev => ({ ...prev, colors: prev.colors.filter(x => x !== c) }));

  // ── Image Upload ───────────────────────────────────────────────────
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    setError("");

    try {
      const uploadedUrls = [];

      for (const file of files) {
        const formData = new FormData();
        formData.append("image", file);

        const res = await api.post("/admin/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        uploadedUrls.push(res.data.url);
      }

      setForm(prev => ({ ...prev, images: [...prev.images, ...uploadedUrls] }));
    } catch (err) {
      setError("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      // Reset file input so same file can be re-uploaded
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (index) => {
    setForm(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }));
  };

  // ── Submit ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim())       return setError("Product name is required.");
    if (!form.category)          return setError("Category is required.");
    if (!form.price)             return setError("Selling price is required.");
    if (!form.originalPrice)     return setError("MRP is required.");
    if (Number(form.price) > Number(form.originalPrice)) return setError("Selling price cannot be more than MRP.");
    if (form.sizes.length === 0) return setError("Select at least one size.");
    if (form.images.length === 0) return setError("Upload at least one product image.");

    const payload = {
      ...form,
      price:         Number(form.price),
      originalPrice: Number(form.originalPrice),
      stock:         Number(form.stock) || 0,
    };

    setLoading(true);
    try {
      if (isEdit) {
        await api.put(`/admin/products/${id}`, payload);
        setSuccess("Product updated successfully!");
      } else {
        await api.post("/admin/products", payload);
        setSuccess("Product added successfully!");
        setForm(EMPTY_FORM);
      }
      setTimeout(() => navigate("/admin/products"), 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", display: "flex", alignItems: "center", justifyContent: "center" }}>
        Loading product...
      </div>
    );
  }

  const discount = form.price && form.originalPrice
    ? Math.round(((form.originalPrice - form.price) / form.originalPrice) * 100)
    : 0;

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <button
            onClick={() => navigate("/admin/products")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6C6D6E", fontSize: 12, fontFamily: "'Alegreya SC', serif", background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}
          >
            <ChevronLeft size={14} /> Back to Products
          </button>
          <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
            Admin · {isEdit ? "Edit Product" : "Add Product"}
          </p>
          <h1 style={{ fontSize: "clamp(24px, 4vw, 36px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
        </div>
      </div>

      {/* Form */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "32px 16px" }}>
        <form onSubmit={handleSubmit}>

          {error && (
            <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: "#C0202A" }}>
              {error}
            </div>
          )}
          {success && (
            <div style={{ background: "#0A2A0A", border: "1px solid #2ECC71", borderRadius: 4, padding: "10px 14px", marginBottom: 20, fontSize: 13, color: "#2ECC71" }}>
              {success}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* ── BASIC INFO ─────────────────────────────────────── */}
            <Section title="Basic Info">
              <Field label="Product Name">
                <input type="text" value={form.name} onChange={e => update("name", e.target.value)} placeholder="e.g. Heritage Linen Shirt" style={inputStyle} />
              </Field>

              <div className="admin-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                <Field label="Category">
                  <select value={form.category} onChange={e => update("category", e.target.value)} style={inputStyle}>
                    <option value="">Select category</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </Field>
                <Field label="Type">
                  <select value={form.type} onChange={e => update("type", e.target.value)} style={inputStyle}>
                    {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
              </div>

              <Field label="Description">
                <textarea value={form.description} onChange={e => update("description", e.target.value)} placeholder="Describe the product..." rows={3} style={{ ...inputStyle, resize: "vertical" }} />
              </Field>
            </Section>

            {/* ── PRICING ────────────────────────────────────────── */}
            <Section title="Pricing">
              <div className="admin-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                <Field label="MRP (Original Price ₹)">
                  <input type="number" value={form.originalPrice} onChange={e => update("originalPrice", e.target.value)} placeholder="e.g. 2999" style={inputStyle} />
                </Field>
                <Field label="Selling Price ₹">
                  <input type="number" value={form.price} onChange={e => update("price", e.target.value)} placeholder="e.g. 1999" style={inputStyle} />
                </Field>
              </div>
              {discount > 0 && (
                <p style={{ fontSize: 12, color: "#2ECC71", fontFamily: "'Alegreya SC', serif", marginTop: 4 }}>
                  ✓ {discount}% discount will show on product card
                </p>
              )}
            </Section>

            {/* ── STOCK ──────────────────────────────────────────── */}
            <Section title="Stock">
              <div className="admin-form-grid" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                <Field label="Quantity in Stock">
                  <input type="number" value={form.stock} onChange={e => update("stock", e.target.value)} placeholder="e.g. 50" style={inputStyle} />
                </Field>
                <Field label="Stock Status">
                  <div style={{ display: "flex", gap: 8, paddingTop: 4 }}>
                    {[true, false].map(val => (
                      <button
                        key={String(val)}
                        type="button"
                        onClick={() => update("inStock", val)}
                        style={{
                          flex: 1, padding: "10px 0", borderRadius: 4, border: "1px solid",
                          fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif",
                          background: form.inStock === val ? (val ? "#0A2A0A" : "#2A0A0A") : "transparent",
                          borderColor: form.inStock === val ? (val ? "#2ECC71" : "#C0202A") : "#6C6D6E",
                          color: form.inStock === val ? (val ? "#2ECC71" : "#C0202A") : "#6C6D6E",
                        }}
                      >
                        {val ? "In Stock" : "Out of Stock"}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
            </Section>

            {/* ── SIZES ──────────────────────────────────────────── */}
            <Section title="Available Sizes">
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {SIZES.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    style={{
                      width: 48, height: 48, borderRadius: 4, border: "1px solid",
                      fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif",
                      background: form.sizes.includes(size) ? "#C0202A" : "transparent",
                      borderColor: form.sizes.includes(size) ? "#C0202A" : "#6C6D6E",
                      color: form.sizes.includes(size) ? "#fff" : "#6C6D6E",
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </Section>

            {/* ── COLORS ─────────────────────────────────────────── */}
            <Section title="Colors">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {form.colors.map((c, i) => (
                    <div key={i} style={{ position: "relative" }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: c, border: "2px solid #6C6D6E" }} />
                      <button
                        type="button"
                        onClick={() => removeColor(c)}
                        style={{ position: "absolute", top: -6, right: -6, width: 16, height: 16, borderRadius: "50%", background: "#C0202A", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        <X size={9} stroke="#fff" />
                      </button>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="color" value={newColor} onChange={e => setNewColor(e.target.value)} style={{ width: 36, height: 36, borderRadius: "50%", border: "none", cursor: "pointer", background: "none" }} />
                  <button
                    type="button"
                    onClick={addColor}
                    style={{ display: "flex", alignItems: "center", gap: 5, background: "transparent", border: "1px solid #6C6D6E", borderRadius: 4, padding: "7px 14px", fontSize: 12, color: "#FCFFFC", cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
                  >
                    <Plus size={13} /> Add Color
                  </button>
                </div>
              </div>
            </Section>

            {/* ── IMAGES ─────────────────────────────────────────── */}
            <Section title="Product Images">

              {/* Uploaded images preview */}
              {form.images.length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                  {form.images.map((img, i) => (
                    <div key={i} style={{ position: "relative", width: 80, height: 80 }}>
                      <img
                        src={img}
                        alt={`Product ${i + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 6, border: "1px solid #6C6D6E" }}
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: "#C0202A", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                      >
                        <X size={11} stroke="#fff" />
                      </button>
                      {i === 0 && (
                        <span style={{ position: "absolute", bottom: 4, left: 4, fontSize: 9, background: "#500006", color: "#FCFFFC", padding: "1px 5px", borderRadius: 3, fontFamily: "'Alegreya SC', serif", fontWeight: 700 }}>
                          MAIN
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload button */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageUpload}
                style={{ display: "none" }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  width: "100%", padding: "20px", border: "2px dashed #6C6D6E", borderRadius: 6,
                  background: "transparent", cursor: uploading ? "not-allowed" : "pointer",
                  color: uploading ? "#6C6D6E" : "#6C6D6E", fontSize: 13, fontFamily: "'Alegreya SC', serif",
                  transition: "border-color 0.2s",
                }}
                onMouseEnter={e => !uploading && (e.currentTarget.style.borderColor = "#FCFFFC")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "#6C6D6E")}
              >
                {uploading
                  ? <><Loader size={16} style={{ animation: "spin 1s linear infinite" }} /> Uploading...</>
                  : <><Upload size={16} /> Click to upload images (JPG, PNG, WebP)</>
                }
              </button>
              <p style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", marginTop: 6 }}>
                You can select multiple images at once. First image will be the main product image.
              </p>

              <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @media (min-width: 480px) {
                  .admin-form-grid { grid-template-columns: 1fr 1fr !important; }
                }
              `}</style>
            </Section>

            {/* ── BADGE ──────────────────────────────────────────── */}
            <Section title="Badge (Optional)">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {BADGES.map(b => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => update("badge", b)}
                    style={{
                      padding: "7px 16px", borderRadius: 4, border: "1px solid",
                      fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif",
                      background: form.badge === b ? "#6C6D6E22" : "transparent",
                      borderColor: form.badge === b ? "#FCFFFC" : "#6C6D6E",
                      color: form.badge === b ? "#FCFFFC" : "#6C6D6E",
                    }}
                  >
                    {b === "" ? "None" : b}
                  </button>
                ))}
              </div>
            </Section>

          </div>

          {/* Submit */}
          <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid #6C6D6E", display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              style={{ padding: "12px 24px", borderRadius: 4, border: "1px solid #6C6D6E", background: "transparent", color: "#6C6D6E", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || uploading}
              style={{ padding: "12px 32px", borderRadius: 4, border: "none", background: loading ? "#6C6D6E" : "#C0202A", color: "#fff", fontSize: 13, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Alegreya SC', serif" }}
            >
              {loading ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", borderBottom: "1px solid #6C6D6E", background: "#141210" }}>
        <p style={{ fontSize: 11, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.15em", textTransform: "uppercase", margin: 0 }}>
          {title}
        </p>
      </div>
      <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E",
  borderRadius: 4, padding: "10px 12px", fontSize: 13, color: "#FCFFFC",
  outline: "none", boxSizing: "border-box", fontFamily: "'Alegreya SC', serif",
};