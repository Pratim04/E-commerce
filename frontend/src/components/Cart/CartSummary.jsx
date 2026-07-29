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
    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>

      {/* Coupon */}
      <div style={{ padding: "14px 24px", borderTop: "1px solid #2A2820" }}>
        {couponApplied ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#2ECC7115", border: "1px solid #2ECC7140", borderRadius: 6, padding: "8px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <CheckCircle size={14} stroke="#2ECC71" />
              <span style={{ fontSize: 12, color: "#2ECC71", fontFamily: "monospace", fontWeight: 600 }}>
                {appliedCoupon?.code || "Coupon"} applied — {appliedCoupon?.discountType === "flat" ? `₹${appliedCoupon.discountValue}` : `${appliedCoupon?.discountValue || ""}%`} off!
              </span>
            </div>
            <button onClick={onRemoveCoupon} style={{ background: "none", border: "none", cursor: "pointer", color: "#6B6550" }}>
              <X size={13} />
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: "#111008", border: "1px solid #2A2820", borderRadius: 6, padding: "0 10px" }}>
              <Tag size={13} stroke="#6B6550" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                style={{ background: "transparent", border: "none", outline: "none", color: "#F0EBE0", fontSize: 12, fontFamily: "monospace", width: "100%", padding: "8px 0", letterSpacing: "0.08em" }}
              />
            </div>
            <button
              onClick={handleApply}
              disabled={applying}
              style={{ padding: "0 14px", background: "#2A2820", border: "1px solid #3A3528", borderRadius: 6, color: "#C9A84C", fontSize: 12, fontWeight: 700, cursor: applying ? "default" : "pointer", fontFamily: "monospace", letterSpacing: "0.05em", whiteSpace: "nowrap", opacity: applying ? 0.6 : 1 }}
            >
              {applying ? "Checking..." : "Apply"}
            </button>
          </div>
        )}

        {/* Coupon message */}
        {couponMsg && (
          <p style={{ fontSize: 11, margin: "6px 0 0", color: couponMsg.success ? "#2ECC71" : "#C0202A", fontFamily: "monospace" }}>
            {couponMsg.message}
          </p>
        )}
      </div>

      {/* Price breakdown */}
      <div style={{ padding: "12px 24px", borderTop: "1px solid #2A2820", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, color: "#6B6550" }}>Subtotal</span>
          <span style={{ fontSize: 12, color: "#C8C4BC" }}>₹{subtotal.toLocaleString()}</span>
        </div>

        {discount > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: "#2ECC71" }}>Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ""}</span>
            <span style={{ fontSize: 12, color: "#2ECC71" }}>−₹{discount.toLocaleString()}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, color: "#6B6550" }}>Delivery</span>
          <span style={{ fontSize: 12, color: deliveryCharge === 0 ? "#2ECC71" : "#C8C4BC" }}>
            {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
          </span>
        </div>

        {deliveryCharge === 0 && subtotal > 0 && (
          <p style={{ fontSize: 10, color: "#4A4535", margin: 0, fontFamily: "monospace" }}>
            ✓ Free delivery on orders above ₹999
          </p>
        )}

        {deliveryCharge > 0 && (
          <p style={{ fontSize: 10, color: "#4A4535", margin: 0, fontFamily: "monospace" }}>
            Add ₹{(999 - subtotal).toLocaleString()} more for free delivery
          </p>
        )}

        {/* Divider */}
        <div style={{ borderTop: "1px solid #2A2820", paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F0EBE0" }}>Total</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F0EBE0" }}>₹{total.toLocaleString()}</span>
        </div>
      </div>

      {/* Checkout button */}
      <div style={{ padding: "0 24px 24px" }}>
        <button
          onClick={onCheckout}
          disabled={locked}
          title={locked ? "Orders open soon" : undefined}
          style={{
            width: "100%", padding: "13px 0", borderRadius: 999,
            background: locked ? "#2A2820" : "#C0202A",
            color: locked ? "#6B6550" : "#fff",
            border: locked ? "1px solid #3A3528" : "none",
            fontSize: 14, fontWeight: 700, cursor: locked ? "not-allowed" : "pointer",
            letterSpacing: "0.06em", textTransform: "uppercase",
          }}
        >
          {locked ? "Launching Soon" : "Proceed to Checkout"}
        </button>
      </div>
    </div>
  );
}