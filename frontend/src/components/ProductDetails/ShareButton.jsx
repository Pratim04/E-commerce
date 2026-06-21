// components/ProductDetails/ShareButton.jsx
// Uses the native Web Share API on supported devices (mobile mostly),
// falls back to copy-link with a small confirmation toast otherwise.

import React, { useState } from "react";
import { Share2, Check } from "lucide-react";

export default function ShareButton({ title, url }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const shareUrl = url || window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl });
      } catch (err) {
        // user cancelled share — no action needed
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy link", err);
    }
  };

  return (
    <button
      onClick={handleShare}
      style={{
        display: "flex", alignItems: "center", gap: 6, padding: "9px 14px",
        background: "transparent", border: "1px solid #2A2820", borderRadius: 4,
        color: copied ? "#5B8C5A" : "#9A9070", fontSize: 12, fontWeight: 600,
        fontFamily: "monospace", cursor: "pointer",
      }}
    >
      {copied ? <Check size={14} /> : <Share2 size={14} />}
      {copied ? "Link Copied" : "Share"}
    </button>
  );
}
