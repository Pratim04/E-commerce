// pages/admin/AdminHome.jsx
// Admin landing page — two cards: Stats (coming soon) and Product Management (working)

import React from "react";
import { useNavigate } from "react-router-dom";
import { BarChart2, Package, ClipboardList, ArrowRight, Clock, Tag, Mail, RefreshCw } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import AdminNotificationBell from "../../components/AdminNotificationBell";

const cardTagBase = "text-[11px] px-2.5 py-[3px] rounded-full font-body";
const cardBase = "bg-brand-dark border border-brand-border rounded-lg p-8 cursor-pointer transition-colors hover:border-brand-btn";
const iconWrapBase = "w-12 h-12 rounded-lg flex items-center justify-center mb-5";

export default function AdminHome() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const workingCards = [
    { icon: Package, path: "/admin/products", title: "Product Management", desc: "Add, edit, remove products. Update stock, pricing, images, sizes and badges.", tags: ["Add Product", "Edit", "Stock", "Pricing"] },
    { icon: ClipboardList, path: "/admin/orders", title: "Order Management", desc: "View customer orders, track shipping and delivery status, and update order state.", tags: ["Track", "Update Status", "Delivered", "Cancelled"] },
    { icon: RefreshCw, path: "/admin/returns", title: "Returns & Exchanges", desc: "Approve requests, track pickup and receipt, and release refunds or wallet credit.", tags: ["Approve", "Refund", "Wallet", "Exchange"] },
    { icon: Mail, path: "/admin/subscribers", title: "Newsletter Subscribers", desc: "View and manage everyone who signed up for updates via the footer form.", tags: ["View List", "Search", "Remove"] },
    { icon: Tag, path: "/admin/coupons", title: "Coupon Management", desc: "Create discount coupons, toggle them on or off, and set the welcome-popup offer.", tags: ["Add Coupon", "Activate/Off", "Welcome Offer"] },
  ];

  return (
    <div className="min-h-screen pt-24 bg-brand-dark text-brand-gold font-body">

      {/* Header */}
      <div className="border-b border-brand-border px-6 pt-12 pb-7 bg-brand-dark">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] text-brand-btn tracking-[0.3em] uppercase font-body mb-2">
                Admin Panel · Retroriwaaz
              </p>
              <h1 className="text-[clamp(26px,5vw,42px)] font-extrabold tracking-[-0.02em] mb-2 text-brand-heading font-display">
                Welcome, {user?.name?.split(" ")[0] || "Admin"}
              </h1>
              <p className="text-[13px] text-brand-muted m-0 font-body">
                Manage your store from one place.
              </p>
            </div>
            <AdminNotificationBell />
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="max-w-[1100px] mx-auto px-6 py-10">
        <div className="grid gap-5" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>

          {/* Stats — Coming Soon */}
          <div className="bg-brand-dark border border-brand-border rounded-lg p-8 relative overflow-hidden opacity-70">
            {/* Coming soon badge */}
            <div className="absolute top-4 right-4 bg-brand-muted rounded-full px-3 py-1 flex items-center gap-1.5">
              <Clock size={11} className="text-brand-gold" stroke="currentColor" />
              <span className="text-[10px] text-brand-gold font-body tracking-[0.1em]">COMING SOON</span>
            </div>

            <div className="w-12 h-12 rounded-lg bg-brand-muted/[13%] border border-brand-muted/[27%] flex items-center justify-center mb-5">
              <BarChart2 size={22} className="text-brand-gold" stroke="currentColor" />
            </div>

            <h2 className="text-xl font-bold mb-2 text-brand-gold font-body">
              Statistics Dashboard
            </h2>
            <p className="text-[13px] text-brand-muted leading-relaxed mb-6 font-body">
              Revenue, orders, top products, customer insights and more — all in one place.
            </p>

            <div className="flex flex-wrap gap-2">
              {/* FIX: original used same color for bg and text here (#6C6D6E/#6C6D6E),
                  making the tag text invisible. Switched to the tinted-bg pattern used
                  by every other card on this page. */}
              {["Revenue", "Orders", "Customers", "Top Products"].map(tag => (
                <span key={tag} className={`${cardTagBase} bg-brand-muted/[20%] text-brand-muted`}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Working cards */}
          {workingCards.map(({ icon: Icon, path, title, desc, tags }) => (
            <div key={path} onClick={() => navigate(path)} className={cardBase}>
              <div className={`${iconWrapBase} bg-brand-btn/[13%] border border-brand-btn/[27%]`}>
                <Icon size={22} className="text-brand-btn" stroke="currentColor" />
              </div>

              <h2 className="text-xl font-bold mb-2 text-brand-gold font-body">
                {title}
              </h2>
              <p className="text-[13px] text-brand-muted leading-relaxed mb-6 font-body">
                {desc}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {tags.map(tag => (
                    <span key={tag} className={`${cardTagBase} bg-brand-btn/[13%] text-brand-btn`}>
                      {tag}
                    </span>
                  ))}
                </div>
                <ArrowRight size={18} className="text-brand-btn" stroke="currentColor" />
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}