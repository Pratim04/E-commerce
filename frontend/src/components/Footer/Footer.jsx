import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Instagram, Twitter, Facebook, Youtube, Mail, Phone, MapPin, Check } from "lucide-react";
import BrandLogo from '../../assets/LOGO/retroriwaazFooter.svg';
import api from "../../services/api";

const policies = [
  { label: "Shipping Policy", href: "/policies#shipping" },
  { label: "Return & Exchange", href: "/policies#returns" },
  { label: "About Us", href: "/about" },
  { label: "Privacy Policy", href: "/policies#privacy" },
  { label: "Terms of Service", href: "/policies#terms" },
];

const quickLinks = [
  { label: "Retroriwaaz Originals", href: "/Customized" },
  { label: "Chic & Casuals", href: "/nonCustomized" },
  { label: "Shop All", href: "/ShopAll" },
  { label: "My Orders", href: "/orders" },
  { label: "My Account", href: "/account" },
];

const socials = [
  { icon: <Instagram size={18} />, href: "https://www.instagram.com/retroriwaaz_ofc?igsh=NXk0MmVvc3R5azd5", label: "Instagram" },
  { icon: <Facebook size={18} />, href: "https://www.facebook.com/share/1CeAHGrAA9/", label: "Facebook" },
  { icon: <Youtube size={18} />, href: "#", label: "YouTube" },
  // { icon: <Twitter size={18} />, href: "#", label: "Twitter" },
];

// Demo values — override these in .env (REACT_APP_SUPPORT_EMAIL / REACT_APP_SUPPORT_PHONE)
const SUPPORT_EMAIL = process.env.REACT_APP_SUPPORT_EMAIL || "support@retroriwaaz.com";
const SUPPORT_PHONE = process.env.REACT_APP_SUPPORT_PHONE || "+91 90000 00000";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    try {
      const res = await api.post("/subscribers/subscribe", { email: email.trim() });
      setStatus("success");
      setMessage(res.data.message || "Subscribed successfully!");
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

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
          <form onSubmit={handleSubscribe} className="flex flex-col items-center sm:items-end gap-2 w-full sm:w-auto">
            <div className="flex w-full sm:w-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                required
                disabled={status === "loading"}
                className="bg-brand-dark border border-brand-border text-brand-cream font-body text-sm px-4 py-3 rounded-l-full outline-none focus:border-brand-gold placeholder:text-brand-border flex-1 sm:w-64"
                aria-label="Email for newsletter"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="bg-brand-red hover:bg-red-700 text-white font-body font-semibold text-sm px-6 py-3 rounded-r-full transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {status === "loading" ? "..." : status === "success" ? <Check size={16} /> : "Subscribe"}
              </button>
            </div>
            {message && (
              <p
                className="text-xs font-body"
                style={{ color: status === "success" ? "#5B8C5A" : "#C0202A" }}
              >
                {message}
              </p>
            )}
          </form>
        </div>
      </div>

      {/* Main footer grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

        {/* Brand column */}
        <div>
          <div className="mb-4">
            {/* <span className="font-display font-black text-brand-red text-2xl tracking-widest">RETRO</span> */}
            {/* <span className="font-display font-black text-brand-cream text-2xl tracking-widest">RIWAAZ</span> */}
            <a href="#">
              <img src={BrandLogo} alt="RetroRiwaaz" className="h-6 sm:h-8 md:h-10 w-auto object-contain" />
            </a>
          </div>
          <p className="font-body text-brand-cream/50 text-sm leading-relaxed mb-5">
            Authentic fashion rooted in culture. We make clothing that tells your story — customized or curated, always original.
          </p>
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

        <div className="grid grid-cols-2 gap-6 lg:contents">

          {/* Quick links */}
          <div>
            <h4 className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-5">
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors gold-underline"
                  >
                    {item.label}
                  </Link>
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
                  <Link
                    to={p.href}
                    className="font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors gold-underline"
                  >
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>
        {/* Contact */}
        <div>
          <h4 className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-5">
            Contact Us
          </h4>
          <ul className="space-y-4">
            <li>
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="flex items-start gap-3 font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors group"
              >
                <Mail size={15} className="mt-0.5 shrink-0 group-hover:text-brand-red" />
                {SUPPORT_EMAIL}
              </a>
            </li>
            <li>
              <a
                href={`tel:${SUPPORT_PHONE.replace(/\s+/g, "")}`}
                className="flex items-start gap-3 font-body text-brand-cream/60 text-sm hover:text-brand-cream transition-colors group"
              >
                <Phone size={15} className="mt-0.5 shrink-0 group-hover:text-brand-red" />
                {SUPPORT_PHONE} (Helpline)
              </a>
            </li>
            <li>
              <div className="flex items-start gap-3 font-body text-brand-cream/60 text-sm">
                <MapPin size={15} className="mt-0.5 shrink-0" />
                <span>Pan India Shipping · Ships in 5–7 business days</span>
              </div>
            </li>
          </ul>

          {/* <div className="mt-6 bg-brand-dark border border-brand-border rounded-xl px-4 py-3">
            <p className="font-mono text-[10px] text-brand-gold tracking-widest uppercase mb-1">24/7 Support</p>
            <p className="font-body text-brand-cream text-sm font-semibold">
              {SUPPORT_PHONE}
            </p>
            <p className="font-body text-brand-cream/40 text-xs">Toll-free helpline</p>
          </div> */}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-brand-border py-5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center">
          <p className="font-mono text-brand-cream/30 text-xs tracking-wide">
            © 2026 Retroriwaaz. All rights reserved.
          </p>
          <p className="font-mono text-brand-cream/30 text-xs tracking-wide">
            Made with ❤ in India
          </p>
        </div>
      </div>
    </footer>
  );
}