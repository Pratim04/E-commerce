import React, { useEffect } from "react";
import { X, ShoppingBag } from "lucide-react";
import CartItem from "./CartItem";
import CartSummary from "./CartSummary";
import { useNavigate, Link } from "react-router-dom";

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
    discount,
    total,
    totalItems,
    mrpTotal,
    mrpDiscount,
  } = cart;

  // Lock background page scroll while the drawer is open. `overflow: hidden`
  // alone doesn't reliably stop touch-scroll on mobile (especially iOS
  // Safari) — the page can still drag underneath the drawer. Pinning the
  // body with position: fixed actually locks it in place, and we restore
  // the scroll position on close so the page doesn't jump to the top.
  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.position = "";
        document.body.style.top = "";
        document.body.style.left = "";
        document.body.style.right = "";
        document.body.style.width = "";
        document.body.style.overflow = "";
        window.scrollTo(0, scrollY);
      };
    }
  }, [isOpen]);

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          onTouchMove={(e) => e.preventDefault()}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-40 touch-none"
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-[100dvh] z-50 transition-transform duration-300 flex flex-col w-[min(360px,100vw)] bg-brand-dark border-l border-brand-muted ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-brand-muted flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-brand-heading text-xl font-bold tracking-wider m-0">
              CART
            </h2>
            {totalItems > 0 && (
              <span className="bg-brand-btn text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center font-body">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="bg-transparent border-none cursor-pointer text-brand-muted p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Empty state */}
        {items.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingBag size={48} className="stroke-brand-muted mb-4" />
            <p className="text-base font-semibold text-brand-muted m-0 mb-2 font-body">
              Your cart is empty
            </p>
            <p className="text-[13px] text-brand-muted m-0 mb-6 font-body">
              Add items from the shop to get started
            </p>
            <Link
              to="/ShopAll"
              onClick={onClose}
              className="px-6 py-[9px] bg-brand-btn text-white border-none rounded-full text-[13px] font-semibold cursor-pointer tracking-wide font-body"
            >
              Browse Shop
            </Link>
          </div>
        )}

        {/* Cart Items — scrollable */}
        {items.length > 0 && (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6">
              {/* Surprise gift teaser */}
              {/* <div className="mt-4 mb-3 px-3 py-2 rounded-md bg-brand-btn/10 border border-brand-btn/30 text-center">
                <p className="m-0 text-[12px] font-semibold text-brand-cream font-body tracking-wide">
                  Plot Twist: There&rsquo;s a surprise gift 🎁!
                </p>
              </div> */}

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
            <div className="flex-shrink-0">
              <CartSummary
                subtotal={subtotal}
                discount={discount}
                total={total}
                mrpTotal={mrpTotal}
                mrpDiscount={mrpDiscount}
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
