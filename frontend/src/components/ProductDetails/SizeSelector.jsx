// components/ProductDetails/SizeSelector.jsx
// Size buttons + a "View Size Chart" link that toggles an inline chart image
// (or the brand's real size chart table, with an inches/cm toggle, if no
// image is supplied).

import React, { useState } from "react";
import { Ruler, ChevronDown, ChevronUp } from "lucide-react";

const SIZE_CHART = {
  in: [
    { size: "XS", waist: "26",   hips: "34",  length: "42" },
    { size: "S",  waist: "28",   hips: "36",  length: "42" },
    { size: "M",  waist: "30",   hips: "38",  length: "42" },
    { size: "L",  waist: "32",   hips: "40",  length: "42" },
    { size: "XL", waist: "34",   hips: "42",  length: "42" },
  ],
  cm: [
    { size: "XS", waist: "66",   hips: "86.4", length: "107" },
    { size: "S",  waist: "71.1", hips: "91.4", length: "107" },
    { size: "M",  waist: "76.2", hips: "96.5", length: "107" },
    { size: "L",  waist: "81.3", hips: "102",  length: "107" },
    { size: "XL", waist: "86.4", hips: "107",  length: "107" },
  ],
};

export default function SizeSelector({ sizes, selectedSize, onSelectSize, sizeChartImage }) {
  const [chartOpen, setChartOpen] = useState(false);
  const [unit, setUnit] = useState("in");

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase">
          Select Size{selectedSize ? `: ${selectedSize}` : ""}
        </span>
        <button
          onClick={() => setChartOpen(o => !o)}
          className="flex items-center gap-[5px] bg-transparent border-none text-brand-gold text-xs cursor-pointer p-0 font-body"
        >
          <Ruler size={13} /> Size Chart
          {chartOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* Size buttons */}
      <div className="flex gap-2 flex-wrap">
        {sizes.map(s => (
          <button
            key={s}
            onClick={() => onSelectSize(s)}
            className={`min-w-[44px] h-11 px-3 rounded border font-semibold text-[13px] cursor-pointer font-body ${
              selectedSize === s
                ? "border-brand-gold bg-brand-muted text-brand-gold"
                : "border-brand-border bg-transparent text-brand-description"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Expandable size chart */}
      {chartOpen && (
        <div className="mt-4 bg-brand-dark border border-brand-border rounded-md p-4">
          {sizeChartImage ? (
            <img
              src={sizeChartImage}
              alt="Size chart"
              className="w-full max-w-[480px] rounded block mx-auto"
            />
          ) : (
            <>
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-[11px] text-brand-description font-body m-0">
                  All measurements in {unit === "in" ? "inches" : "centimetres"}
                </p>
                <div className="flex border border-brand-border rounded overflow-hidden">
                  {[
                    { key: "in", label: "Inches" },
                    { key: "cm", label: "Centimetres" },
                  ].map(opt => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setUnit(opt.key)}
                      className={`px-2.5 py-1 text-[10px] font-semibold font-body cursor-pointer border-none ${
                        unit === opt.key
                          ? "bg-brand-gold text-brand-dark"
                          : "bg-transparent text-brand-description"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Size</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Waist</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Hips</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Length</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART[unit].map(row => (
                    <tr key={row.size} className="border-b border-brand-border">
                      <td className="px-2 py-1.5 text-brand-gold font-semibold">{row.size}</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.waist}{unit === "in" ? '"' : ""}</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.hips}{unit === "in" ? '"' : ""}</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.length}{unit === "in" ? '"' : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  );
}