import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const CartWishlistContext = createContext(null);

export function CartWishlistProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [cartLoading, setCartLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discount, discountType, discountValue }

  const normalizeServerItems = (items = []) => items.map((i) => ({ ...i, id: i.productId }));

  useEffect(() => {
    const initCart = async () => {
      const token = localStorage.getItem("token");

      // Not logged in — skip the API call entirely, load guest cart from localStorage.
      if (!token) {
        const localCart = JSON.parse(localStorage.getItem("guestCart") || "[]");
        setCartItems(localCart);
        setIsLoggedIn(false);
        setCartLoading(false);
        return;
      }

      try {
        const res = await api.get("/cart");
        setCartItems(normalizeServerItems(res.data.cart.items));
        setIsLoggedIn(true);
      } catch (err) {
        // Token exists but is invalid/expired — clear it and fall back to guest cart.
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        const localCart = JSON.parse(localStorage.getItem("guestCart") || "[]");
        setCartItems(localCart);
        setIsLoggedIn(false);
      } finally {
        setCartLoading(false);
      }
    };
    initCart();
  }, []);

  useEffect(() => {
    if (!isLoggedIn && !cartLoading) {
      localStorage.setItem("guestCart", JSON.stringify(cartItems));
    }
  }, [cartItems, isLoggedIn, cartLoading]);

  const addToCart = async (product, selectedSize) => {
    const productId = product.id || product._id;
    const image = product.image || product.images?.[0] || "";

    if (isLoggedIn) {
      try {
        const res = await api.post("/cart/add", {
          productId, name: product.name, image, price: product.price,
          category: product.category, colors: product.colors, selectedSize, quantity: 1,
        });
        setCartItems(normalizeServerItems(res.data.cart.items));
        return { success: true };
      } catch (err) {
        console.error("Failed to add to cart:", err);
        return { success: false, message: err.response?.data?.message || "Couldn't add this item to your cart." };
      }
    } else {
      // Guest cart lives in localStorage only — validate against the stock
      // figure on the product object itself (it came from a live product
      // fetch), and store a `stock` snapshot on the item so increaseQty can
      // keep enforcing it later without needing the backend.
      const stock = product.stock;
      const inStock = product.inStock !== false; // default true if field absent

      let result = { success: true };
      setCartItems((prev) => {
        const existing = prev.find((i) => i.id === productId && i.selectedSize === selectedSize);
        const currentQty = existing ? existing.quantity : 0;

        if (!inStock || (typeof stock === "number" && stock <= 0)) {
          result = { success: false, message: `"${product.name}" is out of stock.` };
          return prev;
        }
        if (typeof stock === "number" && currentQty + 1 > stock) {
          result = {
            success: false,
            message: currentQty > 0
              ? `You already have the maximum available quantity of "${product.name}" in your cart.`
              : `"${product.name}" is out of stock.`,
          };
          return prev;
        }

        if (existing) {
          return prev.map((i) =>
            i.id === productId && i.selectedSize === selectedSize ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prev, { id: productId, productId, name: product.name, image, price: product.price, category: product.category, colors: product.colors, selectedSize, quantity: 1, stock }];
      });
      return result;
    }
  };

  const removeFromCart = async (id, selectedSize) => {
    if (isLoggedIn) {
      try {
        const res = await api.delete("/cart/remove", { data: { productId: id, selectedSize } });
        setCartItems(normalizeServerItems(res.data.cart.items));
      } catch (err) {
        console.error("Failed to remove item:", err);
      }
    } else {
      setCartItems((prev) => prev.filter((i) => !(i.id === id && i.selectedSize === selectedSize)));
    }
  };

  const increaseQty = async (id, selectedSize) => {
    if (isLoggedIn) {
      try {
        const res = await api.put("/cart/increase", { productId: id, selectedSize });
        setCartItems(normalizeServerItems(res.data.cart.items));
        return { success: true };
      } catch (err) {
        console.error("Failed to update quantity:", err);
        return { success: false, message: err.response?.data?.message || "Couldn't update quantity." };
      }
    } else {
      let result = { success: true };
      setCartItems((prev) =>
        prev.map((i) => {
          if (i.id !== id || i.selectedSize !== selectedSize) return i;
          if (typeof i.stock === "number" && i.quantity + 1 > i.stock) {
            result = { success: false, message: `Only ${i.stock} of "${i.name}" available.` };
            return i;
          }
          return { ...i, quantity: i.quantity + 1 };
        })
      );
      return result;
    }
  };

  const decreaseQty = async (id, selectedSize) => {
    if (isLoggedIn) {
      try {
        const res = await api.put("/cart/decrease", { productId: id, selectedSize });
        setCartItems(normalizeServerItems(res.data.cart.items));
      } catch (err) {
        console.error("Failed to update quantity:", err);
      }
    } else {
      setCartItems((prev) =>
        prev
          .map((i) => (i.id === id && i.selectedSize === selectedSize ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0)
      );
    }
  };

  const clearCart = async () => {
    if (isLoggedIn) {
      try {
        await api.delete("/cart/clear");
      } catch (err) {
        console.error("Failed to clear cart:", err);
      }
    } else {
      localStorage.removeItem("guestCart");
    }
    setCartItems([]);
    setCouponApplied(false);
    setCouponCode("");
    setAppliedCoupon(null);
  };

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return { success: false, message: "Enter a coupon code." };
    try {
      const res = await api.post("/coupons/validate", { code, subtotal });
      setCouponApplied(true);
      setAppliedCoupon({
        code: res.data.code,
        discount: res.data.discount,
        discountType: res.data.discountType,
        discountValue: res.data.discountValue,
      });
      return { success: true, message: res.data.message };
    } catch (err) {
      setCouponApplied(false);
      setAppliedCoupon(null);
      return { success: false, message: err.response?.data?.message || "Invalid coupon code." };
    }
  };

  const removeCoupon = () => {
    setCouponApplied(false);
    setCouponCode("");
    setAppliedCoupon(null);
  };

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryCharge = subtotal === 0 ? 0 : subtotal >= 999 ? 0 : 99;
  const discount = couponApplied && appliedCoupon ? appliedCoupon.discount : 0;
  const total = subtotal - discount + deliveryCharge;
  const totalCartItems = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  // ── WISHLIST ─────────────────────────────────────────────────────────
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(true);

  const normalizeServerWishlist = (items = []) => items.map((i) => ({ ...i, id: i.productId }));

  useEffect(() => {
    const initWishlist = async () => {
      const token = localStorage.getItem("token");

      // Not logged in — skip the API call entirely, load guest wishlist from localStorage.
      if (!token) {
        const localWishlist = JSON.parse(localStorage.getItem("guestWishlist") || "[]");
        setWishlistItems(localWishlist);
        setWishlistLoading(false);
        return;
      }

      try {
        const res = await api.get("/wishlist");
        setWishlistItems(normalizeServerWishlist(res.data.wishlist.items));
      } catch (err) {
        const localWishlist = JSON.parse(localStorage.getItem("guestWishlist") || "[]");
        setWishlistItems(localWishlist);
      } finally {
        setWishlistLoading(false);
      }
    };
    initWishlist();
  }, []);

  useEffect(() => {
    if (!isLoggedIn && !wishlistLoading) {
      localStorage.setItem("guestWishlist", JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, isLoggedIn, wishlistLoading]);

  const toggleWishlist = async (product) => {
    const productId = product.id || product._id;
    const alreadyIn = wishlistItems.some((p) => p.id === productId);

    if (isLoggedIn) {
      try {
        if (alreadyIn) {
          const res = await api.delete("/wishlist/remove", { data: { productId } });
          setWishlistItems(normalizeServerWishlist(res.data.wishlist.items));
        } else {
          const res = await api.post("/wishlist/add", {
            productId, name: product.name, images: product.images, price: product.price,
            originalPrice: product.originalPrice, category: product.category, badge: product.badge,
            rating: product.rating, reviews: product.reviews, sizes: product.sizes, colors: product.colors,
          });
          setWishlistItems(normalizeServerWishlist(res.data.wishlist.items));
        }
      } catch (err) {
        console.error("Failed to update wishlist:", err);
      }
    } else {
      setWishlistItems((prev) => {
        const exists = prev.find((p) => p.id === productId);
        if (exists) return prev.filter((p) => p.id !== productId);
        return [...prev, { ...product, id: productId }];
      });
    }
  };

  const removeFromWishlist = async (id) => {
    if (isLoggedIn) {
      try {
        const res = await api.delete("/wishlist/remove", { data: { productId: id } });
        setWishlistItems(normalizeServerWishlist(res.data.wishlist.items));
      } catch (err) {
        console.error("Failed to remove from wishlist:", err);
      }
    } else {
      setWishlistItems((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const isWishlisted = (id) => wishlistItems.some((p) => p.id === id);
  const totalWishlistItems = wishlistItems.length;
  const totalSavings = wishlistItems.reduce((sum, p) => sum + ((p.originalPrice || p.price) - p.price), 0);

  // ── LOGIN / LOGOUT SYNC ───────────────────────────────────────────────
  const mergeGuestCartOnLogin = async () => {
    try {
      const guestItems = JSON.parse(localStorage.getItem("guestCart") || "[]");
      const res = await api.post("/cart/merge", { items: guestItems });
      setCartItems(normalizeServerItems(res.data.cart.items));
      setIsLoggedIn(true);
      localStorage.removeItem("guestCart");
    } catch (err) {
      console.error("Failed to merge guest cart:", err);
    }
  };

  const mergeGuestWishlistOnLogin = async () => {
    try {
      const guestItems = JSON.parse(localStorage.getItem("guestWishlist") || "[]");
      const res = await api.post("/wishlist/merge", { items: guestItems });
      setWishlistItems(normalizeServerWishlist(res.data.wishlist.items));
      localStorage.removeItem("guestWishlist");
    } catch (err) {
      console.error("Failed to merge guest wishlist:", err);
    }
  };

  const resetCartOnLogout = () => {
    setCartItems([]);
    setIsLoggedIn(false);
    localStorage.removeItem("guestCart");
  };

  const resetWishlistOnLogout = () => {
    setWishlistItems([]);
    localStorage.removeItem("guestWishlist");
  };

  return (
    <CartWishlistContext.Provider
      value={{
        cartItems, isLoggedIn, cartLoading, couponCode, setCouponCode, couponApplied, appliedCoupon,
        addToCart, removeFromCart, increaseQty, decreaseQty, clearCart,
        applyCoupon, removeCoupon, mergeGuestCartOnLogin, resetCartOnLogout,
        subtotal, deliveryCharge, discount, total, totalCartItems,
        wishlistItems, wishlistLoading, toggleWishlist, removeFromWishlist,
        isWishlisted, totalWishlistItems, totalSavings,
        mergeGuestWishlistOnLogin, resetWishlistOnLogout,
      }}
    >
      {children}
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const ctx = useContext(CartWishlistContext);
  if (!ctx) throw new Error("useCartWishlist must be used inside CartWishlistProvider");
  return ctx;
}