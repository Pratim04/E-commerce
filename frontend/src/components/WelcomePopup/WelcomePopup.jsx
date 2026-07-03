// components/WelcomePopup/WelcomePopup.jsx
// Shown once per browser session to guests (not logged in). Advertises the
// admin-configured "welcome" coupon and lets them claim it with just an email.
// The claim gets linked to their account automatically once they sign up /
// log in with that same email (see Account -> Coupons).

import React, { useState, useEffect } from "react";
import { X, Sparkles, CheckCircle2, Copy } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const SESSION_KEY = "welcomePopupDismissed";

export default function WelcomePopup() {
  const { user, loading: authLoading } = useAuth();
  const [visible, setVisible] = useState(false);
  const [offer, setOffer] = useState(null); // { code, discountType, discountValue }
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("form"); // form | submitting | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [claimedCode, setClaimedCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (user) return; // logged-in users don't need the email-capture offer
    if (sessionStorage.getItem(SESSION_KEY)) return;

    let cancelled = false;
    api.get("/coupons/welcome")
      .then((res) => {
        if (cancelled) return;
        if (res.data.coupon) {
          setOffer(res.data.coupon);
          setTimeout(() => setVisible(true), 1200);
        }
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [user, authLoading]);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem(SESSION_KEY, "1");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("submitting");
    setErrorMsg("");
    try {
      const res = await api.post("/coupons/claim-welcome", { email: email.trim() });
      setClaimedCode(res.data.code);
      setStatus("success");
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Something went wrong. Please try again.");
      setStatus("error");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(claimedCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!visible || !offer) return null;

  const offerLabel = offer.discountType === "flat" ? `₹${offer.discountValue}` : `${offer.discountValue}%`;

  return (
    <div
      onClick={dismiss}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(3px)", zIndex: 100, display: "flex",
        alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#1A1910", border: "1px solid #2A2820", borderRadius: 12,
          maxWidth: 780, width: "100%", display: "flex", overflow: "hidden",
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Decorative side panel — brand gradient, no external image dependency */}
        <div
          style={{
            flex: "0 0 42%", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", padding: 32,
            background: "linear-gradient(160deg, #C0202A 0%, #7A1420 55%, #181713 100%)",
            position: "relative", minHeight: 340,
          }}
          className="hidden sm:flex"
        >
          <div style={{
            position: "absolute", inset: 0, opacity: 0.08,
            backgroundImage: "repeating-linear-gradient(45deg, #F0EBE0 0, #F0EBE0 1px, transparent 1px, transparent 22px)",
          }} />
          <Sparkles size={40} stroke="#C9A84C" style={{ marginBottom: 16, position: "relative" }} />
          <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 40, fontWeight: 800, color: "#F5F0E8", margin: 0, textAlign: "center", position: "relative" }}>
            {offerLabel}
          </p>
          <p style={{ fontSize: 12, color: "#F0EBE0CC", letterSpacing: "0.25em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", marginTop: 10, textAlign: "center", position: "relative" }}>
            Off Your First Order
          </p>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "36px 32px", position: "relative" }}>
          <button
            onClick={dismiss}
            style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: "#6B6550" }}
          >
            <X size={18} />
          </button>

          {status !== "success" ? (
            <>
              <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", margin: "0 0 8px" }}>
                Retroriwaaz
              </p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 800, color: "#F5F0E8", margin: "0 0 10px" }}>
                Get {offerLabel} Off, On Us
              </h2>
              <p style={{ fontSize: 13, color: "#9A9070", lineHeight: 1.6, margin: "0 0 22px" }}>
                Drop your email and we'll unlock your discount right away — it'll be waiting in your account the moment you sign in.
              </p>

              <form onSubmit={handleSubmit}>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{
                    width: "100%", boxSizing: "border-box", background: "#111008",
                    border: "1px solid #2A2820", borderRadius: 6, padding: "12px 14px",
                    fontSize: 14, color: "#F0EBE0", outline: "none", marginBottom: 12,
                  }}
                />

                {status === "error" && (
                  <p style={{ fontSize: 12, color: "#C0202A", margin: "0 0 12px" }}>{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  style={{
                    width: "100%", padding: "13px 0", borderRadius: 999,
                    background: "#C0202A", color: "#fff", border: "none",
                    fontSize: 14, fontWeight: 700, cursor: "pointer",
                    letterSpacing: "0.06em", textTransform: "uppercase",
                    opacity: status === "submitting" ? 0.7 : 1, marginBottom: 12,
                  }}
                >
                  {status === "submitting" ? "Claiming..." : "Claim My Discount"}
                </button>
              </form>

              <button
                onClick={dismiss}
                style={{ width: "100%", background: "none", border: "none", color: "#6B6550", fontSize: 12, cursor: "pointer", fontFamily: "monospace", textAlign: "center" }}
              >
                No thanks, I'll pay full price
              </button>
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <CheckCircle2 size={20} stroke="#2ECC71" />
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 800, color: "#F5F0E8", margin: 0 }}>
                  Discount Unlocked!
                </h2>
              </div>
              <p style={{ fontSize: 13, color: "#9A9070", lineHeight: 1.6, margin: "0 0 18px" }}>
                Use this code at checkout. Sign up or log in with <strong style={{ color: "#F0EBE0" }}>{email}</strong> and it'll also be saved to your account's Coupons tab.
              </p>

              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                background: "#111008", border: "1px dashed #C9A84C66", borderRadius: 6,
                padding: "14px 16px", marginBottom: 18,
              }}>
                <span style={{ fontSize: 18, fontWeight: 700, color: "#C9A84C", fontFamily: "monospace", letterSpacing: "0.1em" }}>
                  {claimedCode}
                </span>
                <button
                  onClick={handleCopy}
                  style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "1px solid #2A2820", borderRadius: 4, padding: "6px 10px", color: "#C9A84C", fontSize: 11, cursor: "pointer", fontFamily: "monospace" }}
                >
                  <Copy size={12} /> {copied ? "Copied!" : "Copy"}
                </button>
              </div>

              <button
                onClick={dismiss}
                style={{
                  width: "100%", padding: "13px 0", borderRadius: 999,
                  background: "#C0202A", color: "#fff", border: "none",
                  fontSize: 14, fontWeight: 700, cursor: "pointer",
                  letterSpacing: "0.06em", textTransform: "uppercase",
                }}
              >
                Continue Shopping
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
