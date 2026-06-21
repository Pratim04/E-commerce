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
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 11, color: "#9A9070", fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          Select Size{selectedSize ? `: ${selectedSize}` : ""}
        </span>
        <button
          onClick={() => setChartOpen(o => !o)}
          style={{
            display: "flex", alignItems: "center", gap: 5, background: "none", border: "none",
            color: "#C9A84C", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "monospace",
          }}
        >
          <Ruler size={13} /> Size Chart
          {chartOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* Size buttons */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {sizes.map(s => (
          <button
            key={s}
            onClick={() => onSelectSize(s)}
            style={{
              minWidth: 44, height: 44, padding: "0 12px", borderRadius: 4, border: "1px solid",
              borderColor: selectedSize === s ? "#C9A84C" : "#2A2820",
              background: selectedSize === s ? "#C9A84C22" : "transparent",
              color: selectedSize === s ? "#C9A84C" : "#9A9070",
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "monospace",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Expandable size chart */}
      {chartOpen && (
        <div style={{ marginTop: 16, background: "#1A1910", border: "1px solid #2A2820", borderRadius: 6, padding: 16 }}>
          {sizeChartImage ? (
            <img
              src={sizeChartImage}
              alt="Size chart"
              style={{ width: "100%", maxWidth: 480, borderRadius: 4, display: "block", margin: "0 auto" }}
            />
          ) : (
            <>
              <p style={{ fontSize: 11, color: "#6B6550", marginBottom: 10, fontFamily: "monospace" }}>
                All measurements in inches
              </p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #2A2820" }}>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#C9A84C", fontFamily: "monospace" }}>Size</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#C9A84C", fontFamily: "monospace" }}>Chest</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#C9A84C", fontFamily: "monospace" }}>Length</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#C9A84C", fontFamily: "monospace" }}>Shoulder</th>
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_CHART.map(row => (
                    <tr key={row.size} style={{ borderBottom: "1px solid #2A2820" }}>
                      <td style={{ padding: "6px 8px", color: "#F0EBE0", fontWeight: 600 }}>{row.size}</td>
                      <td style={{ padding: "6px 8px", color: "#9A9070" }}>{row.chest}"</td>
                      <td style={{ padding: "6px 8px", color: "#9A9070" }}>{row.length}"</td>
                      <td style={{ padding: "6px 8px", color: "#9A9070" }}>{row.shoulder}"</td>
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
