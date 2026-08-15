import React, { useState } from "react";
import { Tag, X, CheckCircle, ChevronRight } from "lucide-react";
import { useLaunchLock } from "../../context/LaunchLockcontext";
import PriceDetails from "./PriceDetails";
import OffersModal from "../Coupons/OffersModal";

export default function CartSummary({
  subtotal,
  discount,
  total,
  mrpTotal,
  mrpDiscount,
  couponCode,
  setCouponCode,
  couponApplied,
  appliedCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  onCheckout,
}) {
  const [couponMsg, setCouponMsg] = useState(null);
  const [applying, setApplying] = useState(false);
  const [offersOpen, setOffersOpen] = useState(false);
  const { locked } = useLaunchLock();

  const handleApply = async () => {
    setApplying(true);
    const result = await onApplyCoupon();
    setApplying(false);
    setCouponMsg(result);
    setTimeout(() => setCouponMsg(null), 3000);
  };

  // Applying a coupon tapped inside the "View All Offers" modal — same
  // codepath as the manual input, just with an explicit code override.
  const handleApplyFromModal = async (code) => {
    setCouponCode(code);
    const result = await onApplyCoupon(code);
    setCouponMsg(result);
    setTimeout(() => setCouponMsg(null), 3000);
    return result;
  };

  return (
    <div className="flex flex-col">

      {/* Coupon */}
      <div className="px-6 py-3.5 border-t border-brand-muted">
        {couponApplied ? (
          <div className="flex items-center justify-between bg-brand-success/10 border border-brand-success/25 rounded-md px-3 py-2">
            <div className="flex items-center gap-[7px]">
              <CheckCircle size={14} className="stroke-brand-success" />
              <span className="text-xs text-brand-success font-body font-semibold">
                {appliedCoupon?.code || "Coupon"} applied — {appliedCoupon?.discountType === "flat" ? `₹${appliedCoupon.discountValue}` : `${appliedCoupon?.discountValue || ""}%`} off!
              </span>
            </div>
            <button onClick={onRemoveCoupon} className="bg-none border-none cursor-pointer text-brand-muted">
              <X size={13} />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="flex-1 flex items-center gap-2 bg-brand-dark border border-brand-muted rounded-md px-2.5">
              <Tag size={13} className="stroke-brand-muted" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="bg-transparent border-none outline-none text-brand-gold text-xs font-body w-full py-2 tracking-wide"
              />
            </div>
            <button
              onClick={handleApply}
              disabled={applying}
              className={`px-3.5 bg-brand-muted border border-brand-muted rounded-md text-brand-gold text-xs font-bold font-body tracking-wide whitespace-nowrap ${
                applying ? "cursor-default opacity-60" : "cursor-pointer opacity-100"
              }`}
            >
              {applying ? "Checking..." : "Apply"}
            </button>
          </div>
        )}

        {/* Coupon message */}
        {couponMsg && (
          <p className={`text-[11px] mt-1.5 mb-0 font-body ${couponMsg.success ? "text-brand-success" : "text-brand-btn"}`}>
            {couponMsg.message}
          </p>
        )}

        {/* View All Offers */}
        <button
          type="button"
          onClick={() => setOffersOpen(true)}
          className="w-full flex items-center justify-center gap-1 bg-transparent border-none cursor-pointer text-brand-btn text-xs font-bold font-body mt-3 py-1"
        >
          View All Offers <ChevronRight size={13} />
        </button>
      </div>

      {/* Price breakdown */}
      <div className="px-6 py-3 border-t border-brand-muted">
        <PriceDetails
          mrpTotal={mrpTotal}
          mrpDiscount={mrpDiscount}
          couponDiscount={discount}
          total={total}
          onApplyCouponClick={() => setOffersOpen(true)}
        />
      </div>

      {/* Checkout button */}
      <div className="px-6 pb-6 pt-3">
        <button
          onClick={onCheckout}
          disabled={locked}
          title={locked ? "Orders open soon" : undefined}
          className={`w-full py-[13px] rounded-full text-sm font-bold tracking-wide uppercase ${
            locked
              ? "bg-brand-dark text-brand-muted border border-brand-border cursor-not-allowed"
              : "bg-brand-btn text-white border-none cursor-pointer"
          }`}
        >
          {locked ? "Launching Soon" : "Proceed to Checkout"}
        </button>
      </div>

      <OffersModal
        isOpen={offersOpen}
        onClose={() => setOffersOpen(false)}
        mode="apply"
        onApply={handleApplyFromModal}
        appliedCode={appliedCoupon?.code || ""}
        subtotal={subtotal}
      />
    </div>
  );
}