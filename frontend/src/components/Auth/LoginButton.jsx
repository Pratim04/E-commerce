import React from "react";
import { User } from "lucide-react";

export default function LoginButton({ isLoggedIn, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={isLoggedIn ? "My Account" : "Log in"}
      className={`rounded transition-colors duration-200 ${
        isLoggedIn
          ? "p-2 sm:p-3 hover:bg-brand-muted text-brand-cream"
          : "px-3 py-1.5 text-sm border border-brand-border text-brand-cream hover:border-brand-red hover:text-brand-red"
      }`}
    >
      {isLoggedIn ? <User size={22} /> : "Login"}
    </button>
  );
}