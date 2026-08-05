import React, { useState, useEffect } from "react";
import { ArrowRight } from "lucide-react";

import MobileSlideOne from "../../assets/HeroBanner/SlideShowB/Mobile/SlideOne.PNG";
// import DesktopSlideOne from "../../assets/HeroBanner/SlideShowB/Desktop/";

import MobileSlideTwo from "../../assets/HeroBanner/SlideShowB/Mobile/SlideTwo.PNG";
// import DesktopSlideTwo from "../../assets/HeroBanner/SlideShowB/Desktop/";

import MobileSlideThree from "../../assets/HeroBanner/SlideShowB/Mobile/SlideThree.PNG";
// import DesktopSlideThree from "../../assets/HeroBanner/SlideShowB/Desktop/";

// Placeholder poster slides — replace image URLs with actual brand photos
const slides = [
  {
    id: 1,
    MobileBg: MobileSlideOne,
    DesktopBg: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80",
    tagline: "Wear Your Story",
    sub: "Custom clothing crafted for the fearless.",
    cta: "Shop Customized",
    href: "/customized",
  },
  {
    id: 2,
    MobileBg: MobileSlideTwo,
    DesktopBg: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1600&q=80",
    tagline: "Define the Streets",
    sub: "Curated drops. Limited runs. Always original.",
    cta: "Shop Non Customized",
    href: "/nonCustomized",
  },
  {
    id: 3,
    MobileBg: MobileSlideThree,
    DesktopBg: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80",
    tagline: "Bold. Raw. Retroriwaaz.",
    sub: "Fashion rooted in culture, made for today.",
    cta: "Shop All",
    href: "/ShopAll",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setCurrent((prev) => (prev + 1) % slides.length);
        setFading(false);
      }, 400);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const slide = slides[current];

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ minHeight: "92vh" }}
      aria-label="Hero banner"
    >
      {/* Background image */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${fading ? "opacity-0" : "opacity-100"}`}>
        <picture>
          <source media="(max-width: 767px)" srcSet={slide.MobileBg} />
          <img
            src={slide.DesktopBg}
            alt=""
            className="w-full h-full object-cover object-top"
            aria-hidden="true"
          />
        </picture>

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/40 to-black/50"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col justify-end h-full min-h-screen pb-20 px-6 sm:px-12 max-w-7xl mx-auto">
        <div
          className={`transition-all duration-500 ${fading ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}
        >
          {/* Eyebrow */}
          <p className="font-mono text-brand-gold text-xs sm:text-sm tracking-[0.25em] uppercase mb-4">
            Retroriwaaz™ · Season 2025
          </p>

          {/* Headline */}
          <h1
            className="font-display font-black text-brand-cream leading-none mb-4"
            style={{ fontSize: "clamp(2.5rem, 8vw, 7rem)" }}
          >
            {slide.tagline.split(" ").map((word, i) => (
              <span key={i} className={i % 2 === 1 ? "text-brand-red" : ""}>
                {word}{" "}
              </span>
            ))}
          </h1>

          {/* Sub */}
          <p className="font-body text-brand-cream/70 text-base sm:text-lg max-w-lg mb-8">
            {slide.sub}
          </p>

          {/* CTA */}
          <a
            href={slide.href}
            className="inline-flex items-center gap-3 bg-brand-red hover:bg-red-700 text-white font-body font-semibold text-sm sm:text-base px-7 py-3.5 rounded-full transition-all duration-300 hover:gap-5 group focus:outline-none focus:ring-2 focus:ring-brand-gold"
          >
            {slide.cta}
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Slide ${i + 1}`}
            className={`h-1 rounded-full transition-all duration-300 ${i === current ? "w-8 bg-brand-red" : "w-2 bg-brand-cream/30"
              }`}
          />
        ))}
      </div>
    </section>
  );
}
