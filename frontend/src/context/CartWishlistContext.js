// context/CartWishlistContext.js
// Global frontend-only state for cart and wishlist.
// No backend — state lives in memory for the session.
// Wrap your app with <CartWishlistProvider> and consume with useCartWishlist().

import React, { createContext, useContext, useState } from "react";

const CartWishlistContext = createContext(null);

export function CartWishlistProvider({ children }) {
  // ── CART ────────────────────────────────────────────────────────────────
  const [cartItems, setCartItems] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const VALID_COUPON = "RETRO10";
  const DISCOUNT_PERCENT = 10;

  const addToCart = (product, selectedSize) => {
    setCartItems((prev) => {
      const existing = prev.find(
        (i) => i.id === product.id && i.selectedSize === selectedSize
      );
      if (existing) {
        return prev.map((i) =>
          i.id === product.id && i.selectedSize === selectedSize
            ? { ...i, quantity: i.quantity + 1 }
            : i
        );
      }
      return [...prev, { ...product, selectedSize, quantity: 1 }];
    });
  };

  const removeFromCart = (id, selectedSize) => {
    setCartItems((prev) =>
      prev.filter((i) => !(i.id === id && i.selectedSize === selectedSize))
    );
  };

  const increaseQty = (id, selectedSize) => {
    setCartItems((prev) =>
      prev.map((i) =>
        i.id === id && i.selectedSize === selectedSize
          ? { ...i, quantity: i.quantity + 1 }
          : i
      )
    );
  };

  const decreaseQty = (id, selectedSize) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.id === id && i.selectedSize === selectedSize
            ? { ...i, quantity: i.quantity - 1 }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setCouponApplied(false);
    setCouponCode("");
  };

  const applyCoupon = () => {
    if (couponCode.trim().toUpperCase() === VALID_COUPON) {
      setCouponApplied(true);
      return { success: true, message: "10% discount applied!" };
    }
    return { success: false, message: "Invalid coupon code." };
  };

  const removeCoupon = () => {
    setCouponApplied(false);
    setCouponCode("");
  };

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const discount = couponApplied
    ? Math.round(subtotal * (DISCOUNT_PERCENT / 100))
    : 0;
  const total = subtotal - discount + deliveryCharge;
  const totalCartItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  // ── WISHLIST ────────────────────────────────────────────────────────────
  const [wishlistItems, setWishlistItems] = useState([]);

  // Toggle a product in/out of wishlist.
  // Accepts the full product object so the wishlist page can display it.
  const toggleWishlist = (product) => {
    setWishlistItems((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [...prev, product];
    });
  };

  const removeFromWishlist = (id) => {
    setWishlistItems((prev) => prev.filter((p) => p.id !== id));
  };

  const isWishlisted = (id) => wishlistItems.some((p) => p.id === id);

  const totalWishlistItems = wishlistItems.length;

  const totalSavings = wishlistItems.reduce(
    (sum, p) => sum + ((p.originalPrice || p.price) - p.price),
    0
  );

  // ── EXPOSE ──────────────────────────────────────────────────────────────
  return (
    <CartWishlistContext.Provider
      value={{
        // Cart
        cartItems,
        couponCode,
        setCouponCode,
        couponApplied,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        applyCoupon,
        removeCoupon,
        subtotal,
        deliveryCharge,
        discount,
        total,
        totalCartItems,

        // Wishlist
        wishlistItems,
        toggleWishlist,
        removeFromWishlist,
        isWishlisted,
        totalWishlistItems,
        totalSavings,
      }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const ctx = useContext(CartWishlistContext);
  if (!ctx)
    throw new Error("useCartWishlist must be used inside CartWishlistProvider");
  return ctx;
}
