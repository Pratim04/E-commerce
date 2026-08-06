import React from "react";
import { useLaunchLock } from "../../context/LaunchLockcontext";

const handleMarquee = (locked) => {
  
  if (locked) {
    return [
      "✦ Authentic Fashion Sense",
      "✦ Coming Soon",
      "✦ 100% Original Designs",
      "✦ Launching Soon",
    ];
  } else {
    return [
      "✦ Authentic Fashion Sense",
      "✦ Free Shipping on Orders Above ₹999",
      "✦ Customized Unique Clothing",
      "✦ 100% Original Designs",
      "✦ Easy Returns & Exchange",
      "✦ COD Available",
      "✦ Handcrafted with Love",
      "✦ Express Delivery Available",
    ];
  }
};

export default function MarqueeTicker() {
  
  
  const { locked } = useLaunchLock();
  const items = handleMarquee(locked);
  
  // Duplicate for seamless loop
  const ticker = [...items, ...items];
  
  return (
    <div
      className="relative overflow-hidden border-t border-b border-brand-border"
      style={{ background: "#500006" }}
      aria-label="Promotional announcements"
    >
      <div className="flex animate-marquee whitespace-nowrap py-2.5">
        {ticker.map((text, i) => (
          <span
            key={i}
            className="inline-block mx-6 text-brand-cream font-mono text-xs sm:text-sm font-bold tracking-widest uppercase select-none"
          >
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}
