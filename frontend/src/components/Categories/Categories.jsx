import React from "react";
import { ArrowUpRight, Sparkles, Package } from "lucide-react";
import { Link } from "react-router-dom";
import RetroriwaazSpecials from "../../assets/CategoryPic/RetroriwaazOrg.webp"
import ChicCasuals from "../../assets/CategoryPic/ChicCasuals.webp"

const categories = [
  {
    id: "customized",
    label: "Retroriwaaz Originals",
    // tag: "Made For You",
    // icon: <Sparkles size={18} className="text-brand-gold" />,
    // description:
    //   "Design your own fit. Pick fabric, print, silhouette — we craft it exactly the way you imagined.",
    href: "/customized",
    // image:
    //   "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80",
    image: RetroriwaazSpecials,
    accent: "#500006",
    // ctaLabel: "Start Customizing",
  },
  {
    id: "non-customized",
    label: "Chic & Casuals",
    // tag: "Drop Collection",
    // icon: <Package size={18} className="text-brand-gold" />,
    // description:
    //   "Exclusive drops. Limited quantities. Street-rooted styles you won't find anywhere else.",
    href: "/nonCustomized",
    // image:
    //   "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80",
    image: ChicCasuals,
    accent: "#FCFFFC",
    // ctaLabel: "Browse Collection",
  },
];

export default function Categories() {
  return (
    <section
      id="categories"
      className="py-1 sm:py-2 px-4 sm:px-6 max-w-7xl mx-auto pb-7 sm:pb-14"
      aria-labelledby="categories-heading"
    >
      {/* Section header */}
      {/* <div className="text-center mb-10 sm:mb-16">
        <p className="font-body text-brand-gold text-xs tracking-[0.3em] uppercase mb-3">
          What Are You Looking For?
        </p>
        <h2
          id="categories-heading"
          className="font-display font-black text-brand-heading text-4xl sm:text-5xl md:text-6xl"
        >
          Shop by <span className="text-brand-red">Style</span>
        </h2>
      </div> */}

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {categories.map((cat) => (
          < Link
            key={cat.id}
            to={cat.href}
            className="category-card group relative block rounded-2xl overflow-hidden border border-brand-border hover:border-brand-red/50 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-brand-gold"
            aria-label={`Shop ${cat.label}`}
          >
            {/* Image */}
            <div className="relative h-64 sm:h-80 md:h-96 overflow-hidden">
              <img
                src={cat.image}
                alt={cat.label}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {/* Gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-brand-dark from-0% via-brand-dark/50 via-50% to-brand-dark/10 to-100%" />
            </div>

            {/* Text */}
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
              {/* Tag */}
              <div className="flex items-center gap-2 mb-3">
                {cat.icon}
                <span className="font-body text-xs tracking-widest uppercase text-brand-gold">
                  {cat.tag}
                </span>
              </div>

              {/* Title */}
              <h3 className="font-display font-black text-brand-heading text-3xl sm:text-4xl mb-2 group-hover:text-brand-red transition-colors duration-300">
                {cat.label}
              </h3>

              {/* Desc */}
              <p className="font-body text-brand-description text-sm sm:text-base max-w-sm mb-5 leading-relaxed">
                {cat.description}
              </p>

              {/* CTA pill */}
              {/* <span className="inline-flex items-center gap-2 bg-brand-dark/80 border border-brand-border text-brand-description text-sm font-body font-semibold px-5 py-2.5 rounded-full group-hover:bg-brand-red group-hover:border-brand-red transition-all duration-300">
                {cat.ctaLabel}
                <ArrowUpRight
                  size={15}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </span> */}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}