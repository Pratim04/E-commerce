// components/WelcomePopup/WelcomePopup.jsx
// Shown once per browser session to guests (not logged in). Advertises the
// admin-configured "welcome" coupon and lets them claim it with just an email.
//
// Design notes:
// - Mobile: the photo fills the ENTIRE popup edge-to-edge. All copy/form
//   content sits directly on top of it, in a bottom panel with a soft blur +
//   gradient scrim, so the top two-thirds of the photo stays fully clear.
// - Desktop: a two-panel layout (photo left, content right) — this was
//   already working well and is left structurally the same, just tidied up.
// - Signature element: a small rotated "hang tag" (punched hole + thread
//   loop, like a real garment tag) sits in the photo's top-left corner
//   showing the discount — a literal, on-brand alternative to a generic
//   badge or gradient stamp.
//
// Dismiss behavior: this popup is intentionally NOT closable by clicking the
// backdrop or an X icon — the only way out is the explicit "Maybe Later"
// button (or successfully claiming the offer). This is a deliberate product
// decision, not an oversight — don't add a backdrop onClick or a close icon
// back in without checking with the team first.

import React, { useState, useEffect } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import MODEL_IMAGE_URL from "../../assets/WlcomePopUp/WelcomPopUp2.png";

const CLAIMED_KEY = "welcomeCouponClaimed";

const C = {
  bg: "#1A1910",
  panel: "#15140C",
  hairline: "#2A2820",
  cream: "#F5F0E8",
  muted: "#B8AE93",
  red: "#C0202A",
  gold: "#C9A84C",
};

// The hang tag: a small rotated rectangle with a punched hole + thread loop,
// like a real garment tag caught on the corner of the photo.
function HangTag({ offerLabel }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 18,
        left: 18,
        zIndex: 5,
        transform: "rotate(-9deg)",
        filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))",
      }}
    >
      <div
        style={{
          background: "linear-gradient(160deg, #F5EBD0 0%, #E4C468 55%, #C9A84C 100%)",
          border: "1px solid #8C6E22",
          borderRadius: 6,
          padding: "10px 14px 9px 20px",
          position: "relative",
          minWidth: 70,
        }}
      >
        {/* Punched hole */}
        <div
          style={{
            position: "absolute",
            left: 7,
            top: "50%",
            transform: "translateY(-50%)",
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: C.panel,
            border: "1px solid #8C6E22",
          }}
        />
        <div style={{ textAlign: "center", lineHeight: 1.05 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 800, fontSize: 18, color: "#2A1E08" }}>
            {offerLabel}
          </div>
          <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 8, letterSpacing: "0.14em", color: "#5A4614", marginTop: 1 }}>
            OFF
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WelcomePopup() {
  const { user, loading: authLoading } = useAuth();
  const [visible, setVisible] = useState(false);
  const [offer, setOffer] = useState(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("form");
  const [errorMsg, setErrorMsg] = useState("");
  const [claimedCode, setClaimedCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (user) return;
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
      .catch(() => { });

    return () => { cancelled = true; };
  }, [user, authLoading]);

  const dismiss = () => setVisible(false);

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
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
        backdropFilter: "blur(4px)", zIndex: 100, display: "flex",
        alignItems: "center", justifyContent: "center", padding: 16,
      }}
    >
      <style>{`
        @keyframes rrPopIn {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .rr-modal { animation: rrPopIn 0.38s cubic-bezier(0.16,1,0.3,1); }
        .rr-input:focus {
          border-color: #C9A84C !important;
          box-shadow: 0 0 0 3px rgba(201,168,76,0.18);
        }
        .rr-cta {
          transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .rr-cta:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(192,32,42,0.35);
        }
        .rr-maybe:hover { color: #C9A84C !important; }
      `}</style>

      <div
        className="rr-modal flex flex-col sm:flex-row w-full max-w-[760px] max-h-[92vh] sm:max-h-[560px] overflow-hidden rounded-2xl"
        style={{
          background: C.panel,
          border: `1px solid ${C.hairline}`,
          boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
        }}
      >
        {/* ── MOBILE: full-bleed photo with everything overlaid on top ── */}
        <div className="relative w-full sm:hidden" style={{ minHeight: 560 }}>
          <img
            src={MODEL_IMAGE_URL}
            alt=""
            className="absolute inset-0 w-full h-full object-cover"
            style={{
              objectPosition: "center 25%",
              transform: "scale(1.1)",
            }}
          />
          <HangTag offerLabel={offerLabel} />

          {/* Scrim: clear over the top ~55% of the photo, then builds to a
              solid base so the form sits on a legible, opaque surface. */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to top, rgba(21,20,12,0.97) 0%, rgba(21,20,12,0.93) 32%, rgba(21,20,12,0.55) 52%, rgba(21,20,12,0) 68%)",
            }}
          />

          <div className="absolute inset-x-0 bottom-0 px-6 pt-8 pb-6">
            {status !== "success" ? (
              <>
                <div style={{ width: 30, height: 2, background: C.gold, marginBottom: 12, opacity: 0.8 }} />
                <p style={{ fontSize: 10.5, color: C.red, letterSpacing: "0.32em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", margin: "0 0 8px" }}>
                  Retroriwaaz
                </p>
                <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 25, fontWeight: 800, color: C.cream, margin: "0 0 8px", lineHeight: 1.15 }}>
                  Welcome to the House.
                </h2>
                <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.55, margin: "0 0 16px" }}>
                  Leave your email and your {offerLabel} off is waiting the moment you sign in.
                </p>

                <form onSubmit={handleSubmit}>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="rr-input"
                    style={{
                      width: "100%", boxSizing: "border-box", background: "rgba(17,16,8,0.85)",
                      border: `1px solid ${C.hairline}`, borderRadius: 8, padding: "12px 14px",
                      fontSize: 14, color: C.cream, outline: "none", marginBottom: 10, transition: "border-color 0.15s, box-shadow 0.15s",
                    }}
                  />
                  {status === "error" && (
                    <p style={{ fontSize: 12, color: "#FF6B6B", margin: "0 0 10px" }}>{errorMsg}</p>
                  )}
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="rr-cta"
                    style={{
                      width: "100%", padding: "13px 0", borderRadius: 999,
                      background: C.red, color: "#fff", border: "none",
                      fontSize: 13.5, fontWeight: 700, cursor: "pointer",
                      letterSpacing: "0.06em", textTransform: "uppercase",
                      opacity: status === "submitting" ? 0.7 : 1, marginBottom: 10,
                    }}
                  >
                    {status === "submitting" ? "Claiming..." : "Claim My Discount"}
                  </button>
                </form>

                <button
                  onClick={dismiss}
                  className="rr-maybe"
                  style={{ width: "100%", background: "none", border: "none", color: "#7A7358", fontSize: 11.5, cursor: "pointer", fontFamily: "monospace", textAlign: "center", transition: "color 0.15s" }}
                >
                  Maybe Later
                </button>
              </>
            ) : (
              <SuccessPanel
                email={email}
                claimedCode={claimedCode}
                copied={copied}
                onCopy={handleCopy}
                onContinue={dismiss}
              />
            )}
          </div>
        </div>

        {/* ── DESKTOP: two-panel layout ── */}
        <div className="hidden sm:block relative w-[44%] flex-shrink-0 overflow-hidden">
          <img
            src={MODEL_IMAGE_URL}
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <HangTag offerLabel={offerLabel} />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(100deg, rgba(21,20,12,0) 55%, rgba(21,20,12,0.5) 100%)" }}
          />
        </div>

        <div className="hidden sm:flex flex-1 p-10 flex-col justify-center" style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: "18%", bottom: "18%", width: 1, background: `linear-gradient(to bottom, transparent, ${C.gold}55, transparent)` }} />
          {status !== "success" ? (
            <>
              <div style={{ width: 34, height: 2, background: C.gold, marginBottom: 16, opacity: 0.8 }} />
              <p style={{ fontSize: 11, color: C.red, letterSpacing: "0.32em", textTransform: "uppercase", fontFamily: "'Space Mono', monospace", margin: "0 0 10px" }}>
                Retroriwaaz
              </p>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30, fontWeight: 800, color: C.cream, margin: "0 0 12px", lineHeight: 1.15 }}>
                Welcome to the House.
              </h2>
              <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.65, margin: "0 0 24px", maxWidth: 360 }}>
                Every piece we make carries a little of the old world forward. Leave your email and your {offerLabel} off is waiting the moment you sign in.
              </p>

              <form onSubmit={handleSubmit} style={{ maxWidth: 360 }}>
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rr-input"
                  style={{
                    width: "100%", boxSizing: "border-box", background: "#111008",
                    border: `1px solid ${C.hairline}`, borderRadius: 8, padding: "13px 15px",
                    fontSize: 14, color: C.cream, outline: "none", marginBottom: 12, transition: "border-color 0.15s, box-shadow 0.15s",
                  }}
                />
                {status === "error" && (
                  <p style={{ fontSize: 12, color: "#FF6B6B", margin: "0 0 12px" }}>{errorMsg}</p>
                )}
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="rr-cta"
                  style={{
                    width: "100%", padding: "14px 0", borderRadius: 999,
                    background: C.red, color: "#fff", border: "none",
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
                className="rr-maybe"
                style={{ background: "none", border: "none", color: "#7A7358", fontSize: 12, cursor: "pointer", fontFamily: "monospace", transition: "color 0.15s", alignSelf: "flex-start" }}
              >
                Maybe Later
              </button>
            </>
          ) : (
            <div style={{ maxWidth: 360 }}>
              <SuccessPanel
                email={email}
                claimedCode={claimedCode}
                copied={copied}
                onCopy={handleCopy}
                onContinue={dismiss}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SuccessPanel({ email, claimedCode, copied, onCopy, onContinue }) {
  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
        <CheckCircle2 size={20} stroke="#2ECC71" />
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 21, fontWeight: 800, color: C.cream, margin: 0 }}>
          Sealed &amp; Yours
        </h2>
      </div>
      <p style={{ fontSize: 12.5, color: C.muted, lineHeight: 1.6, margin: "0 0 16px" }}>
        Use this code at checkout. Sign up or log in with <strong style={{ color: C.cream }}>{email}</strong> and it'll be saved to your account's Coupons tab too.
      </p>

      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(17,16,8,0.85)", border: `1px dashed ${C.gold}66`, borderRadius: 8,
        padding: "13px 15px", marginBottom: 16,
      }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.gold, fontFamily: "monospace", letterSpacing: "0.1em" }}>
          {claimedCode}
        </span>
        <button
          onClick={onCopy}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: `1px solid ${C.hairline}`, borderRadius: 5, padding: "6px 10px", color: C.gold, fontSize: 11, cursor: "pointer", fontFamily: "monospace" }}
        >
          <Copy size={12} /> {copied ? "Copied!" : "Copy"}
        </button>
      </div>

      <button
        onClick={onContinue}
        className="rr-cta"
        style={{
          width: "100%", padding: "13px 0", borderRadius: 999,
          background: C.red, color: "#fff", border: "none",
          fontSize: 13.5, fontWeight: 700, cursor: "pointer",
          letterSpacing: "0.06em", textTransform: "uppercase",
        }}
      >
        Continue Shopping
      </button>
    </>
  );
}