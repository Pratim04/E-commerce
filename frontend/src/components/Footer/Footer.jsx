import React from "react";
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin } from "lucide-react";
import BrandLogo from '../../assets/retroriwaaz_logo-1.svg'

const policies = [
  { label: "Shipping Policy", href: "#shipping" },
  { label: "Return & Exchange", href: "#returns" },
  { label: "Payment Policy", href: "#payment" },
  { label: "Privacy Policy", href: "#privacy" },
  { label: "Terms of Service", href: "#terms" },
];

const socials = [
  { icon: <Instagram size={18} />, href: "#", label: "Instagram" },
  { icon: <Twitter size={18} />, href: "#", label: "Twitter" },
  { icon: <Facebook size={18} />, href: "#", label: "Facebook" },
  { icon: <Youtube size={18} />, href: "#", label: "YouTube" },
];

export default function Footer() {
  return (
    <footer
      className="border-t border-brand-border bg-brand-muted/30"
      aria-label="Site footer"
    >
      {/* Newsletter strip */}
      <div className="border-b border-brand-border py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-1">
              Stay in the Loop
            </p>
            <h3 className="font-display font-bold text-brand-cream text-xl sm:text-2xl">
              New drops. Early access. Your way.
            </h3>
          </div>
          <div className="flex w-full sm:w-auto">
            <input
              type="email"
              placeholder="your@email.com"
              className="bg-brand-dark border border-brand-border text-brand-cream font-body text-sm px-4 py-3 rounded-l-full outline-none focus:border-brand-gold placeholder:text-brand-border flex-1 sm:w-64"
              aria-label="Email for newsletter"
            />
            <button className="bg-brand-red hover:bg-red-700 text-white font-body font-semibold text-sm px-6 py-3 rounded-r-full transition-colors whitespace-nowrap">
              Subscribe
            </button>
          </div>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand column */}
        <div>
          <div className="mb-4">
            <span className="font-display font-black text-brand-red text-2xl tracking-widest">RETRO</span>
            <span className="font-display font-black text-brand-cream text-2xl tracking-widest">RIWAAZ</span>

            {/* <img
              src={BrandLogo}
              alt="RetroRiwaaz"
              className="h-10 md:h-10 w-auto object-contain"
            /> */}
          </div>
          <p className="font-body text-brand-cream/50 text-sm leading-relaxed mb-5">
            Authentic fashion rooted in culture. We make clothing that tells your story — customized or curated, always original.
          </p>
          {/* Socials */}
          <div className="flex gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                className="w-9 h-9 rounded-full border border-brand-border flex items-center justify-center text-brand-cream/50 hover:border-brand-red hover:text-brand-red transition-all duration-200"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h4 className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-5">
            Quick Links
          </h4>
          <ul className="space-y-3">
            {["Customized Clothing", "Ready to Wear", "Best Sellers", "My Orders", "My Account"].map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors gold-underline"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-5">
            Policies
          </h4>
          <ul className="space-y-3">
            {policies.map((p) => (
              <li key={p.label}>
                <a
                  href={p.href}
                  className="font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors gold-underline"
                >
                  {p.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-5">
            Contact Us
          </h4>
          <ul className="space-y-4">
            <li>
              <a
                href="mailto:hello@retroriwaaz.com"
                className="flex items-start gap-3 font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors group"
              >
                <Mail size={15} className="mt-0.5 shrink-0 group-hover:text-brand-red" />
                hello@retroriwaaz.com
              </a>
            </li>
            <li>
              <a
                href="tel:+911800000000"
                className="flex items-start gap-3 font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors group"
              >
                <Phone size={15} className="mt-0.5 shrink-0 group-hover:text-brand-red" />
                +91 1800-000-0000 (Helpline)
              </a>
            </li>
            <li>
              <div className="flex items-start gap-3 font-body text-brand-cream/60 text-sm">
                <MapPin size={15} className="mt-0.5 shrink-0" />
                <span>Pan India Shipping · Ships in 5–7 business days</span>
              </div>
            </li>
          </ul>

          {/* Helpline badge */}
          <div className="mt-6 bg-brand-dark border border-brand-border rounded-xl px-4 py-3">
            <p className="font-mono text-[10px] text-brand-gold tracking-widest uppercase mb-1">24/7 Support</p>
            <p className="font-body text-brand-cream text-sm font-semibold">
              1800-000-0000
            </p>
            <p className="font-body text-brand-cream/40 text-xs">Toll-free helpline</p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-brand-border py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
          <p className="font-mono text-brand-cream/30 text-xs tracking-wide">
            © 2025 Retroriwaaz™. All rights reserved.
          </p>
          <p className="font-mono text-brand-cream/30 text-xs tracking-wide">
            Made with ❤ in India
          </p>
        </div>
      </div>
    </footer>
  );
}
