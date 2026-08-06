// components/ProductDetails/DeliveryCheck.jsx
// Pincode-based delivery availability + estimated delivery date, shown on the
// product page just like most ecommerce platforms. Fee is intentionally not
// shown here — delivery charge is still computed by the flat cart-wide rule
// until real Shiprocket serviceability/rates are integrated.

import React, { useState } from "react";
import { Truck, MapPin, Loader2 } from "lucide-react";
import api from "../../services/api";

export default function DeliveryCheck() {
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState("");

  const handleCheck = async () => {
    setError("");
    setResult(null);

    if (!/^\d{6}$/.test(pincode)) {
      setError("Enter a valid 6-digit pincode.");
      return;
    }

    setLoading(true);
    try {
      const res = await api.get(`/delivery/check/${pincode}`);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't check delivery for this pincode.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleCheck();
  };

  return (
    <div style={{ marginBottom: 20, padding: 16, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 6 }}>
      <p style={{ fontSize: 11, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
        <Truck size={13} /> Check Delivery
      </p>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
          onKeyDown={handleKeyDown}
          placeholder="Enter pincode"
          style={{
            flex: 1, background: "#1D1D1D", border: "1px solid #6C6D6E", borderRadius: 4,
            padding: "9px 12px", fontSize: 13, color: "#FCFFFC", outline: "none", fontFamily: "'Alegreya SC', serif",
          }}
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          style={{
            padding: "9px 18px", background: "#500006", color: "#FCFFFC", border: "none", borderRadius: 4,
            fontSize: 12, fontWeight: 700, fontFamily: "'Alegreya SC', serif", cursor: loading ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
          }}
        >
          {loading ? <Loader2 size={13} className="delivery-check-spin" /> : "Check"}
        </button>
      </div>

      {error && (
        <p style={{ fontSize: 12, color: "#C0202A", marginTop: 10 }}>{error}</p>
      )}

      {result && result.serviceable && (
        <div style={{ marginTop: 12, display: "flex", gap: 8, alignItems: "flex-start" }}>
          <MapPin size={14} color="#5B8C5A" style={{ marginTop: 2, flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 13, color: "#5B8C5A", fontWeight: 700, margin: 0 }}>
              Delivery by {result.estimatedDeliveryMin} – {result.estimatedDeliveryMax}
            </p>
            <p style={{ fontSize: 12, color: "#6C6D6E", margin: "4px 0 0" }}>
              Delivering to {result.city}, {result.state}
            </p>
          </div>
        </div>
      )}

      {result && !result.serviceable && (
        <p style={{ fontSize: 12, color: "#C0202A", marginTop: 10 }}>
          {result.message || "Sorry, we don't currently deliver to this area."}
        </p>
      )}

      <style>{`
        @keyframes delivery-check-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .delivery-check-spin { animation: delivery-check-spin 0.8s linear infinite; }
      `}</style>
    </div>
  );
}
