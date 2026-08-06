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
        <span style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>
          Select Size{selectedSize ? `: ${selectedSize}` : ""}
        </span>
        <button
          onClick={() => setChartOpen(o => !o)}
          style={{
            display: "flex", alignItems: "center", gap: 5, background: "none", border: "none",
            color: "#FCFFFC", fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "'Alegreya SC', serif",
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
              borderColor: selectedSize === s ? "#FCFFFC" : "#6C6D6E",
              background: selectedSize === s ? "#6C6D6E22" : "transparent",
              color: selectedSize === s ? "#FCFFFC" : "#6C6D6E",
              fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "'Alegreya SC', serif",
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Expandable size chart */}
      {chartOpen && (
        <div style={{ marginTop: 16, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 6, padding: 16 }}>
          {sizeChartImage ? (
            <img
              src={sizeChartImage}
              alt="Size chart"
              style={{ width: "100%", maxWidth: 480, borderRadius: 4, display: "block", margin: "0 auto" }}
            />
          ) : (
            <>
              <p style={{ fontSize: 11, color: "#6C6D6E", marginBottom: 10, fontFamily: "'Alegreya SC', serif" }}>
                All measurements in inches
              </p>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid #6C6D6E" }}>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>Size</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>Chest</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>Length</th>
                    <th style={{ textAlign: "left", padding: "6px 8px", color: "#FCFFFC", fontFamily: "'Alegreya SC', serif" }}>Shoulder</th>
                  </tr>
                </thead>
                <tbody>
                  {FALLBACK_CHART.map(row => (
                    <tr key={row.size} style={{ borderBottom: "1px solid #6C6D6E" }}>
                      <td style={{ padding: "6px 8px", color: "#FCFFFC", fontWeight: 600 }}>{row.size}</td>
                      <td style={{ padding: "6px 8px", color: "#6C6D6E" }}>{row.chest}"</td>
                      <td style={{ padding: "6px 8px", color: "#6C6D6E" }}>{row.length}"</td>
                      <td style={{ padding: "6px 8px", color: "#6C6D6E" }}>{row.shoulder}"</td>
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
