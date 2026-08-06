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
      <div style={{ padding: "14px 24px", borderTop: "1px solid #6C6D6E" }}>
        {couponApplied ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#2ECC7115", border: "1px solid #2ECC7140", borderRadius: 6, padding: "8px 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <CheckCircle size={14} stroke="#2ECC71" />
              <span style={{ fontSize: 12, color: "#2ECC71", fontFamily: "'Alegreya SC', serif", fontWeight: 600 }}>
                {appliedCoupon?.code || "Coupon"} applied — {appliedCoupon?.discountType === "flat" ? `₹${appliedCoupon.discountValue}` : `${appliedCoupon?.discountValue || ""}%`} off!
              </span>
            </div>
            <button onClick={onRemoveCoupon} style={{ background: "none", border: "none", cursor: "pointer", color: "#6C6D6E" }}>
              <X size={13} />
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 6, padding: "0 10px" }}>
              <Tag size={13} stroke="#6C6D6E" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                style={{ background: "transparent", border: "none", outline: "none", color: "#FCFFFC", fontSize: 12, fontFamily: "'Alegreya SC', serif", width: "100%", padding: "8px 0", letterSpacing: "0.08em" }}
              />
            </div>
            <button
              onClick={handleApply}
              disabled={applying}
              style={{ padding: "0 14px", background: "#6C6D6E", border: "1px solid #6C6D6E", borderRadius: 6, color: "#FCFFFC", fontSize: 12, fontWeight: 700, cursor: applying ? "default" : "pointer", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em", whiteSpace: "nowrap", opacity: applying ? 0.6 : 1 }}
            >
              {applying ? "Checking..." : "Apply"}
            </button>
          </div>
        )}

        {/* Coupon message */}
        {couponMsg && (
          <p style={{ fontSize: 11, margin: "6px 0 0", color: couponMsg.success ? "#2ECC71" : "#C0202A", fontFamily: "'Alegreya SC', serif" }}>
            {couponMsg.message}
          </p>
        )}
      </div>

      {/* Price breakdown */}
      <div style={{ padding: "12px 24px", borderTop: "1px solid #6C6D6E", display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, color: "#6C6D6E" }}>Subtotal</span>
          <span style={{ fontSize: 12, color: "#6C6D6E" }}>₹{subtotal.toLocaleString()}</span>
        </div>

        {discount > 0 && (
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: "#2ECC71" }}>Discount{appliedCoupon?.code ? ` (${appliedCoupon.code})` : ""}</span>
            <span style={{ fontSize: 12, color: "#2ECC71" }}>−₹{discount.toLocaleString()}</span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 12, color: "#6C6D6E" }}>Delivery</span>
          <span style={{ fontSize: 12, color: deliveryCharge === 0 ? "#2ECC71" : "#6C6D6E" }}>
            {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
          </span>
        </div>

        {deliveryCharge === 0 && subtotal > 0 && (
          <p style={{ fontSize: 10, color: "#6C6D6E", margin: 0, fontFamily: "'Alegreya SC', serif" }}>
            ✓ Free delivery on orders above ₹999
          </p>
        )}

        {deliveryCharge > 0 && (
          <p style={{ fontSize: 10, color: "#6C6D6E", margin: 0, fontFamily: "'Alegreya SC', serif" }}>
            Add ₹{(999 - subtotal).toLocaleString()} more for free delivery
          </p>
        )}

        {/* Divider */}
        <div style={{ borderTop: "1px solid #6C6D6E", paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#FCFFFC" }}>Total</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#FCFFFC" }}>₹{total.toLocaleString()}</span>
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
            background: locked ? "#6C6D6E" : "#C0202A",
            color: locked ? "#6C6D6E" : "#fff",
            border: locked ? "1px solid #6C6D6E" : "none",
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