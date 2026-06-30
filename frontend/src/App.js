import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {
  CartWishlistProvider,
  useCartWishlist,
} from "./context/CartWishlistContext";
import { AuthProvider } from "./context/AuthContext.js";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";

import HomePage from "./pages/HomePage.jsx";
import Customized from "./pages/CustomizedClothes.jsx";
import NonCustomized from "./pages/NonCustomize.jsx";
import Wishlist from "./pages/WishlistPage.jsx";
import Account from "./pages/Account.jsx";
import Help from "./pages/Help.jsx";
import MyOrders from "./pages/MyOrdersPage.jsx";
import AllProducts from "./pages/AllProducts.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProductDetailsPage from "./pages/ProductDetailsPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
// import { useAuth } from "./context/AuthContext.js";

import AdminRoute from "./components/AdminRoute";
import AdminHome from "./pages/admin/AdminHome";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductForm from "./pages/admin/AdminProductForm";
import CheckoutPage from "./pages/CheckoutPage";


// Inner component so it can consume context after the Provider is mounted
function AppInner() {
  const {
    totalCartItems,
    totalWishlistItems,
    cartItems,
    couponCode,
    setCouponCode,
    couponApplied,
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
  } = useCartWishlist();

  // Build a cart object shaped like the old useCart() return value
  // so CartMenu / CartItem / CartSummary keep working without changes.
  const cart = {
    items: cartItems,
    couponCode,
    setCouponCode,
    couponApplied,
    removeItem: removeFromCart,
    increaseQty,
    decreaseQty,
    clearCart,
    applyCoupon,
    removeCoupon,
    subtotal,
    deliveryCharge,
    discount,
    total,
    totalItems: totalCartItems,
  };

  return (
    <div className="min-h-screen bg-brand-dark text-brand-cream">
      {/* const { user, isLoggedIn } = useAuth(); */}
      <Navbar
        cartCount={totalCartItems}
        wishlistCount={totalWishlistItems}
        cart={cart}
      />

      {/* {isLoggedIn && user && !user.isVerified && (
        <div className="bg-brand-gold/90 text-brand-dark text-sm text-center py-2 px-4">
          Please verify your email — check your inbox for the verification link.
        </div>
      )} */}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/ShopAll" element={<AllProducts />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/Customized" element={<Customized />} />
        <Route path="/nonCustomized" element={<NonCustomized />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/orders" element={<MyOrders />} />
        <Route path="/account" element={<Account />} />
        <Route path="/help" element={<Help />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/admin" element={<AdminRoute><AdminHome /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
        <Route path="/admin/products/new" element={<AdminRoute><AdminProductForm /></AdminRoute>} />
        <Route path="/admin/products/:id/edit" element={<AdminRoute><AdminProductForm /></AdminRoute>} />
        <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartWishlistProvider>
          <AppInner />
        </CartWishlistProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
