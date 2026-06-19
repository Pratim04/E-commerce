# Retroriwaaz™ — Frontend

A single-page React + Tailwind CSS homepage for the Retroriwaaz clothing brand.

## Tech Stack
- **React 18** (Create React App)
- **Tailwind CSS** with custom brand tokens
- **Lucide React** for icons
- **Google Fonts** — Playfair Display · Inter · Space Mono

---

## Project Structure

```
retroriwaaz/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar/
│   │   │   ├── Navbar.jsx          ← Top bar: burger, brand name, icons
│   │   │   └── BurgerMenu.jsx      ← Slide-in drawer with nav links
│   │   ├── Marquee/
│   │   │   └── MarqueeTicker.jsx   ← Auto-scrolling promotional strip
│   │   ├── Hero/
│   │   │   └── Hero.jsx            ← Full-bleed auto-sliding poster
│   │   ├── Categories/
│   │   │   └── Categories.jsx      ← Customized & Ready-to-wear cards
│   │   └── Footer/
│   │       └── Footer.jsx          ← Contacts, policies, newsletter
│   ├── hooks/
│   │   ├── useMenu.js              ← Burger menu open/close + body lock
│   │   └── useWishlist.js          ← Wishlist state management
│   ├── App.js                      ← Root layout
│   ├── index.js                    ← React entry point
│   └── index.css                   ← Global styles + Tailwind + fonts
├── tailwind.config.js              ← Brand color tokens + marquee animation
├── postcss.config.js
└── package.json
```

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Start dev server
```bash
npm start
```
Opens at **http://localhost:3000**

### 3. Build for production
```bash
npm run build
```

---

## Brand Color Tokens (in tailwind.config.js)

| Token            | Hex       | Usage                        |
|------------------|-----------|------------------------------|
| `brand-dark`     | `#181713` | Main background              |
| `brand-red`      | `#C0392B` | Logo, CTAs, accents          |
| `brand-gold`     | `#C9A84C` | Marquee strip, labels        |
| `brand-cream`    | `#F5F0E8` | Primary text                 |
| `brand-muted`    | `#2E2B25` | Cards, hover backgrounds     |
| `brand-border`   | `#3A3630` | Dividers, input borders      |

---

## What to Customize Next

1. **Hero images** — Replace Unsplash URLs in `Hero.jsx` with your actual brand photos
2. **Category images** — Replace Unsplash URLs in `Categories.jsx`
3. **Fonts** — Swap Google Font imports in `index.css` to your chosen typefaces
4. **Links** — Update `href` values to real routes once you build product pages
5. **Contact info** — Update email, phone, address in `Footer.jsx`
6. **Marquee text** — Edit the `items` array in `MarqueeTicker.jsx`
7. **Cart/Wishlist** — Connect `useWishlist.js` and cart state to a real backend or context

---

## Responsive Breakpoints
- **Mobile**: 320px–639px (default, mobile-first)
- **Tablet**: 640px–1023px (`sm:` prefix)
- **Laptop/Desktop**: 1024px+ (`md:` / `lg:` prefix)
