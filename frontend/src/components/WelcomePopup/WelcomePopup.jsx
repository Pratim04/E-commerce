// components/WelcomePopup/WelcomePopup.jsx
// Shown once per browser session to guests (not logged in). Advertises the
// admin-configured "welcome" coupon and nudges them to log in to use it.
//
// Design notes (simplified):
// - No more email-capture form. The popup is now just the full-bleed photo
//   with two things floating directly on top of it: a CTA button that sends
//   the guest to /login, and a small text link to dismiss.
// - No dark scrim / gradient panel behind the copy anymore — the button and
//   text sit right on the photo. Text shadow is used instead of a background
//   so it stays legible without covering the image.
// - Same layout works for mobile and desktop now (single full-bleed card),
//   since there's no longer a two-column content panel to justify a split.
// - Signature element: the small rotated "hang tag" (punched hole + thread
//   loop) in the photo's top-left corner still shows the discount amount.
//
// Dismiss behavior: this popup is intentionally NOT closable by clicking the
// backdrop or an X icon — the only way out is the "Nah, I'll pay the full
// amount" link (or navigating to login). This is a deliberate product
// decision, not an oversight — don't add a backdrop onClick or a close icon
// back in without checking with the team first.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import MODEL_IMAGE_URL from "../../assets/WelcomePopUp/WelcomePopUp3POTTest.png";

const SEEN_KEY = "welcomePopupSeen";

const C = {
  panel: "#15140C",
  hairline: "#6C6D6E",
  cream: "#FCFFFC",
  red: "#C0202A",
  gold: "#FCFFFC",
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
          background: "linear-gradient(160deg, #F5EBD0 0%, #E4C468 55%, #FCFFFC 100%)",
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
          <div className="font-display font-extrabold text-[18px]" style={{ color: "#2A1E08" }}>            {offerLabel}
          </div>
          <div
            className="font-body text-[8px] tracking-[0.14em] mt-px"
            style={{ color: "#5A4614" }}
          >
            OFF
          </div>
        </div>
      </div>
    </div>
  );
}

export default function WelcomePopup() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [offer, setOffer] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (user) return;
    if (sessionStorage.getItem(SEEN_KEY)) return;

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

  const dismiss = () => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setVisible(false);
  };

  const goToLogin = () => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setVisible(false);
    navigate("/login");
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
        .rr-cta {
          transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
        }
        .rr-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 26px rgba(192,32,42,0.45);
        }
        .rr-nah:hover { color: #FCFFFC !important; }
      `}</style>

      <div
        className="rr-modal relative w-full max-w-[420px]"
        style={{
          borderRadius: 16,
          overflow: "hidden",
          border: `1px solid ${C.hairline}`,
          boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
        }}
      >
        {/* The whole card IS the photo — nothing else behind the buttons */}
        <img
          src={MODEL_IMAGE_URL}
          alt=""
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            maxHeight: "85vh",
            objectFit: "cover",
          }}
        />

        {/* <HangTag offerLabel={offerLabel} /> */}

        {/* Button + dismiss link float directly on the photo, no scrim */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            padding: "24px 20px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 12,
          }}
        >
          <button
            onClick={goToLogin}
            className="rr-cta"
            style={{
              width: "100%",
              maxWidth: 320,
              padding: "14px 0",
              borderRadius: 999,
              background: C.red,
              color: "#fff",
              border: "none",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              boxShadow: "0 8px 22px rgba(0,0,0,0.5)",
            }}
          >
            Login for {offerLabel} Off
          </button>

          <button
            onClick={dismiss}
            className="rr-nah"
            style={{
              background: "none",
              border: "none",
              color: "#445248",
              fontSize: 12.5,
              cursor: "pointer",
              fontFamily: "'Alegreya SC', serif",
              textShadow: "0 2px 8px rgba(0,0,0,0.85)",
              transition: "color 0.15s",
            }}
          >
            Nah, I'll pay the full amount
          </button>
        </div>
      </div>
    </div>
  );
}