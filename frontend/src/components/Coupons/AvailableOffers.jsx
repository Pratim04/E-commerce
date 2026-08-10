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
// Collapsed by default: shows the single best applicable coupon plus the
// resulting price ("Get it at ₹X"). Tapping the header expands a dropdown
// with the full offer list. Renders nothing (no empty-state clutter) if
// there are no offers to show.

import React, { useState, useEffect, useMemo } from "react";
import { Tag, Copy, Check, Sparkles, ChevronDown, ChevronUp } from "lucide-react";
import api from "../../services/api";

export default function AvailableOffers({ mode = "info", onApply, appliedCode = "", subtotal = null }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");
  const [applyingCode, setApplyingCode] = useState("");
  const [expanded, setExpanded] = useState(false);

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

  // Actual rupee value a coupon saves against a given base amount, capped
  // by maxDiscount (if the coupon has one) and by the base amount itself
  // (a coupon can never discount below ₹0).
  const calcDiscountAmount = (c, base) => {
    if (base === null || base === undefined) return null;
    let amt = c.discountType === "flat" ? c.discountValue : (base * c.discountValue) / 100;
    if (c.maxDiscount) amt = Math.min(amt, c.maxDiscount);
    return Math.max(0, Math.min(amt, base));
  };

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

  // Pick the coupon that saves the most money right now. Only coupons the
  // user is currently eligible for (min order value met) are considered;
  // if subtotal is unknown we can't fairly compare flat vs % coupons, so we
  // just fall back to the first one as a teaser (no price shown).
  const bestOffer = useMemo(() => {
    if (visibleCoupons.length === 0) return null;

    if (subtotal === null) {
      return { coupon: visibleCoupons[0], discountAmount: null };
    }

    const eligible = visibleCoupons.filter((c) => subtotal >= (c.minOrderValue || 0));
    if (eligible.length === 0) return null;

    let best = eligible[0];
    let bestAmt = calcDiscountAmount(best, subtotal);
    for (const c of eligible.slice(1)) {
      const amt = calcDiscountAmount(c, subtotal);
      if (amt > bestAmt) {
        best = c;
        bestAmt = amt;
      }
    }
    return { coupon: best, discountAmount: bestAmt };
  }, [visibleCoupons, subtotal]);

  if (loading || visibleCoupons.length === 0) return null;

  const showBestPreview = !appliedCode && bestOffer && bestOffer.discountAmount !== null;
  const finalPrice = showBestPreview ? Math.round(subtotal - bestOffer.discountAmount) : null;

  return (
    <div className="bg-brand-dark border border-brand-border rounded-lg overflow-hidden">
      {/* Collapsed header — best deal + toggle */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 border-b border-brand-border bg-transparent cursor-pointer text-left"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles size={14} className="text-brand-gold shrink-0" />
          <div className="min-w-0">
            <span className="text-[11px] tracking-[0.2em] uppercase text-brand-gold font-body block">
              Available Offers
            </span>
            {showBestPreview ? (
              <p className="text-[11px] text-brand-muted mt-0.5 font-body truncate">
                Best: <span className="text-brand-gold font-bold">{bestOffer.coupon.code}</span>{" "}
                ({discountLabel(bestOffer.coupon)})
              </p>
            ) : appliedCode ? (
              <p className="text-[11px] text-brand-muted mt-0.5 font-body">
                View more offers
              </p>
            ) : (
              <p className="text-[11px] text-brand-muted mt-0.5 font-body">
                {visibleCoupons.length} offer{visibleCoupons.length > 1 ? "s" : ""} available
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showBestPreview && (
            <div className="text-right leading-tight">
              <div className="text-[10px] text-brand-muted font-body">Get it at</div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-brand-muted line-through font-body">
                  ₹{Math.round(subtotal).toLocaleString()}
                </span>
                <span className="text-sm font-bold text-brand-success font-body">
                  ₹{finalPrice.toLocaleString()}
                </span>
              </div>
            </div>
          )}
          {expanded ? (
            <ChevronUp size={16} className="text-brand-muted" />
          ) : (
            <ChevronDown size={16} className="text-brand-muted" />
          )}
        </div>
      </button>

      {/* Expanded dropdown — full offer list */}
      {expanded && (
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
      )}
    </div>
  );
}