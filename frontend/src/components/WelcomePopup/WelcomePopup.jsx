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

// The hang tag: a small rotated rectangle with a punched hole + thread loop,
// like a real garment tag caught on the corner of the photo.
function HangTag({ offerLabel }) {
  return (
    <div
      className="absolute top-[18px] left-[18px] z-[5] -rotate-[9deg]"
      style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))" }}
    >
      <div
        className="rounded-md relative min-w-[70px] py-2.5 pr-3.5 pl-5 border border-[#8C6E22]"
        style={{ background: "linear-gradient(160deg, #F5EBD0 0%, #E4C468 55%, #FCFFFC 100%)" }}
      >
        {/* Punched hole */}
        <div className="absolute left-[7px] top-1/2 -translate-y-1/2 w-[7px] h-[7px] rounded-full bg-brand-dark border border-[#8C6E22]" />
        <div className="text-center leading-[1.05]">
          <div className="font-display font-extrabold text-[18px] text-[#2A1E08]">
            {offerLabel}
          </div>
          <div className="font-body text-[8px] tracking-[0.14em] mt-px text-[#5A4614]">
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
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <style>{`
        @keyframes rrPopIn {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        .rr-modal { animation: rrPopIn 0.38s cubic-bezier(0.16,1,0.3,1); }
      `}</style>

      <div
        className="rr-modal relative w-full max-w-[420px] rounded-2xl overflow-hidden border border-brand-border"
        style={{ boxShadow: "0 32px 80px rgba(0,0,0,0.6)" }}
      >
        {/* The whole card IS the photo — nothing else behind the buttons */}
        <img
          src={MODEL_IMAGE_URL}
          alt=""
          className="block w-full h-auto max-h-[85vh] object-cover"
        />

        {/* <HangTag offerLabel={offerLabel} /> */}

        {/* Button + dismiss link float directly on the photo, no scrim */}
        <div className="absolute left-0 right-0 bottom-0 px-5 py-6 flex flex-col items-center gap-3">
          <button
            onClick={goToLogin}
            className="w-full max-w-[320px] py-3.5 rounded-full bg-brand-btn text-brand-gold border-none text-sm font-bold cursor-pointer tracking-[0.04em] uppercase font-body transition-all duration-150 hover:-translate-y-px hover:shadow-[0_12px_26px_rgba(192,32,42,0.45)]"
            style={{ boxShadow: "0 8px 22px rgba(0,0,0,0.5)" }}
          >
            Login for {offerLabel} Off
          </button>

          <button
            onClick={dismiss}
            className="bg-transparent border-none text-brand-pay text-[12.5px] cursor-pointer font-body transition-colors duration-150 hover:text-brand-gold"
            style={{ textShadow: "0 2px 8px rgba(0,0,0,0.85)" }}
          >
            Nah, I'll pay the full amount
          </button>
        </div>
      </div>
    </div>
  );
}