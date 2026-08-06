// components/ProductDetails/NotifyMeButton.jsx
// Sits in place of "Add to Cart" whenever a product is out of stock.
// Click → inline email input → POST /api/notify → confirmation.
// `compact` renders a smaller version for the product grid card.

import React, { useState } from "react";
import { Bell, Check } from "lucide-react";
import api from "../../services/api";

export default function NotifyMeButton({ productId, compact = false }) {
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
      const res = await api.post("/notify", { productId, email: email.trim() });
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
        style={{
          flex: compact ? "none" : 1,
          minWidth: compact ? "auto" : 180,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: compact ? "6px 10px" : "13px 20px",
          borderRadius: 4,
          border: "1px solid #2A5A2A",
          background: "#1A3A1A",
          color: "#5B8C5A",
          fontSize: compact ? 11 : 13,
          fontWeight: 600,
          fontFamily: "'Alegreya SC', serif",
        }}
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
        style={{ flex: compact ? "none" : 1, minWidth: compact ? 170 : 180, display: "flex", gap: 6 }}
      >
        <input
          type="email"
          required
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          style={{
            flex: 1,
            minWidth: 0,
            padding: compact ? "6px 8px" : "13px 12px",
            borderRadius: 4,
            border: "1px solid #6C6D6E",
            background: "#1D1D1D",
            color: "#FCFFFC",
            fontSize: compact ? 11 : 13,
            fontFamily: "'Alegreya SC', serif",
          }}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          style={{
            padding: compact ? "6px 10px" : "13px 16px",
            borderRadius: 4,
            border: "none",
            background: "#500006",
            color: "#FCFFFC",
            fontSize: compact ? 11 : 13,
            fontWeight: 700,
            fontFamily: "'Alegreya SC', serif",
            cursor: status === "loading" ? "wait" : "pointer",
            whiteSpace: "nowrap",
          }}
        >
          {status === "loading" ? "..." : "Notify me"}
        </button>
      </form>
    );
  }

  // ── Default / error state ──────────────────────────────────────
  return (
    <div style={compact ? undefined : { flex: 1, minWidth: 180 }}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        style={{
          width: compact ? "auto" : "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: compact ? 4 : 8,
          padding: compact ? "6px 10px" : "13px 20px",
          borderRadius: 4,
          border: "1px solid #FCFFFC",
          background: "transparent",
          color: "#FCFFFC",
          fontSize: compact ? 11 : 13,
          fontWeight: 700,
          fontFamily: "'Alegreya SC', serif",
          cursor: "pointer",
        }}
      >
        <Bell size={compact ? 12 : 16} /> Notify Me
      </button>
      {status === "error" && (
        <p style={{ fontSize: 10, color: "#C0202A", margin: "6px 0 0" }}>{message}</p>
      )}
    </div>
  );
}
