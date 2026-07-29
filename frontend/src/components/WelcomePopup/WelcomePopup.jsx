// components/WelcomePopup/WelcomePopup.jsx
// Shown once per browser session to guests (not logged in). Advertises the
// admin-configured "welcome" coupon and lets them claim it with just an email.
// The claim gets linked to their account automatically once they sign up /
// log in with that same email (see Account -> Coupons).
//
// Dismiss behavior: this popup is intentionally NOT closable by clicking the
// backdrop or an X icon — the only way out is the explicit "Maybe Later"
// button (or successfully claiming the offer). This is a deliberate product
// decision, not an oversight — don't add a backdrop onClick or a close icon
// back in without checking with the team first.

import React, { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, Copy } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const CLAIMED_KEY = "welcomeCouponClaimed";

// ── Swap this for your own photography ───────────────────────────────────
// Easiest options:
//   1) Drop a file into src/assets/ and import it, e.g.:
//        import MODEL_IMAGE from "../../assets/welcome-popup-model.jpg";
//   2) Or just point this at a hosted (e.g. Cloudinary) URL, as below.
// Recommended: a portrait-orientation shot (roughly 4:5 or 3:4), since it
// gets used as a tall left-hand panel on desktop and a short top banner on
// mobile — a portrait crop looks reasonable in both.
const MODEL_IMAGE_URL = "https://res.cloudinary.com/dhl2abjq0/image/upload/v1785366449/IMG_2983_dc2imh.jpg";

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
    if (localStorage.getItem(CLAIMED_KEY)) return;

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
    // Deliberately NOT persisted — a plain dismiss should let the popup
    // reappear on the next refresh/visit. Only claiming the coupon (below)
    // permanently stops it from showing again.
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
      localStorage.setItem(CLAIMED_KEY, "1");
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
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
        backdropFilter: "blur(3px)", zIndex: 100, display: "flex",
        alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <div
        className="flex flex-col sm:flex-row w-full max-w-[780px] max-h-[92vh] sm:max-h-none overflow-y-auto sm:overflow-hidden rounded-xl"
        style={{
          background: "#1A1910", border: "1px solid #2A2820",
          boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
        }}
      >
        {/* Photo panel — top banner on mobile, left side panel on desktop */}
        <div className="relative w-full h-44 sm:h-auto sm:w-[42%] sm:flex-shrink-0 overflow-hidden">
          <img
            src={MODEL_IMAGE_URL}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Scrim: bottom-up on mobile (banner), diagonal on desktop (tall panel) */}
          <div
            className="absolute inset-0 sm:hidden"
            style={{ background: "linear-gradient(to top, rgba(24,23,19,0.92) 0%, rgba(24,23,19,0.25) 55%, rgba(24,23,19,0.1) 100%)" }}
          />
          <div
            className="absolute inset-0 hidden sm:block"
            style={{ background: "linear-gradient(165deg, rgba(192,32,42,0.15) 0%, rgba(122,20,32,0.55) 55%, rgba(24,23,19,0.92) 100%)" }}
          />

          {/* Offer text overlaid on the photo */}
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center sm:justify-center sm:h-full px-4 pb-4 sm:pb-0">
            <Sparkles size={28} stroke="#C9A84C" className="mb-2 hidden sm:block" />
            <p style={{ fontFamily: "'Playfair Display', serif", fontSize: 34, fontWeight: 800, color: "#F5F0E8", margin: 0, textAlign: "center" }}>
              {offerLabel}
            </p>
            <p style={{ fontSize: 11, color: "#F0EBE0CC", letterSpacing: "0.25em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", marginTop: 6, textAlign: "center" }}>
              Off Your First Order
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 sm:p-9" style={{ position: "relative" }}>
          {status !== "success" ? (
            <>
              <p style={{ fontSize: 11, color: "#C0202A", letterSpacing: "0.3em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", margin: "0 0 8px" }}>
                Retroriwaaz
              </p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 800, color: "#F5F0E8", margin: "0 0 10px" }}>
                Get {offerLabel} Off, On Us
              </h2>
              <p style={{ fontSize: 13, color: "#9A9070", lineHeight: 1.6, margin: "0 0 20px" }}>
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
                Maybe Later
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