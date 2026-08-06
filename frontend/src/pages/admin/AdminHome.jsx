// pages/admin/AdminHome.jsx
// Admin landing page — two cards: Stats (coming soon) and Product Management (working)

import React from "react";
import { useNavigate } from "react-router-dom";
import { BarChart2, Package, ClipboardList, ArrowRight, Clock, Tag, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminHome() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ minHeight: "100vh", paddingTop: "96px", background: "#1D1D1D", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid #6C6D6E", padding: "48px 24px 28px", background: "#1D1D1D" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Alegreya SC', serif", margin: "0 0 8px" }}>
            Admin Panel · Retroriwaaz
          </p>
          <h1 style={{ fontSize: "clamp(26px, 5vw, 42px)", fontWeight: 800, margin: "0 0 8px", letterSpacing: "-0.02em" }}>
            Welcome, {user?.name?.split(" ")[0] || "Admin"}
          </h1>
          <p style={{ fontSize: 13, color: "#6C6D6E", margin: 0 }}>
            Manage your store from one place.
          </p>
        </div>
      </div>

      {/* Cards */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>

          {/* Stats — Coming Soon */}
          <div
            style={{
              background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8,
              padding: 32, position: "relative", overflow: "hidden", opacity: 0.7,
            }}
          >
            {/* Coming soon badge */}
            <div style={{ position: "absolute", top: 16, right: 16, background: "#6C6D6E", borderRadius: 20, padding: "4px 12px", display: "flex", alignItems: "center", gap: 5 }}>
              <Clock size={11} stroke="#FCFFFC" />
              <span style={{ fontSize: 10, color: "#FCFFFC", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em" }}>COMING SOON</span>
            </div>

            <div style={{ width: 48, height: 48, borderRadius: 8, background: "#6C6D6E22", border: "1px solid #6C6D6E44", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <BarChart2 size={22} stroke="#FCFFFC" />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 8px", color: "#FCFFFC" }}>
              Statistics Dashboard
            </h2>
            <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: "0 0 24px" }}>
              Revenue, orders, top products, customer insights and more — all in one place.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["Revenue", "Orders", "Customers", "Top Products"].map(tag => (
                <span key={tag} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#6C6D6E", color: "#6C6D6E", fontFamily: "'Alegreya SC', serif" }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Product Management — Working */}
          <div
            onClick={() => navigate("/admin/products")}
            style={{
              background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8,
              padding: 32, cursor: "pointer", transition: "border-color 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#C0202A"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#6C6D6E"}
          >
            <div style={{ width: 48, height: 48, borderRadius: 8, background: "#C0202A22", border: "1px solid #C0202A44", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <Package size={22} stroke="#C0202A" />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 8px", color: "#FCFFFC" }}>
              Product Management
            </h2>
            <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: "0 0 24px" }}>
              Add, edit, remove products. Update stock, pricing, images, sizes and badges.
            </p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Add Product", "Edit", "Stock", "Pricing"].map(tag => (
                  <span key={tag} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#C0202A22", color: "#C0202A", fontFamily: "'Alegreya SC', serif" }}>
                    {tag}
                  </span>
                ))}
              </div>
              <ArrowRight size={18} stroke="#C0202A" />
            </div>
          </div>

          {/* Order Management — Working */}
          <div
            onClick={() => navigate("/admin/orders")}
            style={{
              background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8,
              padding: 32, cursor: "pointer", transition: "border-color 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#C0202A"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#6C6D6E"}
          >
            <div style={{ width: 48, height: 48, borderRadius: 8, background: "#C0202A22", border: "1px solid #C0202A44", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <ClipboardList size={22} stroke="#C0202A" />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 8px", color: "#FCFFFC" }}>
              Order Management
            </h2>
            <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: "0 0 24px" }}>
              View customer orders, track shipping and delivery status, and update order state.
            </p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Track", "Update Status", "Delivered", "Cancelled"].map(tag => (
                  <span key={tag} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#C0202A22", color: "#C0202A", fontFamily: "'Alegreya SC', serif" }}>
                    {tag}
                  </span>
                ))}
              </div>
              <ArrowRight size={18} stroke="#C0202A" />
            </div>
          </div>

          {/* Newsletter Subscribers — Working */}
          <div
            onClick={() => navigate("/admin/subscribers")}
            style={{ background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8, padding: 32, cursor: "pointer", transition: "border-color 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#C0202A"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#6C6D6E"}
          >
            <div style={{ width: 48, height: 48, borderRadius: 8, background: "#C0202A22", border: "1px solid #C0202A44", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <Mail size={22} stroke="#C0202A" />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 8px", color: "#FCFFFC" }}>Newsletter Subscribers</h2>
            <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: "0 0 24px" }}>
              View and manage everyone who signed up for updates via the footer form.
            </p>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["View List", "Search", "Remove"].map(tag => (
                  <span key={tag} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#C0202A22", color: "#C0202A", fontFamily: "'Alegreya SC', serif" }}>{tag}</span>
                ))}
              </div>
              <ArrowRight size={18} stroke="#C0202A" />
            </div>
          </div>

          {/* Coupon Management — Working */}
          <div
            onClick={() => navigate("/admin/coupons")}
            style={{
              background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 8,
              padding: 32, cursor: "pointer", transition: "border-color 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "#C0202A"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "#6C6D6E"}
          >
            <div style={{ width: 48, height: 48, borderRadius: 8, background: "#C0202A22", border: "1px solid #C0202A44", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
              <Tag size={22} stroke="#C0202A" />
            </div>

            <h2 style={{ fontSize: 20, fontWeight: 700, margin: "0 0 8px", color: "#FCFFFC" }}>
              Coupon Management
            </h2>
            <p style={{ fontSize: 13, color: "#6C6D6E", lineHeight: 1.6, margin: "0 0 24px" }}>
              Create discount coupons, toggle them on or off, and set the welcome-popup offer.
            </p>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {["Add Coupon", "Activate/Off", "Welcome Offer"].map(tag => (
                  <span key={tag} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#C0202A22", color: "#C0202A", fontFamily: "'Alegreya SC', serif" }}>
                    {tag}
                  </span>
                ))}
              </div>
              <ArrowRight size={18} stroke="#C0202A" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}