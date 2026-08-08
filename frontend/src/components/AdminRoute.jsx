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
      <div className="min-h-screen bg-brand-dark flex items-center justify-center text-brand-muted font-body">
        Checking access...
      </div>
    );
  }

  if (!isLoggedIn || user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}