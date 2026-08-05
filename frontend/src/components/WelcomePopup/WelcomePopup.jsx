// components/WelcomePopup/WelcomePopup.jsx
// Minimal version: shown once per session to guests (not logged in).
// Picture fills the whole popup (same layout on mobile and desktop — no
// side-by-side panel). Buttons sit directly on top of the photo, near the
// bottom, on a soft gradient scrim for legibility.
// - "Login to Get 15% Off" -> redirects to /login
// - "Maybe Later" -> dismisses the popup
//
// Dismiss behavior: not closable via backdrop click or X icon, only via the
// "Maybe Later" button — same intentional decision as before, kept as-is.

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import MODEL_IMAGE_URL from "../../assets/WelcomePopUp/WelcomePopUp3POT.png";

const DISMISSED_KEY = "welcomePopupDismissed";

// Tune this if the photo's subject sits off-center — "x% y%".
const IMAGE_FOCAL_POINT = "70% 70%";

const C = {
  hairline: "#2A2820",
  red: "#C0202A",
};

export default function WelcomePopup() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (user) return;
    if (sessionStorage.getItem(DISMISSED_KEY)) return;

    const timer = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(timer);
  }, [user, authLoading]);

  const dismiss = () => {
    sessionStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
  };

  const goToLogin = () => {
    sessionStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
    navigate("/login");
  };

  if (!visible) return null;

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
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .rr-cta:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 24px rgba(192,32,42,0.35);
        }
        .rr-maybe:hover { color: #F5F0E8 !important; }
      `}</style>

      <div
        className="rr-modal relative"
        style={{
          border: `1px solid ${C.hairline}`,
          boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
          borderRadius: 16,
          width: "100%",
          maxWidth: 420,
          height: 520,
          overflow: "hidden",
        }}
      >
        <img
          src={MODEL_IMAGE_URL}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: IMAGE_FOCAL_POINT }}
        />

        {/* Scrim so the buttons stay legible over the photo */}
        <div
          className="absolute inset-x-0 bottom-0"
          style={{
            height: "40%",
            background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0) 100%)",
          }}
        />

        <div className="absolute inset-x-0 bottom-0 px-6 pb-6">
          <button
            onClick={goToLogin}
            className="rr-cta"
            style={{
              width: "100%", padding: "13px 0", borderRadius: 999,
              background: C.red, color: "#fff", border: "none",
              fontSize: 13.5, fontWeight: 700, cursor: "pointer",
              letterSpacing: "0.06em", textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            Login to Get 10% Off
          </button>

          <button
            onClick={dismiss}
            className="rr-maybe"
            style={{ width: "100%", background: "none", border: "none", color: "#E8E2D4", fontSize: 12, cursor: "pointer", fontFamily: "monospace", transition: "color 0.15s", textAlign: "center" }}
          >
            Nah, I,ll pay full price
          </button>
        </div>
      </div>
    </div>
  );
}