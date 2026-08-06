import React from "react";

export default function UndoSnackbar({ removed, onUndo }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: `translateX(-50%) translateY(${removed ? 0 : 80}px)`,
        transition: "transform 0.3s ease",
        background: "#6C6D6E",
        border: "1px solid #6C6D6E",
        borderRadius: 6,
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        zIndex: 99,
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontSize: 13, color: "#6C6D6E" }}>
        Removed{" "}
        <strong style={{ color: "#FCFFFC" }}>{removed?.name}</strong>
      </span>
      <button
        onClick={onUndo}
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: "#FCFFFC",
          background: "none",
          border: "none",
          cursor: "pointer",
          letterSpacing: "0.05em",
        }}
      >
        UNDO
      </button>
    </div>
  );
}
