// pages/admin/AdminCoupons.jsx
// Create, edit, activate/deactivate and delete coupons. Also lets the admin
// mark one coupon as the "Welcome" coupon shown in the new-visitor popup.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, ChevronLeft, ToggleLeft, ToggleRight, Tag, Gift, X } from "lucide-react";
import api from "../../services/api";

const EMPTY_FORM = {
  code: "",
  name: "",
  discountType: "percentage",
  discountValue: "",
  maxDiscount: "",
  minOrderValue: "",
  expiresAt: "",
  usageLimit: "",
  perUserLimit: 1,
  isWelcomeCoupon: false,
};

const inputStyle = {
  width: "100%", background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4,
  padding: "10px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", boxSizing: "border-box",
  fontFamily: "'Alegreya SC', serif",
};

const labelStyle = { fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", marginBottom: 6, display: "block", letterSpacing: "0.05em" };

export default function AdminCoupons() {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await api.get("/coupons/admin");
      setCoupons(res.data.coupons);
    } catch (err) {
      setError("Failed to load coupons.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => setForm(prev => ({ ...prev, [key]: value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setFormError("");
    setShowForm(false);
  };

  const handleCreate = async () => {
    setFormError("");
    if (!form.code.trim() || !form.name.trim() || !form.discountValue) {
      setFormError("Coupon code, name and discount value are required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim(),
        name: form.name.trim(),
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : 0,
        minOrderValue: form.minOrderValue ? Number(form.minOrderValue) : 0,
        expiresAt: form.expiresAt || null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : 0,
        perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : 1,
        isWelcomeCoupon: form.isWelcomeCoupon,
      };
      const res = await api.post("/coupons/admin", payload);
      setCoupons(prev => [res.data.coupon, ...prev].map(c =>
        form.isWelcomeCoupon && c._id !== res.data.coupon._id ? { ...c, isWelcomeCoupon: false } : c
      ));
      resetForm();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to create coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (coupon) => {
    setToggling(coupon._id);
    try {
      const res = await api.put(`/coupons/admin/${coupon._id}`, { isActive: !coupon.isActive });
      setCoupons(prev => prev.map(c => c._id === coupon._id ? res.data.coupon : c));
    } catch {
      alert("Failed to update coupon.");
    } finally {
      setToggling(null);
    }
  };

  const handleSetWelcome = async (coupon) => {
    setToggling(coupon._id);
    try {
      const res = await api.put(`/coupons/admin/${coupon._id}`, { isWelcomeCoupon: !coupon.isWelcomeCoupon });
      const updated = res.data.coupon;
      setCoupons(prev => prev.map(c => {
        if (c._id === updated._id) return updated;
        if (updated.isWelcomeCoupon) return { ...c, isWelcomeCoupon: false };
        return c;
      }));
    } catch {
      alert("Failed to update welcome coupon.");
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this coupon? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await api.delete(`/coupons/admin/${id}`);
      setCoupons(prev => prev.filter(c => c._id !== id));
    } catch {
      alert("Failed to delete coupon.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <button
            onClick={() => navigate("/admin")}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#6C6D6E", fontSize: 12, fontFamily: "'Alegreya SC', serif", background: "none", border: "none", cursor: "pointer", marginBottom: 16 }}
          >
            <ChevronLeft size={14} /> Back to Admin
          </button>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
            <div>
              <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
                Admin · Coupon Management
              </p>
              <h1 style={{ fontSize: "clamp(24px, 4vw, 38px)", fontWeight: 800, margin: 0, letterSpacing: "-0.02em" }}>
                Coupons ({coupons.length})
              </h1>
            </div>
            <button
              onClick={() => setShowForm(true)}
              style={{ display: "flex", alignItems: "center", gap: 8, background: "#C0202A", color: "#fff", border: "none", borderRadius: 4, padding: "10px 20px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
            >
              <Plus size={16} /> Add Coupon
            </button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px" }}>

        {/* Create form */}
        {showForm && (
          <div style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, padding: 24, marginBottom: 24, position: "relative" }}>
            <button onClick={resetForm} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "#6C6D6E" }}>
              <X size={18} />
            </button>
            <h2 style={{ fontSize: 16, fontWeight: 700, margin: "0 0 20px", color: "#FCFFFC" }}>New Coupon</h2>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div>
                <label style={labelStyle}>Coupon Code *</label>
                <input style={inputStyle} placeholder="e.g. WELCOME20" value={form.code}
                  onChange={e => handleChange("code", e.target.value.toUpperCase())} />
              </div>
              <div>
                <label style={labelStyle}>Name / Label *</label>
                <input style={inputStyle} placeholder="e.g. Welcome Offer" value={form.name}
                  onChange={e => handleChange("name", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Discount Type</label>
                <select style={inputStyle} value={form.discountType} onChange={e => handleChange("discountType", e.target.value)}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat amount (₹)</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Discount Value * {form.discountType === "percentage" ? "(%)" : "(₹)"}</label>
                <input style={inputStyle} type="number" placeholder={form.discountType === "percentage" ? "e.g. 20" : "e.g. 200"}
                  value={form.discountValue} onChange={e => handleChange("discountValue", e.target.value)} />
              </div>
              {form.discountType === "percentage" && (
                <div>
                  <label style={labelStyle}>Max Discount Cap (₹, optional)</label>
                  <input style={inputStyle} type="number" placeholder="e.g. 500" value={form.maxDiscount}
                    onChange={e => handleChange("maxDiscount", e.target.value)} />
                </div>
              )}
              <div>
                <label style={labelStyle}>Minimum Order Value (₹)</label>
                <input style={inputStyle} type="number" placeholder="e.g. 999" value={form.minOrderValue}
                  onChange={e => handleChange("minOrderValue", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Expiry Date (optional)</label>
                <input style={inputStyle} type="date" value={form.expiresAt}
                  onChange={e => handleChange("expiresAt", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Total Usage Limit (0 = unlimited)</label>
                <input style={inputStyle} type="number" placeholder="e.g. 100" value={form.usageLimit}
                  onChange={e => handleChange("usageLimit", e.target.value)} />
              </div>
              <div>
                <label style={labelStyle}>Per-User Limit</label>
                <input style={inputStyle} type="number" value={form.perUserLimit}
                  onChange={e => handleChange("perUserLimit", e.target.value)} />
              </div>
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 20, cursor: "pointer" }}>
              <input type="checkbox" checked={form.isWelcomeCoupon} onChange={e => handleChange("isWelcomeCoupon", e.target.checked)} />
              <span style={{ fontSize: 12, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>
                Use as the "Welcome" popup coupon shown to new visitors
              </span>
            </label>

            {formError && (
              <div style={{ marginTop: 16, background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", fontSize: 13, color: "#C0202A" }}>
                {formError}
              </div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button
                onClick={handleCreate}
                disabled={saving}
                style={{ background: "#C0202A", color: "#fff", border: "none", borderRadius: 4, padding: "10px 24px", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "'Alegreya SC', serif", opacity: saving ? 0.6 : 1 }}
              >
                {saving ? "Saving..." : "Create Coupon"}
              </button>
              <button
                onClick={resetForm}
                style={{ background: "none", color: "#6C6D6E", border: "1px solid #6C6D6E", borderRadius: 4, padding: "10px 24px", fontSize: 13, cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && (
          <div style={{ background: "#2A0A0A", border: "1px solid #C0202A", borderRadius: 4, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#C0202A" }}>
            {error}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
            Loading coupons...
          </div>
        ) : coupons.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <p style={{ color: "#6C6D6E", fontSize: 15 }}>No coupons yet. Create your first one above.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {coupons.map(coupon => (
              <div
                key={coupon._id}
                style={{ background: "#1D1D1D", border: coupon.isWelcomeCoupon ? "1px solid #6C6D6E66" : "1px solid #6C6D6E", borderRadius: 8, padding: "16px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}
              >
                {/* Icon */}
                <div style={{ width: 44, height: 44, borderRadius: 8, background: "#C0202A22", border: "1px solid #C0202A44", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {coupon.isWelcomeCoupon ? <Gift size={18} stroke="#FCFFFC" /> : <Tag size={18} stroke="#C0202A" />}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 200 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <p style={{ fontSize: 14, fontWeight: 700, color: "#FCFFFC", margin: 0, fontFamily: "'Alegreya SC', serif", letterSpacing: "0.04em" }}>
                      {coupon.code}
                    </p>
                    {coupon.isWelcomeCoupon && (
                      <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 3, background: "#6C6D6E22", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", border: "1px solid #6C6D6E44" }}>
                        WELCOME POPUP
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: "#6C6D6E", margin: "3px 0 0" }}>{coupon.name}</p>
                  <p style={{ fontSize: 11, color: "#6C6D6E", margin: "3px 0 0", fontFamily: "'Alegreya SC', serif" }}>
                    {coupon.discountType === "percentage" ? `${coupon.discountValue}% off` : `₹${coupon.discountValue} off`}
                    {coupon.minOrderValue > 0 && ` · Min ₹${coupon.minOrderValue}`}
                    {coupon.usageLimit > 0 && ` · ${coupon.usedCount}/${coupon.usageLimit} used`}
                    {coupon.expiresAt && ` · Expires ${new Date(coupon.expiresAt).toLocaleDateString()}`}
                  </p>
                </div>

                {/* Welcome toggle */}
                <button
                  onClick={() => handleSetWelcome(coupon)}
                  disabled={toggling === coupon._id}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "1px solid #6C6D6E", borderRadius: 4, padding: "7px 12px", cursor: "pointer", fontSize: 11, fontFamily: "'Alegreya SC', serif", color: coupon.isWelcomeCoupon ? "#FCFFFC" : "#6C6D6E" }}
                >
                  <Gift size={13} /> {coupon.isWelcomeCoupon ? "Welcome coupon" : "Make welcome"}
                </button>

                {/* Active toggle */}
                <button
                  onClick={() => handleToggleActive(coupon)}
                  disabled={toggling === coupon._id}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", fontSize: 12, fontFamily: "'Alegreya SC', serif", color: coupon.isActive ? "#2ECC71" : "#C0202A" }}
                >
                  {coupon.isActive
                    ? <><ToggleRight size={20} stroke="#2ECC71" /> Active</>
                    : <><ToggleLeft size={20} stroke="#C0202A" /> Off</>
                  }
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(coupon._id)}
                  disabled={deleting === coupon._id}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "#2A0A0A", border: "1px solid #C0202A33", borderRadius: 4, padding: "7px 14px", fontSize: 12, color: "#C0202A", cursor: "pointer", fontFamily: "'Alegreya SC', serif" }}
                >
                  <Trash2 size={13} /> {deleting === coupon._id ? "..." : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
