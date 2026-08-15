// components/Cart/PriceDetails.jsx
//
// Shared "Price Details" breakdown used on both the cart drawer and the
// checkout page order summary:
//   Original MRP → Discount on MRP → Coupon Discount → (optional) payment
//   adjustment → Total Amount, plus a "You're saving ₹X on this order"
//   banner summing every discount actually applied.
//
// `paymentAdjustment` is a signed rupee amount: negative for a discount
// (e.g. -30 for "Pay Online" savings), positive for a surcharge (e.g. +50
// COD handling fee). Pass 0/undefined to omit the line entirely — used on
// the cart drawer, where no payment method has been chosen yet.

import React from "react";
import { Sparkles } from "lucide-react";

export default function PriceDetails({
    mrpTotal,
    mrpDiscount,
    couponDiscount = 0,
    paymentAdjustment = 0,
    paymentAdjustmentLabel = "",
    total,
    onApplyCouponClick,
}) {
    const totalSavings = Math.max(0, mrpDiscount) + Math.max(0, couponDiscount) + Math.max(0, -paymentAdjustment);

    return (
        <div className="flex flex-col gap-2.5">
            <p className="text-[11px] text-brand-gold font-body tracking-[0.15em] uppercase m-0 mb-0.5">
                Price Details
            </p>

            <PriceLine label="Original MRP" value={`₹${mrpTotal.toLocaleString()}`} />

            {mrpDiscount > 0 && (
                <PriceLine label="Discount on MRP" value={`-₹${mrpDiscount.toLocaleString()}`} valueColorClass="text-brand-success" />
            )}

            {couponDiscount > 0 ? (
                <PriceLine label="Coupon Discount" value={`-₹${couponDiscount.toLocaleString()}`} valueColorClass="text-brand-success" />
            ) : (
                <div className="flex justify-between items-center">
                    <span className="text-xs text-brand-muted font-body">Coupon Discount</span>
                    {onApplyCouponClick ? (
                        <button
                            type="button"
                            onClick={onApplyCouponClick}
                            className="text-xs font-bold font-body text-brand-btn bg-transparent border-none cursor-pointer p-0"
                        >
                            Apply Coupon
                        </button>
                    ) : (
                        <span className="text-xs font-body text-brand-btn">Apply Coupon</span>
                    )}
                </div>
            )}

            {paymentAdjustment !== 0 && (
                <PriceLine
                    label={paymentAdjustmentLabel || (paymentAdjustment < 0 ? "Online Payment Discount" : "COD Handling Fee")}
                    value={`${paymentAdjustment < 0 ? "-" : "+"}₹${Math.abs(paymentAdjustment).toLocaleString()}`}
                    valueColorClass={paymentAdjustment < 0 ? "text-brand-success" : "text-brand-warning"}
                />
            )}

            <div className="border-t border-brand-muted pt-2.5 flex justify-between items-center">
                <span className="text-[13px] font-bold text-brand-gold">Total Amount</span>
                <span className="text-lg font-extrabold text-brand-gold font-body">₹{Math.max(0, total).toLocaleString()}</span>
            </div>

            {totalSavings > 0 && (
                <div className="flex items-center justify-center gap-1.5 bg-brand-successBg border border-brand-success rounded-md px-3 py-2 mt-0.5">
                    <Sparkles size={13} className="stroke-brand-success shrink-0" />
                    <span className="text-[12px] text-brand-success font-body font-semibold">
                        You're saving ₹{Math.round(totalSavings).toLocaleString()} on this order
                    </span>
                </div>
            )}
        </div>
    );
}

function PriceLine({ label, value, valueColorClass = "text-brand-gold" }) {
    return (
        <div className="flex justify-between items-center">
            <span className="text-xs text-brand-muted font-body">{label}</span>
            <span className={`text-xs font-body ${valueColorClass}`}>{value}</span>
        </div>
    );
}