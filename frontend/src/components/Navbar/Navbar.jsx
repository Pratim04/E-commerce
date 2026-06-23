import React, { useState, useEffect } from "react";
import { Menu, Search, Heart, ShoppingBag, X } from "lucide-react";
import BurgerMenu from "./BurgerMenu";
import { useMenu } from "../../hooks/useMenu";
import BrandLogo from "../../assets/retroriwaaz_logo-1.svg";
import { Link, useNavigate } from "react-router-dom";
import Cart from "../Cart/CartMenu";
import LoginButton from "../Auth/LoginButton";
import { useAuth } from "../../context/AuthContext";

// Navbar.jsx — responsive fix
export default function Navbar({ cartCount = 0, wishlistCount = 0, cart }) {
  const { isLoggedIn, logout, user } = useAuth();
  const { isOpen, setIsOpen } = useMenu();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [CartOpen, SetCartOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <BurgerMenu isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <Cart isOpen={CartOpen} onClose={() => SetCartOpen(false)} cart={cart} />

      <header
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ${
          scrolled || searchOpen
            ? "bg-brand-dark/95 backdrop-blur-md shadow-lg shadow-black/40 border-b border-brand-border"
            : "bg-transparent"
        }`}
      >
        {/* Main Nav Row — 3-column flex, no absolute positioning */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-20 md:h-24">

            {/* Left: Burger — flex: 1 pushes center logo to true middle */}
            <div className="flex-1 flex items-center">
              <button
                onClick={() => setIsOpen(true)}
                className="p-3 rounded hover:bg-brand-muted transition-colors text-brand-cream focus:outline-none focus:ring-2 focus:ring-brand-red"
                aria-label="Open menu"
              >
                <Menu size={26} />
              </button>
            </div>

            {/* Center: Logo — shrinks on small screens, never overflows */}
            <div className="flex-shrink-0 flex items-center justify-center px-2">
              <a href="#">
                <img
                  src={BrandLogo}
                  alt="RetroRiwaaz"
                  className="h-10 sm:h-12 md:h-14 w-auto object-contain max-w-[140px] sm:max-w-none"
                />
              </a>
            </div>

            {/* Right: Icons — flex: 1 + justify-end mirrors the left col */}
            <div className="flex-1 flex items-center justify-end gap-0 sm:gap-1">

              {/* Search */}
              <button
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  setSearchQuery("");
                }}
                className="p-2 sm:p-3 rounded hover:bg-brand-muted transition-colors text-brand-cream"
                aria-label="Search"
              >
                {searchOpen ? <X size={22} /> : <Search size={22} />}
              </button>

              {/* Login — only shows for logged-out users. Navigates to /login page */}
              {!isLoggedIn && (
                <LoginButton onClick={() => navigate("/login")} />
              )}

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className="relative p-2 sm:p-3 rounded hover:bg-brand-muted transition-colors text-brand-cream"
                aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart size={22} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-red text-white text-[10px] flex items-center justify-center font-mono font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={() => SetCartOpen(true)}
                className="relative p-2 sm:p-3 rounded hover:bg-brand-muted transition-colors text-brand-cream"
                aria-label={`Cart (${cartCount} items)`}
              >
                <ShoppingBag size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-red text-white text-[10px] flex items-center justify-center font-mono font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar Dropdown — unchanged */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            searchOpen ? "max-h-16 opacity-100" : "max-h-0 opacity-0"
          } bg-brand-dark/95 backdrop-blur-md border-t border-brand-border`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 pt-2">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-border"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for clothing, styles, collections..."
                autoFocus={searchOpen}
                className="w-full bg-brand-muted text-brand-cream placeholder:text-brand-border pl-9 pr-4 py-2.5 rounded text-sm outline-none border border-brand-border focus:border-brand-red transition-colors font-body"
              />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}