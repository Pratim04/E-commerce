import React, { useState, useEffect, useRef } from "react";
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
    tagline: "Jeans",
    sub: "Custom clothing crafted for the fearless.",
    cta: "Retroriwaaz Originals",
    href: "/customized",
  },
  {
    id: 2,
    MobileBg: MobileSlideTwo,
    DesktopBg: "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1600&q=80",
    tagline: "Jeans",
    sub: "Made for uncommon personalities",
    cta: "Chic & Casuals",
    href: "/nonCustomized",
  },
  {
    id: 3,
    MobileBg: MobileSlideThree,
    DesktopBg: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=80",
    tagline: "Jeans",
    sub: "Your vibe. Your denim.",
    cta: "Shop All",
    href: "/ShopAll",
  },
];

// How much the image can zoom in as you scroll through the hero.
// 0.15 = image grows up to 15% larger. Tune this to taste.
const MAX_ZOOM = 0.30;

// How much the dark overlay fades out as you scroll through the hero.
// 1   = overlay fully disappears by the time you've scrolled past the hero (fully normal/bright image).
// 0.3 = overlay never drops below 30% of its starting darkness.
// Set to 0 to disable fading (overlay stays constant, like before).
const OVERLAY_FADE_AMOUNT = .30;

export default function Hero() {
  const [current, setCurrent] = useState(0);
  const [fading, setFading] = useState(false);
  const [scale, setScale] = useState(1);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const sectionRef = useRef(null);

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

  // Scroll-driven zoom: as the hero scrolls out of view, the background
  // image scales up slightly, giving a subtle "push in" feel while the
  // rest of the page content comes up over it.
  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const sectionHeight = section.offsetHeight || 1;
      // Progress from 0 (top of hero at top of viewport) to 1 (hero fully scrolled past)
      const progress = Math.min(Math.max(window.scrollY / sectionHeight, 0), 1);
      const nextScale = 1 + progress * MAX_ZOOM;
      const nextOverlayOpacity = 1 - progress * OVERLAY_FADE_AMOUNT;

      setScale(nextScale);
      setOverlayOpacity(nextOverlayOpacity);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const slide = slides[current];

  // Builds the dark gradient as a CSS gradient string, scaled by how much
  // overlay opacity should currently show (fades out as you scroll).
  // Placed as the FIRST layer in backgroundImage so it paints on top of
  // the photo, avoiding the need for a separate overlay <div>.
  const gradientLayer = `linear-gradient(to top, rgba(0,0,0,${(0.7 * overlayOpacity).toFixed(2)}) 0%, rgba(0,0,0,${(0.4 * overlayOpacity).toFixed(2)}) 50%, rgba(0,0,0,${(0.2 * overlayOpacity).toFixed(2)}) 100%)`;

  const bgLayerStyle = (imageUrl) => ({
    backgroundImage: `${gradientLayer}, url(${imageUrl})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    transform: `scale(${scale})`,
    transformOrigin: "center center",
    filter: "brightness(0.9)",
    willChange: "transform",
  });

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden h-[calc(100svh-57px)] md:h-screen"
    >
      <div className="absolute inset-0">
        {/* Background image — this wrapper handles the scroll zoom.
            overflow-hidden on the parent keeps the scaled image from
            spilling past the section bounds. */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className={`absolute inset-0 transition-opacity duration-500 ${fading ? "opacity-0" : "opacity-100"}`}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              // Zoom itself stays smooth/continuous with scroll, no extra transition
              // needed on transform — this keeps it tied 1:1 to scroll position.
              willChange: "transform",
            }}
          >
            <picture className="block w-full h-full">
              <source media="(max-width: 767px)" srcSet={slide.MobileBg} />
              <img
                src={slide.DesktopBg}
                alt=""
                className="w-full h-full object-cover object-center brightness-90"
                aria-hidden="true"
              />
            </picture>
          </div>

          {/* Darkening overlay — stronger toward the bottom where the text sits,
              so the copy pops without flattening the whole image to gray.
              Its opacity fades out as you scroll, so by the time the hero
              scrolls past, the image reads at normal/full brightness. */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/20"
            style={{ opacity: overlayOpacity, willChange: "opacity" }}
          ></div>
        </div>

        {/* Content — absolutely positioned inside the fixed-height wrapper
            so it can never stretch the section taller than one screen */}
        <div className="absolute inset-0 flex flex-col justify-end pb-10 sm:pb-12 px-6 sm:px-12 max-w-7xl mx-auto">
          <div
            className={`transition-all duration-500 ${fading ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"}`}
          >
            {/* Eyebrow */}
            {/* <p className="font-mono text-brand-gold text-xs sm:text-sm tracking-[0.25em] uppercase mb-4">
              Retroriwaaz
            </p> */}

            {/* Headline */}
            <h1
              className="font-display font-black text-brand-heading leading-none mb-0 text-[clamp(2.5rem,8vw,7rem)]"
            >
              {slide.tagline.split(" ").map((word, i) => (
                <span key={i} className={i % 2 === 1 ? "text-brand-red" : ""}>
                  {word}{" "}
                </span>
              ))}
            </h1>
            {/* Sub */}
            <p className="font-body text-brand-description text-base sm:text-lg max-w-lg mb-0 ">
              {slide.sub}
            </p>

            {/* CTA */}
            {/* 
              href={slide.href}
              className="inline-flex items-center gap-3 bg-brand-btn hover:bg-brand-red text-white font-body font-semibold text-sm sm:text-base px-7 py-3.5 rounded-full transition-all duration-300 hover:gap-5 group focus:outline-none focus:ring-2 focus:ring-brand-gold"
            >
              {slide.cta}
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </a> */}
          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-300 ${i === current ? "w-8 bg-brand-red" : "w-2 bg-brand-cream"
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}