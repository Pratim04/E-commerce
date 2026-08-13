import React, { useState, useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";

import "swiper/css";
import "swiper/css/effect-fade";

import MobileSlideOne from "../../assets/HeroBanner/SlideShowB/Mobile/SlideOne.webp";
import MobileSlideTwo from "../../assets/HeroBanner/SlideShowB/Mobile/SlideTwo.webp";
import MobileSlideThree from "../../assets/HeroBanner/SlideShowB/Mobile/SlideThree.webp";

import DesktopSlideOne from "../../assets/HeroBanner/SlideShowB/Desktop/SlideOne.webp";
import DesktopSlideTwo from "../../assets/HeroBanner/SlideShowB/Desktop/SlideTwo.webp";
import DesktopSlideThree from "../../assets/HeroBanner/SlideShowB/Desktop/SlideThree.webp";

const slides = [
  {
    id: 1,
    MobileBg: MobileSlideOne,
    DesktopBg: DesktopSlideOne,
    tagline: "Jeans",
    sub: "Custom clothing crafted for the fearless.",
    cta: "Retroriwaaz Originals",
    href: "/customized",
    mobilePosition: "top-left",
    desktopPosition: "bottom-left",
  },
  {
    id: 2,
    MobileBg: MobileSlideTwo,
    DesktopBg: DesktopSlideTwo,
    tagline: "Jeans",
    sub: "Made for uncommon personalities",
    cta: "Chic & Casuals",
    href: "/nonCustomized",
    mobilePosition: "middle-left",
    desktopPosition: "bottom-left",
  },
  {
    id: 3,
    MobileBg: MobileSlideThree,
    DesktopBg: DesktopSlideThree,
    tagline: "Jeans",
    sub: "Your vibe. Your denim.",
    cta: "Shop All",
    href: "/ShopAll",
    mobilePosition: "bottom-left",
    desktopPosition: "bottom-left",
  },
];

const MAX_ZOOM = 0.30;
const OVERLAY_FADE_AMOUNT = 0.30;
const SLIDE_INTERVAL = 5000; // ms — matches the old setInterval delay
const TEXT_FADE_MS = 200;    // how long the text fades out before swapping content

// Mobile classes (below sm breakpoint)
const MOBILE_POSITION_CLASSES = {
  "top-left": "justify-start items-start pt-28 text-left",
  "top-right": "justify-start items-end pt-28 text-right",
  "top-center": "justify-start items-center pt-28 text-center",

  "middle-left": "justify-center items-start text-left",
  "middle-right": "justify-center items-end text-right",
  "middle-center": "justify-center items-center text-center",
  "center": "justify-center items-center text-center", // alias

  "bottom-left": "justify-end items-start pb-24 text-left",
  "bottom-right": "justify-end items-end pb-24 text-right",
  "bottom-center": "justify-end items-center pb-24 text-center",
};

// Desktop classes (sm breakpoint and up) — prefixed with sm:
const DESKTOP_POSITION_CLASSES = {
  "top-left": "sm:justify-start sm:items-start sm:pt-28 sm:text-left",
  "top-right": "sm:justify-start sm:items-end sm:pt-28 sm:text-right",
  "top-center": "sm:justify-start sm:items-center sm:pt-28 sm:text-center",

  "middle-left": "sm:justify-center sm:items-start sm:text-left",
  "middle-right": "sm:justify-center sm:items-end sm:text-right",
  "middle-center": "sm:justify-center sm:items-center sm:text-center",
  "center": "sm:justify-center sm:items-center sm:text-center", // alias

  "bottom-left": "sm:justify-end sm:items-start sm:pb-12 sm:text-left",
  "bottom-right": "sm:justify-end sm:items-end sm:pb-12 sm:text-right",
  "bottom-center": "sm:justify-end sm:items-center sm:pb-12 sm:text-center",
};

export default function Hero() {
  // activeIndex now comes from Swiper's onSlideChange instead of a manual
  // setInterval loop — Swiper owns the timing/autoplay/transition/drag.
  const [activeIndex, setActiveIndex] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [scale, setScale] = useState(1);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const sectionRef = useRef(null);
  const swiperRef = useRef(null);

  // Scroll-based Ken Burns zoom + overlay fade — unchanged, just applied to
  // the Swiper's wrapper now instead of a single <img>.
  useEffect(() => {
    const handleScroll = () => {
      const section = sectionRef.current;
      if (!section) return;

      const sectionHeight = section.offsetHeight || 1;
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

  // Guard against out-of-range index (loop mode can briefly report an
  // invalid realIndex while it sets up its clone slides).
  const slide = slides[activeIndex] || slides[0];
  const mobileClasses = MOBILE_POSITION_CLASSES[slide.mobilePosition] || MOBILE_POSITION_CLASSES["bottom-left"];
  const desktopClasses = DESKTOP_POSITION_CLASSES[slide.desktopPosition] || DESKTOP_POSITION_CLASSES["bottom-left"];

  // Called by Swiper whenever the active slide changes (autoplay, manual
  // drag/swipe, or dot click). We briefly fade the text out, swap it to
  // match the new slide, then fade it back in — same feel as the old
  // `fading` state.
  const handleSlideChange = (swiper) => {
    const nextIndex = swiper.realIndex; // realIndex accounts for loop clones
    if (typeof nextIndex !== "number" || nextIndex < 0 || nextIndex >= slides.length) return;
    setTextVisible(false);
    setTimeout(() => {
      setActiveIndex(nextIndex);
      setTextVisible(true);
    }, TEXT_FADE_MS);
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden h-[calc(100svh-57px)] md:h-screen"
    >
      <div className="absolute inset-0">
        <div className="absolute inset-0 overflow-hidden">
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "center center",
              willChange: "transform",
            }}
            className="absolute inset-0"
          >
            <Swiper
              modules={[Autoplay, EffectFade]}
              effect="fade"
              fadeEffect={{ crossFade: true }}
              speed={600}
              autoplay={{ delay: SLIDE_INTERVAL, disableOnInteraction: false }}
              loop
              observer
              observeParents
              onSwiper={(swiper) => { swiperRef.current = swiper; }}
              onSlideChange={handleSlideChange}
              className="w-full h-full"
              style={{ height: "100%" }}
            >
              {slides.map((s) => (
                <SwiperSlide key={s.id}>
                  <picture className="block w-full h-full">
                    <source media="(max-width: 767px)" srcSet={s.MobileBg} />
                    <img
                      src={s.DesktopBg}
                      alt=""
                      className="w-full h-full object-cover object-center brightness-90"
                      aria-hidden="true"
                    />
                  </picture>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <div
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/20 pointer-events-none"
            style={{ opacity: overlayOpacity, willChange: "opacity" }}
          ></div>
        </div>

        {/* Position driven per-slide, independently for mobile vs desktop */}
        <div
          className={`absolute inset-0 flex flex-col px-6 sm:px-12 max-w-7xl mx-auto pointer-events-none ${mobileClasses} ${desktopClasses}`}
        >
          <div
            className={`transition-all duration-500 ${textVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <h1
              className="font-display font-black text-brand-heading leading-none mb-0 text-[2.25rem] sm:text-[clamp(2.5rem,8vw,7rem)]"
              style={{
                textShadow:
                  "1px 1px 0 rgba(0,0,0,0.35), 2px 2px 0 rgba(0,0,0,0.35), 3px 3px 0 rgba(0,0,0,0.3), 4px 4px 6px rgba(0,0,0,0.5)",
              }}
            >
              {slide.tagline.split(" ").map((word, i) => (
                <span key={i} className={i % 2 === 1 ? "text-brand-red" : ""}>
                  {word}{" "}
                </span>
              ))}
            </h1>
            <p
              className="font-body text-brand-description text-[15px] sm:text-[20px] max-w-lg mb-0 whitespace-pre-line"
              style={{
                textShadow:
                  "1px 1px 0 rgba(0,0,0,0.3), 2px 2px 4px rgba(0,0,0,0.45)",
              }}
            >
              {slide.sub}
            </p>
          </div>
        </div>

        {/* Custom pagination dots — kept exactly as before, just wired to
            control the Swiper instance via swiperRef instead of setCurrent. */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => swiperRef.current?.slideToLoop(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-300 ${i === activeIndex ? "w-8 bg-brand-red" : "w-2 bg-brand-cream"
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}