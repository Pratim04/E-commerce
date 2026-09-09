import { GoogleOAuthProvider } from "@react-oauth/google";
import React, { useEffect, useLayoutEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
  matchPath,
} from "react-router-dom";
import {
  CartWishlistProvider,
  useCartWishlist,
} from "./context/CartWishlistContext";
import { AuthProvider } from "./context/AuthContext.js";
import { LaunchLockProvider } from "./context/LaunchLockcontext";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import WelcomePopup from "./components/WelcomePopup/WelcomePopup";
import MarqueeTicker from "./components/Marquee/MarqueeTicker.jsx";
// import LaunchBanner from "./components/LaunchBanner/LaunchBanner";

import HomePage from "./pages/HomePage.jsx";
import Customized from "./pages/CustomizedClothes.jsx";
import NonCustomized from "./pages/NonCustomize.jsx";
import Wishlist from "./pages/WishlistPage.jsx";
import Account from "./pages/Account.jsx";
// import Help from "./pages/Help.jsx";
import MyOrders from "./pages/MyOrdersPage.jsx";
import AllProducts from "./pages/AllProducts.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProductDetailsPage from "./pages/ProductDetailsPage.jsx";
import ResetPasswordPage from "./pages/ResetPasswordPage.jsx";
import VerifyEmailPage from "./pages/VerifyEmailPage.jsx";
import PoliciesPage from "./pages/PoliciesPage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
// import { useAuth } from "./context/AuthContext.js";

import AdminRoute from "./components/AdminRoute";
import AdminHome from "./pages/admin/AdminHome";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductForm from "./pages/admin/AdminProductForm";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminReturns from "./pages/admin/AdminReturns";
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminSubscribers from "./pages/admin/AdminSubscribers.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import CheckoutPage from "./pages/CheckoutPage";

// Single source of truth for valid route paths — used both to render <Route>
// elements below AND to check which URLs are real for the catch-all handler.
// Keep this in sync with the <Routes> block.
const VALID_ROUTE_PATHS = [
  "/",
  "/ShopAll",
  "/login",
  "/Customized",
  "/nonCustomized",
  "/wishlist",
  "/orders",
  "/account",
  "/help",
  "/product/:id",
  "/reset-password/:token",
  "/admin",
  "/admin/products",
  "/admin/products/new",
  "/admin/products/:id/edit",
  "/admin/orders",
  "/admin/returns",
  "/admin/coupons",
  "/admin/subscribers",
  "/verify-email/:token",
  "/checkout",
  "/policies",
  "/about",
];

// Catch-all handler: walks the broken URL up one segment at a time
// (/a/b/wrong-route -> /a/b -> /a) and lands on the first one that matches
// a real route. Falls back to home if nothing along the way is valid.
function NotFoundRedirect() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const segments = location.pathname.split("/").filter(Boolean); // ["a","b","wrong-route"]
    let target = "/";

    for (let i = segments.length - 1; i >= 1; i--) {
      const candidate = "/" + segments.slice(0, i).join("/");
      const isValid = VALID_ROUTE_PATHS.some((path) =>
        matchPath({ path, end: true }, candidate),
      );
      if (isValid) {
        target = candidate;
        break;
      }
    }

    navigate(target, { replace: true });
  }, [location.pathname, navigate]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

function AppInner() {
  
  const location = useLocation();

  const hideNavbar = location.pathname === "/login";
  const hideMarquee = location.pathname === "/login";

  const {
    totalCartItems,
    totalWishlistItems,
    cartItems,
    couponCode,
    setCouponCode,
    couponApplied,
    appliedCoupon,
    removeFromCart,
    increaseQty,
    decreaseQty,
    clearCart,
    applyCoupon,
    removeCoupon,
    subtotal,
    discount,
    total,
    mrpTotal,
    mrpDiscount,
  } = useCartWishlist();

  // Build a cart object shaped like the old useCart() return value
  // so CartMenu / CartItem / CartSummary keep working without changes.
  const cart = {
    items: cartItems,
    couponCode,
    setCouponCode,
    couponApplied,
    appliedCoupon,
    removeItem: removeFromCart,
    increaseQty,
    decreaseQty,
    clearCart,
    applyCoupon,
    mrpTotal,
    mrpDiscount,
    removeCoupon,
    subtotal,
    discount,
    total,
    totalItems: totalCartItems,
  };

  return (
    <>
      <ScrollToTop />
      <div className="min-h-screen bg-brand-dark text-brand-cream">
        {/* <LaunchBanner /> */}
        {/* const { user, isLoggedIn } = useAuth(); */}

        {/* Promotional ticker */}
        <div className="fixed top-0 left-0 right-0 z-50">
          {!hideNavbar && !hideMarquee && <MarqueeTicker /> }
          { !hideMarquee && !hideNavbar &&
            <Navbar
            cartCount={totalCartItems}
            wishlistCount={totalWishlistItems}
            cart={cart}
          />}
        </div>
        <WelcomePopup />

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
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          {/* <Route path="/help" element={<Help />} /> */}
          <Route path="/product/:id" element={<ProductDetailsPage />} />
          <Route
            path="/reset-password/:token"
            element={<ResetPasswordPage />}
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminHome />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products/new"
            element={
              <AdminRoute>
                <AdminProductForm />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/products/:id/edit"
            element={
              <AdminRoute>
                <AdminProductForm />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <AdminOrders />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/returns"
            element={
              <AdminRoute>
                <AdminReturns />
              </AdminRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <AdminRoute>
                <AdminCoupons />
              </AdminRoute>
            }
          />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route
            path="/admin/subscribers"
            element={
              <AdminRoute>
                <AdminSubscribers />
              </AdminRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Catch-all — any URL that doesn't match a real route walks up its
            segments to find the nearest valid route. Must stay last:
            React Router matches top-to-bottom. */}
          <Route path="*" element={<NotFoundRedirect />} />
        </Routes>
        <Footer />
      </div>
    </>
  );
}

export default function App() {
  return (
    <GoogleOAuthProvider clientId={process.env.REACT_APP_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <CartWishlistProvider>
            <LaunchLockProvider>
              <AppInner />
            </LaunchLockProvider>
          </CartWishlistProvider>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}
