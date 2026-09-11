// components/ProductDetails/NotifyMeButton.jsx
// Sits in place of "Add to Cart" whenever a product is out of stock.
// Click → inline email input → POST /api/notify → confirmation.
// `compact` renders a smaller version for the product grid card.

import React, { useState } from "react";
import { Bell, Check } from "lucide-react";
import api from "../../services/api";

export default function NotifyMeButton({ productId, size, compact = false }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!email.trim()) return;
    setStatus("loading");
    try {
      const res = await api.post("/notify", { productId, size, email: email.trim() });
      setStatus("success");
      setMessage(res.data?.message || "You're on the list!");
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.message || "Something went wrong. Try again.");
    }
  };

  // ── Success state ──────────────────────────────────────────────
  if (status === "success") {
    return (
      <div
        className={`flex items-center justify-center gap-1.5 rounded border border-brand-success bg-brand-successBg text-brand-success font-display font-semibold ${
          compact
            ? "flex-none min-w-0 px-2.5 py-1.5 text-[11px]"
            : "flex-1 min-w-[180px] px-5 py-3.5 text-[13px]"
        }`}
      >
        <Check size={compact ? 12 : 16} /> {compact ? "Notified" : "We'll email you!"}
      </div>
    );
  }

  // ── Email input state ──────────────────────────────────────────
  if (open) {
    return (
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className={`flex gap-1.5 ${compact ? "flex-none min-w-[170px]" : "flex-1 min-w-[180px]"}`}
      >
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          className={`flex-1 min-w-0 rounded border border-brand-border bg-brand-dark text-brand-gold font-display ${
            compact ? "px-2 py-1.5 text-[11px]" : "px-3 py-3.5 text-[13px]"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={`rounded border-none bg-brand-btn text-brand-gold font-bold font-display whitespace-nowrap ${
            compact ? "px-2.5 py-1.5 text-[11px]" : "px-4 py-3.5 text-[13px]"
          } ${status === "loading" ? "cursor-wait" : "cursor-pointer"}`}
        >
          {status === "loading" ? "..." : "Notify me"}
        </button>
      </form>
    );
  }

  // ── Default / error state ──────────────────────────────────────
  return (
    <div className={compact ? undefined : "flex-1 min-w-[180px]"}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={`flex items-center justify-center rounded border border-brand-gold bg-transparent text-brand-gold font-bold font-display cursor-pointer ${
          compact ? "w-auto gap-1 px-2.5 py-1.5 text-[11px]" : "w-full gap-2 px-5 py-3.5 text-[13px]"
        }`}
      >
        <Bell size={compact ? 12 : 16} /> Notify Me
      </button>
      {status === "error" && (
        <p className="text-[10px] text-brand-btn mt-1.5 mb-0">{message}</p>
      )}
    </div>
  );
}