import React, { useState } from "react";
import { Tag, X, CheckCircle } from "lucide-react";
import { useLaunchLock } from "../../context/LaunchLockcontext";

export default function CartSummary({
  subtotal,
  deliveryCharge,
  discount,
  total,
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
  const { locked } = useLaunchLock();

  const handleApply = async () => {
    setApplying(true);
    const result = await onApplyCoupon();
    setApplying(false);
    setCouponMsg(result);
    setTimeout(() => setCouponMsg(null), 3000);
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
      </div>

      {/* Price breakdown */}
      <div className="px-6 py-3 border-t border-brand-muted flex flex-col gap-2">
        <div className="flex justify-between">
          <span className="text-xs text-brand-muted">Subtotal</span>
          <span className="text-xs text-brand-muted">₹{subtotal.toLocaleString()}</span>
        </div>

        {discount > 0 && (
          <div className="flex justify-between">
            <span className="text-xs text-brand-success">Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ""}</span>
            <span className="text-xs text-brand-success">−₹{discount.toLocaleString()}</span>
          </div>
        )}

        <div className="flex justify-between">
          <span className="text-xs text-brand-muted">Delivery</span>
          <span className={`text-xs ${deliveryCharge === 0 ? "text-brand-success" : "text-brand-muted"}`}>
            {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
          </span>
        </div>

        {deliveryCharge === 0 && subtotal > 0 && (
          <p className="text-[10px] text-brand-muted m-0 font-body">
            ✓ Free delivery on orders above ₹999
          </p>
        )}

        {deliveryCharge > 0 && (
          <p className="text-[10px] text-brand-muted m-0 font-body">
            Add ₹{(999 - subtotal).toLocaleString()} more for free delivery
          </p>
        )}

        {/* Divider */}
        <div className="border-t border-brand-muted pt-2 flex justify-between">
          <span className="text-sm font-bold text-brand-gold">Total</span>
          <span className="text-sm font-bold text-brand-gold">₹{total.toLocaleString()}</span>
        </div>
      </div>

      {/* Checkout button */}
      <div className="px-6 pb-6">
        <button
          onClick={onCheckout}
          disabled={locked}
          title={locked ? "Orders open soon" : undefined}
          className={`w-full py-[13px] rounded-full text-sm font-bold tracking-wide uppercase ${
            locked
              ? "bg-brand-muted text-brand-muted border border-brand-muted cursor-not-allowed"
              : "bg-brand-btn text-white border-none cursor-pointer"
          }`}
        >
          {locked ? "Launching Soon" : "Proceed to Checkout"}
        </button>
      </div>
    </div>
  );
}