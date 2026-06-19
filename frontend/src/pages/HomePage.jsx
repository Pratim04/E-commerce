import React from "react";
import MarqueeTicker from "../components/Marquee/MarqueeTicker";
import Hero from "../components/Hero/Hero";
import Categories from "../components/Categories/Categories";

export default function HomePage() {
    return (
        <>
            {/* Promotional ticker */}
            <div className="relative z-20" style={{ paddingTop: "96px" }}>
                <MarqueeTicker />
            </div>

            <main>
                {/* Hero */}
                <Hero />

                {/* Divider */}
                <div className="flex items-center gap-4 px-6 sm:px-12 max-w-7xl mx-auto py-6 sm:py-10">
                    <div className="flex-1 h-px bg-brand-border" />
                    <span className="font-mono text-brand-gold text-xs tracking-[0.3em] uppercase whitespace-nowrap">
                        Explore the Collection
                    </span>
                    <div className="flex-1 h-px bg-brand-border" />
                </div>

                {/* Categories */}
                <Categories />
            </main>
        </>
    );
}