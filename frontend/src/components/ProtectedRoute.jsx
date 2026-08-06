// components/ProtectedRoute.jsx
// Guards any route that requires the user to be logged in (not admin-only).
// Redirects guests to /login instead of letting the page mount and fire
// unauthenticated API calls (which was causing the 401s on /account, /orders, /checkout).

import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
    const { isLoggedIn, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div style={{ minHeight: "100vh", background: "#1D1D1D", display: "flex", alignItems: "center", justifyContent: "center", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
                Checking access...
            </div>
        );
    }

    if (!isLoggedIn) {
        // Send them to login, remember where they were headed so you can redirect back after login if you want.
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}