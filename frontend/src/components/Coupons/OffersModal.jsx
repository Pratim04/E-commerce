// components/Coupons/OffersModal.jsx
//
// "View All Offers" bottom sheet, opened from the cart drawer (and
// checkout page) coupon section. Two tabs:
//
//   Brand Offers   — the store's coupon codes (same data AvailableOffers
//                    uses), full list, tap-to-copy or tap-to-apply.
//   Payment Offers — the two payment-method incentives configured at
//                    checkout: ₹30 off for paying online, ₹50 handling
//                    fee for Cash on Delivery. Informational here — they're
//                    actually applied once a payment method is selected on
//                    the Checkout page, not from this modal.

import React, { useState, useEffect } from "react";
import { X, Tag, Copy, Check, CreditCard, Truck } from "lucide-react";
import api from "../../services/api";

export default function OffersModal({ isOpen, onClose, mode = "info", onApply, appliedCode = "", subtotal = null, initialTab = "brand" }) {
    const [tab, setTab] = useState(initialTab);
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [copiedCode, setCopiedCode] = useState("");
    const [applyingCode, setApplyingCode] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        setTab(initialTab);
        const fetchCoupons = async () => {
            setLoading(true);
            try {
                const res = await api.get("/coupons/active");
                setCoupons(res.data.coupons || []);
            } catch (err) {
                console.error("Failed to load offers:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCoupons();
    }, [isOpen, initialTab]);

    if (!isOpen) return null;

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
        onClose();
    };

    const visibleCoupons = coupons.filter((c) => c.code !== appliedCode);

    return (
        <>
            {/* Overlay */}
            <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[60]" />

            {/* Sheet */}
            <div className="fixed bottom-0 left-0 right-0 sm:top-0 sm:left-auto sm:right-0 z-[70] w-full sm:w-[min(400px,100vw)] max-h-[85vh] sm:max-h-full sm:h-full bg-brand-dark border-t sm:border-t-0 sm:border-l border-brand-muted rounded-t-2xl sm:rounded-none flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-brand-muted shrink-0">
                    <h3 className="font-display text-brand-heading text-base font-bold tracking-wide m-0">
                        All Offers
                    </h3>
                    <button onClick={onClose} className="bg-transparent border-none cursor-pointer text-brand-muted p-1">
                        <X size={18} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 px-5 py-3.5 border-b border-brand-muted shrink-0">
                    <button
                        type="button"
                        onClick={() => setTab("brand")}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-[12px] font-bold font-body border transition-colors duration-150 ${tab === "brand"
                                ? "bg-brand-success/10 border-brand-success text-brand-success"
                                : "bg-transparent border-brand-muted text-brand-muted"
                            }`}
                    >
                        <Tag size={12} /> Brand Offers
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab("payment")}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-full text-[12px] font-bold font-body border transition-colors duration-150 ${tab === "payment"
                                ? "bg-brand-success/10 border-brand-success text-brand-success"
                                : "bg-transparent border-brand-muted text-brand-muted"
                            }`}
                    >
                        <CreditCard size={12} /> Payment Offers
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto">
                    {tab === "brand" ? (
                        loading ? (
                            <p className="text-xs text-brand-muted font-body text-center py-8">Loading offers...</p>
                        ) : visibleCoupons.length === 0 ? (
                            <p className="text-xs text-brand-muted font-body text-center py-8">No brand offers available right now.</p>
                        ) : (
                            <div className="flex flex-col divide-y divide-brand-border">
                                {visibleCoupons.map((c) => {
                                    const eligible = subtotal === null || subtotal >= (c.minOrderValue || 0);
                                    return (
                                        <div key={c.code} className="flex items-center justify-between gap-3 px-5 py-3.5">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <Tag size={15} className="text-brand-btn shrink-0" />
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-sm font-bold text-brand-gold font-body tracking-[0.06em]">{c.code}</span>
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
                                                    className={`shrink-0 px-3 py-1.5 rounded border text-[11px] font-bold font-body whitespace-nowrap ${eligible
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
                        )
                    ) : (
                        <div className="flex flex-col">
                            <p className="text-[11px] text-brand-muted font-body px-5 pt-4 pb-1 m-0">
                                Applied automatically once you pick a payment method at checkout
                            </p>
                            <div className="flex flex-col divide-y divide-brand-border">
                                <PaymentOfferRow
                                    icon={<CreditCard size={16} className="text-brand-success" />}
                                    title="Pay Online & Save ₹30"
                                    desc="Get a flat ₹30 off when you pay via UPI, card, or net banking at checkout."
                                />
                                <PaymentOfferRow
                                    icon={<Truck size={16} className="text-brand-warning" />}
                                    title="Cash on Delivery — ₹50 handling fee"
                                    desc="A flat ₹50 handling fee applies when you choose to pay on delivery."
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

function PaymentOfferRow({ icon, title, desc }) {
    return (
        <div className="flex items-start gap-3 px-5 py-3.5">
            <span className="shrink-0 mt-0.5">{icon}</span>
            <div className="min-w-0">
                <p className="m-0 text-[13px] font-bold text-brand-gold font-body">{title}</p>
                <p className="mt-1 mb-0 text-[11px] text-brand-muted font-body">{desc}</p>
            </div>
        </div>
    );
}