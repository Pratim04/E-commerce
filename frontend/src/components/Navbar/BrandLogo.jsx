import React from "react";

/**
 * BrandLogo — matches the uploaded logo:
 * • "RETRORIWAAZ" in chrome/metallic gothic style
 * • "WHERE DENIM MEETS ART" in red below
 *
 * size: "sm" | "md" | "lg"
 */
export default function BrandLogo({ size = "md" }) {
  const sizes = {
    sm: { main: "text-lg",   sub: "text-[8px]",  gap: "gap-0.5" },
    md: { main: "text-2xl",  sub: "text-[9px]",  gap: "gap-0.5" },
    lg: { main: "text-4xl",  sub: "text-xs",     gap: "gap-1"   },
  };

  const s = sizes[size] || sizes.md;

  return (
    <span className={`flex flex-col items-center leading-none select-none ${s.gap}`}>
      {/* Main wordmark — chrome metallic effect via text-shadow layers */}
      <span
        className={`font-display font-black tracking-[0.12em] uppercase ${s.main}`}
        style={{
          /* Chrome/metallic gradient text */
          background:
            "linear-gradient(180deg, #ffffff 0%, #c8c8c8 30%, #f0f0f0 50%, #9a9a9a 70%, #e0e0e0 100%)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          /* Gothic shadow depth */
          filter: "drop-shadow(0 1px 0px #000) drop-shadow(0 2px 6px rgba(0,0,0,0.8))",
          fontFamily: "'Playfair Display', serif",
          letterSpacing: "0.12em",
        }}
      >
        RETRORIWAAZ
      </span>

      {/* Tagline — red, spaced out like logo */}
      <span
        className={`font-mono font-bold tracking-[0.3em] uppercase ${s.sub}`}
        style={{
          color: "#C0392B",
          letterSpacing: "0.3em",
          fontFamily: "'Space Mono', monospace",
        }}
      >
        &ldquo; WHERE DENIM MEETS ART &rdquo;
      </span>
    </span>
  );
}
