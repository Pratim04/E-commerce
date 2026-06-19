import { useState } from "react";

export function useCart() {
  const [items, setItems] = useState([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const VALID_COUPON = "RETRO10";
  const DISCOUNT_PERCENT = 10;

  // Add item to cart — if already exists with same size, increase qty
  const addToCart = (product, selectedSize) => {
    setItems((prev) => {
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

  const removeItem = (id, selectedSize) => {
    setItems((prev) =>
      prev.filter((i) => !(i.id === id && i.selectedSize === selectedSize))
    );
  };

  const increaseQty = (id, selectedSize) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id && i.selectedSize === selectedSize
          ? { ...i, quantity: i.quantity + 1 }
          : i
      )
    );
  };

  const decreaseQty = (id, selectedSize) => {
    setItems((prev) =>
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
    setItems([]);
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

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const discount = couponApplied ? Math.round(subtotal * (DISCOUNT_PERCENT / 100)) : 0;
  const total = subtotal - discount + deliveryCharge;
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return {
    items,
    couponCode,
    setCouponCode,
    couponApplied,
    addToCart,
    removeItem,
    increaseQty,
    decreaseQty,
    clearCart,
    applyCoupon,
    removeCoupon,
    subtotal,
    deliveryCharge,
    discount,
    total,
    totalItems,
  };
}
