import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useCart } from "./hooks/useCart.js";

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

export default function App() {
  const cartCount = 0;
  const cart = useCart();
  const wishlistCount = 0;

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-brand-dark text-brand-cream">
        <Navbar
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          cart={cart}
        />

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
        </Routes>

        <Footer />
      </div>
    </BrowserRouter>
  );
}
