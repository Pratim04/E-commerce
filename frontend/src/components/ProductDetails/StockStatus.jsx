// components/ProductDetails/StockStatus.jsx
// Shows the stock badge and the matching action:
// - in-stock     → nothing extra (Add to Cart works normally)
// - low-stock    → warning text under the badge
// - out-of-stock → "Notify Me" email capture + optional "Pre-Order Instead" button
// - pre-order    → "Pre-Order Now" button + expected date text

import React, { useState } from "react";
import { AlertTriangle, Bell, Check, Clock } from "lucide-react";
import { STOCK_LABELS } from "../../data/stockStatus";

export default function StockStatus({ status, onNotifyMe, onPreOrder }) {
  const [email, setEmail] = useState("");
  const [notified, setNotified] = useState(false);

  const meta = STOCK_LABELS[status] || STOCK_LABELS["in-stock"];

  const handleNotify = () => {
    if (!email.trim()) return;
    onNotifyMe?.(email);
    setNotified(true);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      {/* Status badge */}
      <div
        style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          padding: "4px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700,
          fontFamily: "'Alegreya SC', serif", letterSpacing: "0.05em", textTransform: "uppercase",
          background: `${meta.color}1A`, border: `1px solid ${meta.color}55`, color: meta.color,
        }}
      >
        {status === "in-stock" && <Check size={12} />}
        {status === "low-stock" && <AlertTriangle size={12} />}
        {status === "out-of-stock" && <AlertTriangle size={12} />}
        {status === "pre-order" && <Clock size={12} />}
        {meta.label}
      </div>

      {/* Low stock warning */}
      {status === "low-stock" && (
        <p style={{ fontSize: 12, color: "#FCFFFC", marginTop: 8 }}>
          Hurry — only a few pieces left at this price.
        </p>
      )}

      {/* Pre-order info */}
      {status === "pre-order" && (
        <p style={{ fontSize: 12, color: "#6C6D6E", marginTop: 8 }}>
          This piece is made to order. Expected dispatch in 2–3 weeks after purchase.
        </p>
      )}

      {/* Out of stock — notify me form + optional pre-order button */}
      {status === "out-of-stock" && (
        <div style={{ marginTop: 12 }}>
          {notified ? (
            <p style={{ fontSize: 12, color: "#5B8C5A", display: "flex", alignItems: "center", gap: 6 }}>
              <Check size={14} /> We'll email you when it's back in stock.
            </p>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                style={{
                  flex: 1, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4,
                  padding: "9px 12px", fontSize: 12, color: "#FCFFFC", outline: "none",
                }}
              />
              <button
                onClick={handleNotify}
                style={{
                  display: "flex", alignItems: "center", gap: 6, padding: "9px 16px",
                  background: "#500006", color: "#FCFFFC", border: "none", borderRadius: 4,
                  fontSize: 12, fontWeight: 700, fontFamily: "'Alegreya SC', serif", cursor: "pointer", whiteSpace: "nowrap",
                }}
              >
                <Bell size={13} /> Notify Me
              </button>
            </div>
          )}

          {/* Optional pre-order fallback while out of stock — only shows if onPreOrder is passed */}
          {onPreOrder && (
            <button
              onClick={onPreOrder}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                width: "100%", marginTop: 10, padding: "9px 16px",
                background: "transparent", color: "#1A6B8B", border: "1px solid #1A6B8B55", borderRadius: 4,
                fontSize: 12, fontWeight: 700, fontFamily: "'Alegreya SC', serif", cursor: "pointer",
              }}
            >
              <Clock size={13} /> Pre-Order Instead
            </button>
          )}
        </div>
      )}
    </div>
  );
}