// components/Coupons/AvailableOffers.jsx
//
// Shows the store's currently usable coupons ("Available Offers") — the
// same coupon wallet used in Account -> Coupons, reused here for two spots:
//
//   mode="info"  (Product Details page) — browse + copy a code, nothing is
//                applied from here since there's no cart context yet.
//   mode="apply" (Checkout page)        — tapping a coupon applies it right
//                away via onApply(code). Once applied it drops out of this
//                list (pass appliedCode), and once actually used on a placed
//                order it won't come back at all — the backend excludes any
//                coupon the logged-in user has already used up to their
//                per-user limit.
//
// Renders nothing (no empty-state clutter) if there are no offers to show.

import React, { useState, useEffect } from "react";
import { Tag, Copy, Check, Sparkles } from "lucide-react";
import api from "../../services/api";

export default function AvailableOffers({ mode = "info", onApply, appliedCode = "", subtotal = null }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");
  const [applyingCode, setApplyingCode] = useState("");

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const res = await api.get("/coupons/active");
        setCoupons(res.data.coupons || []);
      } catch (err) {
        console.error("Failed to load available offers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const discountLabel = (c) =>
    c.discountType === "flat" ? `₹${c.discountValue} OFF` : `${c.discountValue}% OFF`;

  const handleCopy = (code) => {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(""), 2000);
    });
  };

  const handleApply = async (code) => {
    if (!onApply) return;
    setApplyingCode(code);
    await onApply(code);
    setApplyingCode("");
  };

  // The coupon currently applied at checkout shouldn't also sit in the
  // "still available to apply" list.
  const visibleCoupons = coupons.filter((c) => c.code !== appliedCode);

  if (loading || visibleCoupons.length === 0) return null;

  return (
    <div className="bg-brand-dark border border-brand-border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-brand-border">
        <Sparkles size={14} className="text-brand-gold" />
        <span className="text-[11px] tracking-[0.2em] uppercase text-brand-gold font-body">
          Available Offers
        </span>
      </div>

      <div className="flex flex-col divide-y divide-brand-border">
        {visibleCoupons.map((c) => {
          const eligible = subtotal === null || subtotal >= (c.minOrderValue || 0);
          return (
            <div key={c.code} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <Tag size={15} className="text-brand-btn shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold text-brand-gold font-body tracking-[0.06em]">
                      {c.code}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-brand-successBg border border-brand-success text-brand-success font-body">
                      {discountLabel(c)}
                    </span>
                  </div>
                  <p className="text-[11px] text-brand-muted mt-0.5 font-body">
                    {c.name}
                    {c.minOrderValue > 0 && ` · Min order ₹${c.minOrderValue.toLocaleString()}`}
                  </p>
                  {!eligible && (
                    <p className="text-[10px] text-brand-btn mt-0.5 font-body">
                      Add ₹{(c.minOrderValue - subtotal).toLocaleString()} more to unlock
                    </p>
                  )}
                </div>
              </div>

              {mode === "apply" ? (
                <button
                  type="button"
                  onClick={() => handleApply(c.code)}
                  disabled={!eligible || applyingCode === c.code}
                  className={`shrink-0 px-3 py-1.5 rounded border text-[11px] font-bold font-body whitespace-nowrap ${
                    eligible
                      ? "bg-brand-btn border-brand-btn text-white cursor-pointer"
                      : "bg-transparent border-brand-border text-brand-muted cursor-not-allowed"
                  }`}
                >
                  {applyingCode === c.code ? "Applying..." : "Apply"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCopy(c.code)}
                  className="shrink-0 flex items-center gap-1.5 bg-transparent border border-brand-border rounded px-2.5 py-1.5 text-brand-gold text-[11px] cursor-pointer font-body"
                >
                  {copiedCode === c.code ? <Check size={12} /> : <Copy size={12} />}
                  {copiedCode === c.code ? "Copied" : "Copy"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
