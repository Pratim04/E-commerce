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
    <div className="mb-5 p-4 bg-brand-dark border border-brand-border rounded-md">
      <p className="text-[11px] text-brand-muted font-display tracking-[0.1em] uppercase mb-2.5 flex items-center gap-1.5">
        <Truck size={13} /> Check Delivery
      </p>

      <div className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
          onKeyDown={handleKeyDown}
          placeholder="Enter pincode"
          className="flex-1 min-w-0 bg-brand-dark border border-brand-border rounded text-brand-gold outline-none font-display text-[13px] px-3 py-2.5"
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          className={`flex-shrink-0 px-5 py-2.5 bg-brand-btn text-brand-gold border-none rounded text-xs font-bold font-display flex items-center justify-center gap-1.5 whitespace-nowrap min-w-[84px] ${
            loading ? "cursor-not-allowed opacity-80" : "cursor-pointer"
          }`}
        >
          {loading ? <Loader2 size={13} className="delivery-check-spin" /> : "Check"}
        </button>
      </div>

      {error && (
        <p className="text-xs text-brand-btn mt-2.5">{error}</p>
      )}

      {result && result.serviceable && (
        <div className="mt-3 flex gap-2 items-start">
          <MapPin size={14} className="text-brand-success mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-[13px] text-brand-success font-bold m-0">
              Delivery by {result.estimatedDeliveryMin} – {result.estimatedDeliveryMax}
            </p>
            <p className="text-xs text-brand-muted mt-1 mb-0">
              Delivering to {result.city}, {result.state}
            </p>
          </div>
        </div>
      )}

      {result && !result.serviceable && (
        <p className="text-xs text-brand-btn mt-2.5">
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