import React, { useState, useEffect, useRef } from "react";
import { Menu, Search, Heart, ShoppingBag, X } from "lucide-react";
import { useMenu } from "../../hooks/useMenu";
import { useSearch } from "../../hooks/useSearch";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { getOptimizedImage } from "../../utils/cloudinaryImage";
import BrandLogo from "../../assets/LOGO/retroriwaazMain.svg";
import BurgerMenu from "./BurgerMenu";
import Cart from "../Cart/CartMenu";
import api from "../../services/api";
import SubName from "../Common/SubName";
// import LoginButton from "../Auth/LoginButton";

const MAX_SUGGESTIONS = 5;

// Navbar.jsx — responsive fix
export default function Navbar({ cartCount = 0, wishlistCount = 0, cart }) {
  const { isLoggedIn, logout, user } = useAuth();
  const { isOpen, setIsOpen } = useMenu();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [CartOpen, SetCartOpen] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const [productsLoaded, setProductsLoaded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchBoxRef = useRef(null);
  const searchToggleRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const active = isHomePage
  ? (scrolled || searchOpen || hovered)
  : true;
  
  const iconColor = active
  ? "text-brand-cream"
  : "text-black";
  const [searchQuery, setSearchQuery] = useState("");
  
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lazily fetch the product catalog once, the first time search opens —
  // avoids a network call on every page load for people who never search.
  useEffect(() => {
    if (!searchOpen || productsLoaded) return;
    api
      .get("/admin/public/products")
      .then((res) => setAllProducts(res.data.products || []))
      .catch(() => setAllProducts([]))
      .finally(() => setProductsLoaded(true));
  }, [searchOpen, productsLoaded]);

  // Close the suggestions dropdown on outside click
  useEffect(() => {
    const onClickOutside = (e) => {
      const clickedToggle = searchToggleRef.current && searchToggleRef.current.contains(e.target);
      const clickedBox = searchBoxRef.current && searchBoxRef.current.contains(e.target);
      if (!clickedToggle && !clickedBox) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const suggestions = useSearch(allProducts, searchQuery, ["name", "subName", "category", "description"]).slice(0, MAX_SUGGESTIONS);
  const showSuggestions = searchOpen && searchQuery.trim().length > 0;

  const goToProduct = (product) => {
    navigate(`/product/${product._id}`);
    setSearchOpen(false);
    setSearchQuery("");
    setActiveIndex(-1);
  };

  const submitSearch = () => {
    const q = searchQuery.trim();
    if (!q) return;
    navigate(`/ShopAll?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery("");
    setActiveIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) {
      if (e.key === "Enter") submitSearch();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        goToProduct(suggestions[activeIndex]);
      } else {
        submitSearch();
      }
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <>
      <BurgerMenu isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <Cart isOpen={CartOpen} onClose={() => SetCartOpen(false)} cart={cart} />

      <header
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`fixed top-9 left-0 right-0 z-30 transition-all duration-300 ${active ? "bg-brand-dark" : "bg-transparent"
          }`}
      >
        {/* Main Nav Row — 3-column flex, no absolute positioning */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-16 md:h-20">

            {/* Left: Burger — flex: 1 pushes center logo to true middle */}
            <div className="flex-1 flex items-center">
              <button
                onClick={() => setIsOpen(true)}
                className={`p-3 rounded ${iconColor} focus:outline-none focus:ring-2 focus:ring-brand-btn`}              >
                <Menu size={26} strokeWidth={1} />
              </button>
            </div>

            {/* Center: Logo — shrinks on small screens, never overflows */}
            <div className="flex-shrink-0 flex items-center justify-center px-2">
              <a href="#">
                <img
                  src={BrandLogo}
                  alt="RetroRiwaaz"
                  className="h-7 md:h-14 w-auto object-contain"
                />
              </a>
            </div>

            {/* Right: Icons — flex: 1 + justify-end mirrors the left col */}
            <div className="flex-1 flex items-center justify-end gap-0 sm:gap-1">

              {/* Search */}
              <button
                ref={searchToggleRef}
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  setSearchQuery("");
                  setActiveIndex(-1);
                }}
                className={`p-2 sm:p-3 rounded  ${iconColor}`} aria-label="Search">
                {searchOpen ? <X size={22} strokeWidth={1} /> : <Search size={22} strokeWidth={1} />}
              </button>

              {/* Login — only shows for logged-out users. Navigates to /login page */}
              {/* {!isLoggedIn && (
                <LoginButton onClick={() => navigate("/login")} />
              )} */}

              {/* Wishlist */}
              <Link
                to="/wishlist"
                className={`relative p-2 sm:p-3 rounded  ${iconColor}`} aria-label={`Wishlist (${wishlistCount} items)`}
              >
                <Heart size={22} strokeWidth={1} />
                {wishlistCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-btn text-brand-gold text-[10px] flex items-center justify-center font-body font-bold">
                    {wishlistCount}
                  </span>
                )}
              </Link>

              {/* Cart */}
              <button
                onClick={() => SetCartOpen(true)}
                className={`relative p-2 sm:p-3 rounded  ${iconColor}`}
              >
                <ShoppingBag size={22} strokeWidth={1} />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-brand-btn text-brand-gold text-[10px] flex items-center justify-center font-body font-bold">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar Dropdown — with live product suggestions */}
        <div
          ref={searchBoxRef}
          className={`transition-all duration-300 ease-in-out overflow-hidden ${searchOpen ? "max-h-[28rem] opacity-100" : "max-h-0 opacity-0"
            } bg-brand-dark backdrop-blur-md border-t border-brand-border`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 pt-2">
            <div className="relative">
              <button
                type="button"
                onClick={submitSearch}
                aria-label="Submit search"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-border hover:text-brand-cream transition-colors"
              >
                <Search size={16} />
              </button>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(-1);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Search for clothing, styles, collections..."
                autoFocus={searchOpen}
                className="w-full bg-brand-muted text-brand-cream placeholder:text-brand-border pl-9 pr-4 py-2.5 rounded text-sm outline-none border border-brand-border focus:border-brand-btn transition-colors font-body"
              />
            </div>

            {/* Live suggestions */}
            {showSuggestions && (
              <div className="mt-2 rounded border border-brand-border bg-brand-dark overflow-hidden">
                {!productsLoaded ? (
                  <p className="px-4 py-3 text-xs text-brand-border font-body">Searching...</p>
                ) : suggestions.length === 0 ? (
                  <p className="px-4 py-3 text-xs text-brand-border font-body">
                    No products match "{searchQuery.trim()}".
                  </p>
                ) : (
                  <>
                    {suggestions.map((product, i) => (
                      <button
                        key={product._id}
                        type="button"
                        onClick={() => goToProduct(product)}
                        onMouseEnter={() => setActiveIndex(i)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${activeIndex === i ? "bg-brand-muted" : "hover:bg-brand-muted"
                          }`}
                      >
                        <img
                          src={getOptimizedImage(product.images?.[0], 80) || ""}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded flex-shrink-0 bg-brand-muted"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm text-brand-cream truncate font-body">{product.name}<SubName text={product.subName} /></span>
                          <span className="block text-[11px] text-brand-border font-body">{product.category}</span>
                        </span>
                        <span className="text-sm text-brand-cream font-body flex-shrink-0">₹{product.price}</span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={submitSearch}
                      className="w-full px-3 py-2.5 text-center text-[11px] tracking-widest uppercase font-body text-brand-btn  border-t border-brand-border"
                    >
                      View all results for "{searchQuery.trim()}"
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}