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

const inputClass = "w-full bg-brand-dark border border-brand-border rounded px-3 py-2.5 text-[13px] text-brand-gold outline-none box-border font-body";
const labelClass = "text-[11px] text-brand-muted font-body mb-1.5 block tracking-[0.05em]";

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
                Admin · Coupon Management
              </p>
              <h1 className="text-[clamp(24px,4vw,38px)] font-extrabold tracking-[-0.02em] m-0 text-brand-heading font-display">
                Coupons ({coupons.length})
              </h1>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 bg-brand-btn text-white border-none rounded px-5 py-2.5 text-[13px] font-bold cursor-pointer font-body"
            >
              <Plus size={16} /> Add Coupon
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 py-6">

        {/* Create form */}
        {showForm && (
          <div className="bg-brand-dark border border-brand-border rounded-lg p-6 mb-6 relative">
            <button onClick={resetForm} className="absolute top-4 right-4 bg-transparent border-none cursor-pointer text-brand-muted">
              <X size={18} />
            </button>
            <h2 className="text-base font-bold mb-5 text-brand-gold font-body">New Coupon</h2>

            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
              <div>
                <label className={labelClass}>Coupon Code *</label>
                <input className={inputClass} placeholder="e.g. WELCOME20" value={form.code}
                  onChange={e => handleChange("code", e.target.value.toUpperCase())} />
              </div>
              <div>
                <label className={labelClass}>Name / Label *</label>
                <input className={inputClass} placeholder="e.g. Welcome Offer" value={form.name}
                  onChange={e => handleChange("name", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Discount Type</label>
                <select className={inputClass} value={form.discountType} onChange={e => handleChange("discountType", e.target.value)}>
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat amount (₹)</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Discount Value * {form.discountType === "percentage" ? "(%)" : "(₹)"}</label>
                <input className={inputClass} type="number" placeholder={form.discountType === "percentage" ? "e.g. 20" : "e.g. 200"}
                  value={form.discountValue} onChange={e => handleChange("discountValue", e.target.value)} />
              </div>
              {form.discountType === "percentage" && (
                <div>
                  <label className={labelClass}>Max Discount Cap (₹, optional)</label>
                  <input className={inputClass} type="number" placeholder="e.g. 500" value={form.maxDiscount}
                    onChange={e => handleChange("maxDiscount", e.target.value)} />
                </div>
              )}
              <div>
                <label className={labelClass}>Minimum Order Value (₹)</label>
                <input className={inputClass} type="number" placeholder="e.g. 999" value={form.minOrderValue}
                  onChange={e => handleChange("minOrderValue", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Expiry Date (optional)</label>
                <input className={inputClass} type="date" value={form.expiresAt}
                  onChange={e => handleChange("expiresAt", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Total Usage Limit (0 = unlimited)</label>
                <input className={inputClass} type="number" placeholder="e.g. 100" value={form.usageLimit}
                  onChange={e => handleChange("usageLimit", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Per-User Limit</label>
                <input className={inputClass} type="number" value={form.perUserLimit}
                  onChange={e => handleChange("perUserLimit", e.target.value)} />
              </div>
            </div>

            <label className="flex items-center gap-2 mt-5 cursor-pointer">
              <input type="checkbox" checked={form.isWelcomeCoupon} onChange={e => handleChange("isWelcomeCoupon", e.target.checked)} />
              <span className="text-xs text-brand-gold font-body">
                Use as the "Welcome" popup coupon shown to new visitors
              </span>
            </label>

            {formError && (
              // NOTE: same bg-brand-errorBg dependency as prior files — pending config addition.
              <div className="mt-4 bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 text-[13px] text-brand-btn font-body">
                {formError}
              </div>
            )}

            <div className="flex gap-2.5 mt-5">
              <button
                onClick={handleCreate}
                disabled={saving}
                className={`bg-brand-btn text-white border-none rounded px-6 py-2.5 text-[13px] font-bold cursor-pointer font-body ${saving ? "opacity-60" : ""}`}
              >
                {saving ? "Saving..." : "Create Coupon"}
              </button>
              <button
                onClick={resetForm}
                className="bg-transparent text-brand-muted border border-brand-border rounded px-6 py-2.5 text-[13px] cursor-pointer font-body"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-brand-errorBg border border-brand-btn rounded px-3.5 py-2.5 mb-4 text-[13px] text-brand-btn font-body">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-16 text-brand-muted font-body">
            Loading coupons...
          </div>
        ) : coupons.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-brand-muted text-[15px] font-body">No coupons yet. Create your first one above.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {coupons.map(coupon => (
              <div
                key={coupon._id}
                // NOTE: border-brand-border/40 replaces hardcoded "#6C6D6E66" via opacity modifier on the token.
                className={`bg-brand-dark rounded-lg px-5 py-4 flex items-center gap-4 flex-wrap border ${
                  coupon.isWelcomeCoupon ? "border-brand-border/40" : "border-brand-border"
                }`}
              >
                {/* Icon */}
                <div className="w-11 h-11 rounded-lg bg-brand-btn/[13%] border border-brand-btn/[27%] flex items-center justify-center flex-shrink-0">
                  {coupon.isWelcomeCoupon ? <Gift size={18} className="text-brand-gold" stroke="currentColor" /> : <Tag size={18} className="text-brand-btn" stroke="currentColor" />}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-[200px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-bold text-brand-gold m-0 tracking-[0.04em] font-body">
                      {coupon.code}
                    </p>
                    {coupon.isWelcomeCoupon && (
                      <span className="text-[10px] px-2 py-0.5 rounded-[3px] bg-brand-border/[13%] text-brand-gold border border-brand-border/[27%] font-body">
                        WELCOME POPUP
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-brand-muted mt-[3px] font-body">{coupon.name}</p>
                  <p className="text-[11px] text-brand-muted mt-[3px] font-body">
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
                  className={`flex items-center gap-1.5 bg-transparent border border-brand-border rounded px-3 py-[7px] cursor-pointer text-[11px] font-body ${
                    coupon.isWelcomeCoupon ? "text-brand-gold" : "text-brand-muted"
                  }`}
                >
                  <Gift size={13} /> {coupon.isWelcomeCoupon ? "Welcome coupon" : "Make welcome"}
                </button>

                {/* Active toggle */}
                <button
                  onClick={() => handleToggleActive(coupon)}
                  disabled={toggling === coupon._id}
                  className={`flex items-center gap-1.5 bg-transparent border-none cursor-pointer text-xs font-body ${
                    coupon.isActive ? "text-brand-success" : "text-brand-btn"
                  }`}
                >
                  {coupon.isActive
                    ? <><ToggleRight size={20} className="text-brand-success" stroke="currentColor" /> Active</>
                    : <><ToggleLeft size={20} className="text-brand-btn" stroke="currentColor" /> Off</>
                  }
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(coupon._id)}
                  disabled={deleting === coupon._id}
                  className="flex items-center gap-1.5 bg-brand-errorBg border border-brand-btn/20 rounded px-3.5 py-[7px] text-xs text-brand-btn cursor-pointer font-body"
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