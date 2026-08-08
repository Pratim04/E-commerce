import React, { useEffect } from "react";

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="bg-brand-dark text-brand-description min-h-screen pt-24">
      {/* Header */}
      <div className="border-b border-brand-border py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <p className="font-body text-brand-gold text-xs tracking-widest uppercase mb-2">
            Our Story
          </p>
          <h1 className="font-display font-black text-brand-heading text-3xl sm:text-4xl">
            About Us
          </h1>
          <p className="font-body text-brand-description text-sm mt-3">
            Where denim meets art.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="font-body text-brand-description text-sm sm:text-base leading-relaxed space-y-6">
          <p>
            RetroRiwaaz began with a simple conversation between two sisters who shared a
            lifelong love for art.
          </p>

          <p>
            We are college students, and we grew up painting, sketching, and learning hand
            embroidery and traditional stitching techniques. Art had always been a part of who
            we were. One day, while talking on the phone, we asked ourselves a simple question:
            what if our art didn't stay on paper? What if people could wear it?
          </p>

          <p>That idea became RetroRiwaaz.</p>

          <p>
            As artists and creators, we wanted to move beyond ordinary fashion. While most
            trends focused on changing silhouettes, we saw an opportunity to turn denim into a
            canvas for creativity. Every design is imagined and created in-house, blending hand
            painting, embroidery, bleach art, and handcrafted details to create pieces that are
            original and meaningful.
          </p>

          <p>
            The name RetroRiwaaz reflects our vision. "Retro" represents timeless style,
            nostalgia, and artistic expression, while "Riwaaz" symbolizes tradition, heritage,
            and the beauty of Indian craftsmanship. Together, they celebrate the meeting of
            Western denim and Indian artistry.
          </p>

          <p>
            We don't create clothing simply to follow trends — we create wearable art. Our
            mission is to offer something thoughtful, artistic, and joyful for those who
            appreciate originality over the ordinary.
          </p>

          <p className="font-display font-bold text-brand-heading text-lg sm:text-xl pt-2">
            RetroRiwaaz is a place where denim meets art.
          </p>
        </div>
      </div>
    </div>
  );
}