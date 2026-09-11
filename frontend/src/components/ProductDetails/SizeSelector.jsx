// components/ProductDetails/SizeSelector.jsx
// Size buttons + a "View Size Chart" link that toggles an inline chart image
// (or one of the brand's structured size chart tables, with an inches/cm
// toggle, if no image is supplied). Which structured table is used is
// driven by `sizeChartKey`, set per-product from the admin panel.

import React, { useState } from "react";
import { Ruler, ChevronDown, ChevronUp } from "lucide-react";
import { SIZE_CHARTS, DEFAULT_SIZE_CHART_KEY } from "../../data/sizeCharts";

export default function SizeSelector({ sizes, sizeAvailability, selectedSize, onSelectSize, sizeChartImage, sizeChartKey }) {
  const [chartOpen, setChartOpen] = useState(false);
  const [unit, setUnit] = useState("in");

  const chart = SIZE_CHARTS[sizeChartKey] || SIZE_CHARTS[DEFAULT_SIZE_CHART_KEY];

  // Whether a given size still has stock. Products without sizeAvailability
  // data (shouldn't normally happen) default every size to available so we
  // never accidentally block a purchase due to missing data.
  const isSizeInStock = (size) => {
    if (!sizeAvailability || sizeAvailability.length === 0) return true;
    const entry = sizeAvailability.find(a => a.size === size);
    return entry ? entry.inStock : true;
  };

  // Haptics
  const handleSizeClick = (size) => {
    const inStock = isSizeInStock(size);

    if (navigator.vibrate) {
      navigator.vibrate(inStock ? 30 : [40, 60, 40]);
    }

    onSelectSize(size);
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-[11px] text-brand-description font-body tracking-[0.1em] uppercase">
          Select Size{selectedSize ? `: ${selectedSize}` : ""}
          {selectedSize && !isSizeInStock(selectedSize) && (
            <span className="text-brand-btn normal-case tracking-normal"> · Out of Stock</span>
          )}
        </span>
        <button
          onClick={() => setChartOpen(o => !o)}
          className="flex items-center gap-[5px] bg-transparent border-none text-brand-gold text-xs cursor-pointer p-0 font-body"
        >
          <Ruler size={13} /> Size Chart
          {chartOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* Size buttons — every size is selectable, even out-of-stock ones.
          An out-of-stock size stays visually faded with a strike-through,
          but clicking it still selects it; the page below then swaps the
          "Add to Cart" button for "Notify Me" based on the selection. */}
      <div className="flex gap-2 flex-wrap">
        {sizes.map(s => {
          const inStock = isSizeInStock(s);
          const isSelected = selectedSize === s;
          return (
            <button
              key={s}
              onClick={() => handleSizeClick(s)}
              title={inStock ? undefined : "Out of stock — select to get notified"}
              className={`min-w-[44px] h-11 px-3 rounded border font-semibold text-[13px] font-body relative cursor-pointer ${
                !inStock
                  ? isSelected
                    ? "border-brand-btn bg-transparent text-brand-muted opacity-70"
                    : "border-brand-border bg-transparent text-brand-muted opacity-50"
                  : isSelected
                    ? "border-brand-gold bg-brand-muted text-brand-gold"
                    : "border-brand-border bg-transparent text-brand-description"
              }`}
            >
              {s}
              {!inStock && (
                <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="w-full h-px bg-brand-muted rotate-[-12deg]" />
                </span>
              )}
            </button>
          );
        })}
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
                    {chart.columns.map((col) => (
                      <th key={col} className="text-left px-2 py-1.5 text-brand-gold font-body">
                        {chart.columnLabels[col]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {chart.units[unit].map(row => (
                    <tr key={row.size} className="border-b border-brand-border">
                      <td className="px-2 py-1.5 text-brand-gold font-semibold">{row.size}</td>
                      {chart.columns.map((col) => (
                        <td key={col} className="px-2 py-1.5 text-brand-description">
                          {row[col]}{unit === "in" ? '"' : ""}
                        </td>
                      ))}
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