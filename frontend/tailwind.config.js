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
          cream: "#FCFFFC",
          muted: "#6C6D6E",
          border: "#6C6D6E",
        },
      },
      fontFamily: {
        display: ["'Bodoni Moda'", "serif"],
        body: ["'Space Mono'", "monospace"],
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
