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
    <div className="mb-5">
      {/* Status badge */}
      <div
        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-bold font-body tracking-wide uppercase"
        style={{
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
        <p className="text-xs text-brand-warning font-body mt-2">
          Hurry — only a few pieces left at this price.
        </p>
      )}

      {/* Pre-order info */}
      {status === "pre-order" && (
        <p className="text-xs text-brand-description font-body mt-2">
          This piece is made to order. Expected dispatch in 2–3 weeks after purchase.
        </p>
      )}

      {/* Out of stock — notify me form + optional pre-order button */}
      {status === "out-of-stock" && (
        <div className="mt-3">
          {notified ? (
            <p className="text-xs text-brand-success font-body flex items-center gap-1.5">
              <Check size={14} /> We'll email you when it's back in stock.
            </p>
          ) : (
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-brand-dark border border-brand-border rounded text-xs text-brand-gold outline-none px-3 py-2.5 font-body"
              />
              <button
                onClick={handleNotify}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-brand-btn text-brand-gold border-none rounded text-xs font-bold font-body cursor-pointer whitespace-nowrap"
              >
                <Bell size={13} /> Notify Me
              </button>
            </div>
          )}

          {/* Optional pre-order fallback while out of stock — only shows if onPreOrder is passed */}
          {onPreOrder && (
            <button
              onClick={onPreOrder}
              className="flex items-center justify-center gap-1.5 w-full mt-2.5 px-4 py-2.5 bg-transparent border border-[#1A6B8B] rounded text-[#1A6B8B] text-xs font-bold font-body cursor-pointer"
            >
              <Clock size={13} /> Pre-Order Instead
            </button>
          )}
        </div>
      )}
    </div>
  );
}