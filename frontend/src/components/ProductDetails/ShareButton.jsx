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
      className={`flex items-center gap-1.5 px-3.5 py-2.5 bg-transparent border border-brand-border rounded text-xs font-semibold font-body cursor-pointer ${
        copied ? "text-brand-success" : "text-brand-description"
      }`}
    >
      {copied ? <Check size={14} /> : <Share2 size={14} />}
      {copied ? "Link Copied" : "Share"}
    </button>
  );
}