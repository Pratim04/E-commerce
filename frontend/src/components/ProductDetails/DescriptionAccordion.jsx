// components/ProductDetails/DescriptionAccordion.jsx
import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

function AccordionItem({ heading, body, isOpen, onToggle }) {
  return (
    <div className="border-b border-brand-border">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 py-3.5 text-left bg-transparent border-none cursor-pointer"
      >
        <span className="text-[13px] font-bold text-brand-gold tracking-[0.08em] uppercase font-body">
          {heading}
        </span>
        <ChevronDown
          size={16}
          className={`text-brand-muted flex-shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* grid-rows trick gives a smooth height transition without JS measuring */}
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-in-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="text-sm text-brand-description leading-relaxed font-body whitespace-pre-line pb-4 pr-2">
            {body}
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders each admin-defined description section as a collapsible
 * accordion row (heading + expandable body). Falls back to a plain
 * paragraph when the product has no structured sections.
 */
export default function DescriptionAccordion({ sections, fallbackDescription }) {
  // all sections start collapsed
  const [openIndex, setOpenIndex] = useState(-1);

  if (!sections || sections.length === 0) {
    return (
      <p className="text-sm text-brand-description leading-relaxed font-body">
        {fallbackDescription ||
          "A premium piece crafted with attention to detail, made for everyday comfort and standout style."}
      </p>
    );
  }

  return (
    <div className="border-t border-brand-border">
      {sections.map((section, i) => (
        <AccordionItem
          key={i}
          heading={section.heading || `Details ${i + 1}`}
          body={section.body}
          isOpen={openIndex === i}
          onToggle={() => setOpenIndex((prev) => (prev === i ? -1 : i))}
        />
      ))}
    </div>
  );
}
