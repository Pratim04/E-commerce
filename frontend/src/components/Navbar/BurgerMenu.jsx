import React from "react";
import { X, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

const menuItems = [
  { label: "Home", href: "/" },
  { label: "All Products", href: "/shopAll" },
  { label: "Customized Clothing", href: "/customized", badge: "New" },
  { label: "Non-Customized Clothing", href: "/nonCustomized" },
  // { label: "Best Sellers", href: "#best-sellers", badge: "Hot" },
  { label: "My Orders", href: "/orders" },
  { label: "My Account", href: "/account" },
  // { label: "Log In", href: "/login" },
  // { label: "Help", href: "/help" }
];

export default function BurgerMenu({ isOpen, onClose }) {
  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="drawer-overlay"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer */}
      <nav
        className={`drawer ${isOpen ? "open" : ""}`}
        aria-label="Main navigation"
        aria-hidden={!isOpen}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-brand-border">
          <span
            className="font-display font-bold text-xl tracking-wider text-brand-red"
            style={{ letterSpacing: "0.15em" }}
          >
            MENU
          </span>
          <button
            onClick={(e) => {
              e.currentTarget.blur(); // release focus before aria-hidden flips on
              onClose();
            }}
            className="p-2 rounded-full hover:bg-brand-muted transition-colors text-brand-cream"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Menu items */}
        <ul className="py-4">
          {menuItems.map((item) => (
            <li key={item.label}>
              <Link
                to={item.href}
                onClick={(e) => {
                  e.currentTarget.blur(); // release focus before aria-hidden flips on
                  onClose();
                }}
                className="flex items-center justify-between px-6 py-4 text-brand-cream hover:bg-brand-muted hover:text-brand-gold transition-all duration-200 group"
              >
                <span className="font-body text-sm tracking-wide uppercase">
                  {item.label}
                </span>
                <div className="flex items-center gap-2">
                  {item.badge && (
                    <span className="text-xs px-2 py-0.5 rounded bg-brand-red text-white font-mono font-bold">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight
                    size={14}
                    className="text-brand-border group-hover:text-brand-gold transition-colors"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {/* Bottom tagline */}
        <div className="absolute bottom-8 left-0 right-0 px-6">
          <p className="text-xs text-brand-border font-mono tracking-widest uppercase">
            Est. 2024 · Retroriwaaz™
          </p>
        </div>
      </nav>
    </>
  );
}