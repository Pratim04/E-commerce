import React, { useState } from "react";
import { Trash2, Plus, Minus } from "lucide-react";

export default function CartItem({ item, onRemove, onIncrease, onDecrease }) {
  const subtotal = item.price * item.quantity;
  const [qtyError, setQtyError] = useState("");

  const handleIncrease = async () => {
    setQtyError("");
    const result = await onIncrease(item.id, item.selectedSize);
    if (result && !result.success) {
      setQtyError(result.message);
      setTimeout(() => setQtyError(""), 2500);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        padding: "14px 0",
        borderBottom: "1px solid #6C6D6E",
      }}
    >
      {/* Product Image */}
      <div
        style={{
          width: 80,
          height: 96,
          flexShrink: 0,
          borderRadius: 6,
          overflow: "hidden",
          background: "#1D1D1D",
          border: "1px solid #6C6D6E",
        }}
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 9,
              color: "#6C6D6E",
              fontFamily: "'Alegreya SC', serif",
              textTransform: "uppercase",
            }}
          >
            No Image
          </div>
        )}
      </div>

      {/* Details */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>

        {/* Category */}
        <p style={{ fontSize: 10, color: "#6C6D6E", textTransform: "uppercase", letterSpacing: "0.15em", fontFamily: "'Alegreya SC', serif", margin: 0 }}>
          {item.category}
        </p>

        {/* Name */}
        <p style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", margin: 0, lineHeight: 1.3 }}>
          {item.name}
        </p>

        {/* Size + Color */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            fontSize: 10, padding: "2px 7px", border: "1px solid #6C6D6E",
            borderRadius: 3, color: "#6C6D6E", fontFamily: "'Alegreya SC', serif",
          }}>
            {item.selectedSize}
          </span>
          {item.colors?.[0] && (
            <div style={{
              width: 12, height: 12, borderRadius: "50%",
              background: item.colors[0], border: "1.5px solid #6C6D6E",
            }} />
          )}
        </div>

        {/* Price */}
        <p style={{ fontSize: 13, fontWeight: 700, color: "#FCFFFC", margin: 0 }}>
          ₹{subtotal.toLocaleString()}
          {item.quantity > 1 && (
            <span style={{ fontSize: 11, color: "#6C6D6E", fontWeight: 400, marginLeft: 5 }}>
              (₹{item.price.toLocaleString()} × {item.quantity})
            </span>
          )}
        </p>

        {/* Quantity controls + Remove */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>

          {/* +/- */}
          <div style={{ display: "flex", alignItems: "center", gap: 0, border: "1px solid #6C6D6E", borderRadius: 4, overflow: "hidden" }}>
            <button
              onClick={() => onDecrease(item.id, item.selectedSize)}
              style={{ width: 28, height: 28, background: "transparent", border: "none", color: "#6C6D6E", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Minus size={12} />
            </button>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#FCFFFC", padding: "0 10px", borderLeft: "1px solid #6C6D6E", borderRight: "1px solid #6C6D6E", lineHeight: "28px" }}>
              {item.quantity}
            </span>
            <button
              onClick={handleIncrease}
              style={{ width: 28, height: 28, background: "transparent", border: "none", color: "#6C6D6E", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Remove */}
          <button
            onClick={() => onRemove(item.id, item.selectedSize)}
            style={{ background: "transparent", border: "none", cursor: "pointer", color: "#6C6D6E", padding: 4 }}
          >
            <Trash2 size={15} stroke="#C0202A" />
          </button>
        </div>
        {qtyError && (
          <p style={{ fontSize: 11, color: "#C0202A", margin: "2px 0 0" }}>{qtyError}</p>
        )}
      </div>
    </div>
  );
}