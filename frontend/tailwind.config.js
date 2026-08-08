/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: "#1D1D1D",
          red: "#500006",
          gold: "#FCFFFC",
          cream: "#e8e4dc",
          muted: "#6C6D6E",
          border: "#6C6D6E",

          btn: "#C0202A", // unchanged, used for buttons only
          heading: "#a7b1a1", // Cinzel heading text
          description: "#e8e4dc", // Inter description text (same as cream)
          pay: "#445248", // "Nah, I'll pay" text

          warning: "#b7848c", // warning text primary
          warningMuted: "#d9d2c3", // warning text secondary
          success: "#2ECC71", // success text/border
          successBg: "#0A1A0A", // success background
          
          marqueebg: "#445248", // marquee bg
          marqueeText: "#e8e4dc", // marquee Text
          bmenu: "#bdc7c4",
          
          // Tinted badge backgrounds — solid colors approximating the original
          // translucent look (original color blended over brand.dark at ~13%/33% opacity)
          bestsellerBg: "#2B2B2C",
          bestsellerBorder: "#373838",
          newBg: "#331D1F",
          newBorder: "#531E21",
          trendingBg: "#1F3428",
          trendingBorder: "#235739",
        },
      },
      fontFamily: {
        display: ["'Cinzel'", "serif"], // headings
        body: ["'Inter'", "sans-serif"], // descriptions
        banner: ["Outfit", "sans-serif"], // banner text
        mono: ["'Space Mono'", "monospace"],
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        "marquee-reverse": "marquee-reverse 30s linear infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0%)" },
        },
      },
    },
  },
  plugins: [],
};
