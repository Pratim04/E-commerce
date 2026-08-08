// components/ProductDetails/SizeSelector.jsx
// Size buttons + a "View Size Chart" link that toggles an inline chart image
// (or a placeholder table if no image is supplied).

import React, { useState } from "react";
import { Ruler, ChevronDown, ChevronUp } from "lucide-react";

const FALLBACK_CHART = [
  { size: "S",  chest: "36", length: "27", shoulder: "17" },
  { size: "M",  chest: "38", length: "28", shoulder: "18" },
  { size: "L",  chest: "40", length: "29", shoulder: "19" },
  { size: "XL", chest: "42", length: "30", shoulder: "20" },
];

export default function SizeSelector({ sizes, selectedSize, onSelectSize, sizeChartImage }) {
  const [chartOpen, setChartOpen] = useState(false);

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
              <p className="text-[11px] text-brand-description font-body mb-2.5">
                All measurements in inches
              </p>
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-b border-brand-border">
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Size</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Chest</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Length</th>
                    <th className="text-left px-2 py-1.5 text-brand-gold font-body">Shoulder</th>
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_CHART.map(row => (
                    <tr key={row.size} className="border-b border-brand-border">
                      <td className="px-2 py-1.5 text-brand-gold font-semibold">{row.size}</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.chest}"</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.length}"</td>
                      <td className="px-2 py-1.5 text-brand-description">{row.shoulder}"</td>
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