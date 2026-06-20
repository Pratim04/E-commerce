// components/Auth/LoginButton.jsx

import React from "react";
import { User } from "lucide-react";

export default function LoginButton({ isLoggedIn, onClick }) {
  return (
    <button
      onClick={onClick}
      className="relative px-3 py-2 sm:px-4 sm:py-2 rounded hover:bg-brand-muted transition-colors text-brand-cream flex items-center gap-2"
      aria-label={isLoggedIn ? "My Account" : "Log in"}
    >
      {isLoggedIn ? (
        <User size={22} />
      ) : (
        <span className="font-medium">Login</span>
      )}
    </button>
  );
}