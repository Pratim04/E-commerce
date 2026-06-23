// components/AdminRoute.jsx
// Protects all /admin routes — only allows users with role: "admin"
// Redirects everyone else to home

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading, isLoggedIn } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#181713", display: "flex", alignItems: "center", justifyContent: "center", color: "#6B6550", fontFamily: "monospace" }}>
        Checking access...
      </div>
    );
  }

  if (!isLoggedIn || user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
