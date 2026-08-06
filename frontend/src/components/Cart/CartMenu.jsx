import React from "react";
import { X, ShoppingBag } from "lucide-react";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import { useNavigate,Link } from "react-router-dom";

export default function CartDrawer({ isOpen, onClose, cart }) {
  const navigate = useNavigate();
  const {
    items,
    couponCode,
    setCouponCode,
    couponApplied,
    appliedCoupon,
    removeItem,
    increaseQty,
    decreaseQty,
    applyCoupon,
    removeCoupon,
    subtotal,
    deliveryCharge,
    discount,
    total,
    totalItems,
  } = cart;

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: "fixed", inset: 0,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(2px)",
            zIndex: 40,
          }}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full z-50 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{
          width: "min(360px, 100vw)",
          background: "#1D1D1D",
          borderLeft: "1px solid #6C6D6E",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "20px 24px", borderBottom: "1px solid #6C6D6E", flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ fontFamily: "serif", color: "#C0202A", fontSize: 20, fontWeight: 700, margin: 0, letterSpacing: "0.05em" }}>
              YOUR CART
            </h2>
            {totalItems > 0 && (
              <span style={{
                background: "#C0202A", color: "#fff",
                fontSize: 11, fontWeight: 700,
                width: 20, height: 20, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "'Alegreya SC', serif",
              }}>
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#6C6D6E", padding: 4 }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Empty state */}
        {items.length === 0 && (
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center" }}>
            <ShoppingBag size={48} stroke="#6C6D6E" style={{ marginBottom: 16 }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: "#6C6D6E", margin: "0 0 8px" }}>
              Your cart is empty
            </p>
            <p style={{ fontSize: 13, color: "#6C6D6E", margin: "0 0 24px" }}>
              Add items from the shop to get started
            </p>
            <Link
              to="/ShopAll"
              onClick={onClose}
              style={{ padding: "9px 24px", background: "#C0202A", color: "#fff", border: "none", borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: "pointer", letterSpacing: "0.05em" }}
            >
              Browse Shop
            </Link>
          </div>
        )}

        {/* Cart Items — scrollable */}
        {items.length > 0 && (
          <>
            <div style={{ flex: 1, overflowY: "auto", padding: "0 24px" }}>
              {items.map((item) => (
                <CartItem
                  key={`${item.id}-${item.selectedSize}`}
                  item={item}
                  onRemove={removeItem}
                  onIncrease={increaseQty}
                  onDecrease={decreaseQty}
                />
              ))}
            </div>

            {/* Summary pinned to bottom */}
            <div style={{ flexShrink: 0 }}>
              <CartSummary
                subtotal={subtotal}
                deliveryCharge={deliveryCharge}
                discount={discount}
                total={total}
                couponCode={couponCode}
                setCouponCode={setCouponCode}
                couponApplied={couponApplied}
                appliedCoupon={appliedCoupon}
                onApplyCoupon={applyCoupon}
                onRemoveCoupon={removeCoupon}
                onCheckout={() => { onClose(); navigate("/checkout"); }}
              />
            </div>
          </>
        )}
      </div>
    </>
  );
}
